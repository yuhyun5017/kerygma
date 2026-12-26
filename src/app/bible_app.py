"""FastAPI router for Bible metadata, KakaoTalk parsing, LLM 6-axis meditation, and study notes."""

from __future__ import annotations

import json
import re
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from src.app.auth import require_private_api_access

from src.api import llm_api
from src.db import DBError, bible_db
from src.model import (
    BibleBookInfo,
    BibleParseRequest,
    BibleParseResponse,
    BibleStudyRequest,
    BibleStudyResponse,
    DeleteResponse,
    LanguageOrderResponse,
    StudyCreateRequest,
    StudyItem,
    StudyListResponse,
    TheologySixAxis,
)

router = APIRouter(prefix="/api/bible", tags=["bible"])


def _extract_json_object(text: str) -> dict[str, Any]:
    cleaned = (text or "").strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        data = json.loads(cleaned)
        if isinstance(data, dict):
            return data
    except Exception:
        pass
    match = re.search(r"\{[\s\S]*\}", cleaned)
    if match:
        try:
            data = json.loads(match.group(0))
            if isinstance(data, dict):
                return data
        except Exception:
            pass
    return {}


@router.get("/books", response_model=list[BibleBookInfo])
def list_books(
    testament: str | None = Query(None, pattern="^(OT|NT)$", description="OT 또는 NT 필터"),
) -> list[dict[str, Any]]:
    if testament:
        return [b for b in bible_db.BIBLE_BOOKS if b["testament"] == testament]
    return bible_db.BIBLE_BOOKS


@router.get("/languages", response_model=LanguageOrderResponse)
def get_languages() -> LanguageOrderResponse:
    return LanguageOrderResponse(
        old_testament_order=bible_db.OLD_TESTAMENT_ORDER,
        new_testament_order=bible_db.NEW_TESTAMENT_ORDER,
        core_languages=bible_db.CORE_LANGUAGES,
        required_foreign_languages=bible_db.REQUIRED_FOREIGN_LANGUAGES,
        extra_foreign_languages=bible_db.EXTRA_FOREIGN_LANGUAGES,
    )


@router.post("/parse", response_model=BibleParseResponse)
def parse_kakao_verse(payload: BibleParseRequest) -> dict[str, Any]:
    return bible_db.parse_kakao_message(payload.message)


@router.post("/study", response_model=BibleStudyResponse, dependencies=[Depends(require_private_api_access)])
def generate_bible_study(payload: BibleStudyRequest) -> BibleStudyResponse:
    parsed = bible_db.parse_kakao_message(payload.verse)
    ref = parsed["primary"]
    verse_label = ref["label"] if ref else payload.verse
    order = ref["core_language_order"] if ref else bible_db.NEW_TESTAMENT_ORDER
    valid_foreign = [
        code
        for code in payload.selected_languages
        if code in bible_db.LANG_BY_CODE and bible_db.LANG_BY_CODE[code]["group"] != "core"
    ]

    prompt = bible_db.build_theology_prompt(
        verse_label=verse_label,
        verse_text=payload.verse_text,
        reference=ref,
        selected_foreign_codes=valid_foreign,
    )

    try:
        llm_res = llm_api.ask_llm(
            prompt=prompt,
            provider=payload.provider,
            max_tokens=payload.max_tokens,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from None
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"LLM 호출 실패: {exc}") from None

    raw_answer = llm_res.get("answer", "")
    model_name = llm_res.get("model", "")
    data = _extract_json_object(raw_answer)

    theology = TheologySixAxis(
        title=str(data.get("title") or f"{verse_label} 심층 묵상"),
        subtitle=str(data.get("subtitle") or "LLM 생성 6대 신학 묵상"),
        godWill=str(data.get("godWill") or raw_answer),
        context=str(data.get("context") or "본문 맥락을 참고하세요."),
        biblical=str(data.get("biblical") or "구속사적 성서신학 관점에서 살펴보세요."),
        systematic=str(data.get("systematic") or "기독론·신론·구원론의 맥락에서 묵상하세요."),
        historical=str(data.get("historical") or "교회사적 해석 전통과 함께 살펴보세요."),
        practical=str(data.get("practical") or "오늘의 삶과 이웃 환대에 적용해 보세요."),
        questions=[str(q) for q in data.get("questions", []) if str(q).strip()],
        prayer=str(data.get("prayer") or ""),
    )

    saved_id: str | None = None
    if payload.save_to_db:
        lang_label = " · ".join(
            [bible_db.LANG_BY_CODE[c]["name"] for c in valid_foreign] or ["한국어"]
        )
        try:
            saved = bible_db.save_bible_study(
                user_id=payload.user_id,
                verse=verse_label,
                language=lang_label,
                analysis=json.dumps(theology.model_dump(), ensure_ascii=False),
                model=model_name,
            )
            saved_id = saved.get("id") or None
        except DBError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from None

    return BibleStudyResponse(
        reference=ref,
        provider=payload.provider,
        model=model_name,
        language_order=order,
        selected_foreign_languages=valid_foreign,
        theology=theology,
        raw_answer=raw_answer,
        saved_id=saved_id,
    )


@router.get("/studies", response_model=StudyListResponse, dependencies=[Depends(require_private_api_access)])
def get_studies(
    user_id: str | None = Query(None, description="특정 사용자 ID"),
    limit: int = Query(20, ge=1, le=200),
) -> StudyListResponse:
    try:
        items = bible_db.list_bible_studies(user_id=user_id, limit=limit)
    except DBError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from None
    return StudyListResponse(count=len(items), items=[StudyItem(**item) for item in items])


@router.post("/studies", response_model=StudyItem, status_code=201, dependencies=[Depends(require_private_api_access)])
def create_study(payload: StudyCreateRequest) -> StudyItem:
    try:
        item = bible_db.save_bible_study(
            user_id=payload.user_id,
            verse=payload.verse,
            language=payload.language,
            analysis=payload.analysis,
            model=payload.model,
        )
    except DBError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from None
    return StudyItem(**item)


@router.delete("/studies/{study_id}", response_model=DeleteResponse, dependencies=[Depends(require_private_api_access)])
def remove_study(study_id: str) -> DeleteResponse:
    try:
        deleted = bible_db.delete_bible_study(study_id)
    except DBError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from None
    if not deleted:
        raise HTTPException(status_code=404, detail="삭제할 묵상 기록을 찾을 수 없습니다.")
    return DeleteResponse(deleted=True, id=study_id)
