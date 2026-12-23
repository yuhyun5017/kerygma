"""Main FastAPI application serving the `web/` frontend and all kerygma APIs."""

from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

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
