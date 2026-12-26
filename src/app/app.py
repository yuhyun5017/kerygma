"""Main FastAPI application serving the `web/` frontend and all kerygma APIs."""

from __future__ import annotations

import os
import json
import time
from urllib.request import Request as URLRequest, urlopen
from urllib.parse import urlencode
from urllib.error import URLError
import re
from functools import lru_cache
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from src.app.auth import private_api_requires_token
from src.db.bible_db import BOOK_BY_ID
from src.app.bible_app import router as bible_router
from src.app.manna_app import router as manna_router

PROJECT_ROOT = Path(__file__).resolve().parents[2]
WEB_DIR = PROJECT_ROOT / "web"

app = FastAPI(
    title="kerygma",
    description="카카오톡 성경 구절 연동 · 구약/신약 원어 순서 자동 정렬 · 외국인 다국어(우즈벡·페르시아·싱할라 필수) · 6대 신학 심층 묵상 API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(bible_router)
app.include_router(manna_router)


@app.get("/api/health", tags=["system"])
def health_check() -> dict:
    db_configured = bool(
        os.getenv("SUPABASE_URL", "").strip() and os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    )
    providers = []
    if os.getenv("OPENAI_API_KEY", "").strip() and os.getenv("OPENAI_MODEL", "").strip():
        providers.append("openai")
    if os.getenv("GEMINI_API_KEY", "").strip() and os.getenv("GEMINI_MODEL", "").strip():
        providers.append("gemini")
    if os.getenv("OLLAMA_PORT", "").strip():
        providers.append("ollama")

    return {
        "status": "ok",
        "app": "kerygma",
        "web_dir_ready": (WEB_DIR / "index.html").is_file(),
        "supabase_configured": db_configured,
        "private_api_auth_required": private_api_requires_token(),
        "llm_providers_configured": providers,
    }


# Serve static frontend assets strictly from the `web/` folder
if (WEB_DIR / "css").is_dir():
    app.mount("/css", StaticFiles(directory=str(WEB_DIR / "css")), name="css")
if (WEB_DIR / "js").is_dir():
    app.mount("/js", StaticFiles(directory=str(WEB_DIR / "js")), name="js")


@app.get("/", include_in_schema=False)
def serve_index() -> FileResponse:
    index_path = WEB_DIR / "index.html"
    if not index_path.is_file():
        raise HTTPException(status_code=404, detail="web/index.html 파일을 찾을 수 없습니다.")
    return FileResponse(str(index_path), media_type="text/html; charset=utf-8")


@app.get("/favicon.ico", include_in_schema=False)
def serve_favicon():
    favicon = WEB_DIR / "favicon.ico"
    if favicon.is_file():
        return FileResponse(str(favicon))
    raise HTTPException(status_code=204)


@lru_cache(maxsize=66)
def load_local_korean_book(book_id: int) -> dict:
    directory = Path(os.getenv("KERYGMA_NKRV_DIR", "C:/ktai/개역개정-pdf, txt/개역개정-text"))
    prefix = f"1-{book_id:02d}" if book_id <= 39 else f"2-{book_id - 39:02d}"
    files = list(directory.glob(prefix + "*.txt"))
    if len(files) != 1:
        raise HTTPException(status_code=503, detail="개역개정 본문 파일을 확인해 주세요.")
    raw = files[0].read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp949")
    chapters = {}
    current = None
    for line in text.splitlines():
        match = re.match(r"^\S*?(\d+):(\d+)\s*(.*)$", line.strip())
        if match:
            chapter, verse = int(match[1]), int(match[2])
            current = chapters.setdefault(chapter, {})
            if verse in current:
                raise HTTPException(status_code=503, detail="개역개정 본문 절 번호가 중복되었습니다.")
            current[verse] = match[3].strip()
            last_verse = verse
        elif current is not None:
            continuation = re.sub(r"^\S*?\d+:\s*", "", line.strip())
            if continuation:
                current[last_verse] += " " + continuation
    if not chapters:
        raise HTTPException(status_code=503, detail="개역개정 파일 형식을 확인해 주세요.")
    return chapters


@app.get("/api/bible/local-korean/{book_id}/{chapter}", tags=["개역개정"])
def local_korean_chapter(book_id: int, chapter: int):
    if not 1 <= book_id <= 66 or chapter < 1:
        raise HTTPException(status_code=422, detail="성경 권과 장을 확인해 주세요.")
    verses = load_local_korean_book(book_id).get(chapter)
    if verses is None:
        raise HTTPException(status_code=404, detail="해당 장이 없습니다.")
    return {"verses": verses, "source": "local", "edition": "개역개정 (사용자 제공 본문)"}


@lru_cache(maxsize=128)
def load_logos_chapter(book_id: int, chapter: int, cache_period: int) -> dict:
    key = os.getenv("LOGOS_API_KEY", "").strip()
    if not key:
        raise ValueError("Logos API key is not configured")
    book = BOOK_BY_ID[book_id]
    query = urlencode({"ref": f"{book['ko']} {chapter}"})
    request = URLRequest(
        "https://logos-api.com/api/verse?" + query,
        headers={"X-API-KEY": key, "Accept": "application/json"},
    )
    with urlopen(request, timeout=4) as response:
        rows = json.load(response)
    if not isinstance(rows, list) or not rows:
        raise ValueError("Invalid Logos chapter response")
    verses = {}
    for row in rows:
        number = int(row["verse"])
        text = row["text"]
        if number < 1 or number in verses or not isinstance(text, str) or not text.strip():
            raise ValueError("Invalid Logos verse response")
        verses[number] = text.strip()
    return {"verses": verses, "source": "api", "edition": "개역개정 · Logos API"}


@app.get("/api/bible/korean/{book_id}/{chapter}", tags=["개역개정"])
def korean_chapter(book_id: int, chapter: int):
    if book_id not in BOOK_BY_ID or not 1 <= chapter <= BOOK_BY_ID[book_id]["chapters"]:
        raise HTTPException(status_code=422, detail="성경 권과 장을 확인해 주세요.")
    try:
        return load_logos_chapter(book_id, chapter, int(time.monotonic() // 300))
    except (URLError, OSError, ValueError, KeyError, TypeError):
        try:
            data = local_korean_chapter(book_id, chapter)
        except HTTPException:
            raise HTTPException(status_code=503, detail="Logos API와 로컬 본문 연결을 확인해 주세요.") from None
        return {**data, "fallback": True}


@app.post("/api/local/open-biblelex", tags=["local"])
def open_biblelex(request: Request):
    origin = request.headers.get("origin", "")
    hostname = request.url.hostname
    if (
        os.name != "nt"
        or not request.client
        or request.client.host not in {"127.0.0.1", "::1"}
        or hostname not in {"127.0.0.1", "localhost", "::1"}
        or origin != str(request.base_url).rstrip("/")
        or request.headers.get("sec-fetch-site") not in {None, "same-origin"}
    ):
        raise HTTPException(status_code=403, detail="바이블렉스는 이 컴퓨터의 로컬 kerygma에서 열 수 있습니다.")
    executable = Path("C:/브니엘성경연구소/바이블렉스 10/BLEX10.exe")
    if not executable.is_file():
        raise HTTPException(status_code=404, detail="설치된 바이블렉스 실행 파일을 찾을 수 없습니다.")
    try:
        os.startfile(str(executable))
    except OSError:
        raise HTTPException(status_code=503, detail="바이블렉스를 실행하지 못했습니다. 실행 권한을 확인해 주세요.") from None
    return {"ok": True}
