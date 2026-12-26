"""FastAPI router for raw Supabase `manna` table CRUD."""

from fastapi import APIRouter, Depends, HTTPException, Query
from src.app.auth import require_private_api_access

from src.db import DBError, manna
from src.model import ChatCreateRequest, ChatItem, DeleteResponse

router = APIRouter(prefix="/api/manna", tags=["manna"], dependencies=[Depends(require_private_api_access)])


@router.get("", response_model=list[ChatItem])
def get_chats(
    user_id: str | None = Query(None, description="특정 사용자 ID로 필터링"),
    limit: int = Query(20, ge=1, le=200),
) -> list[dict]:
    try:
        return manna.list_chat(user_id=user_id, limit=limit)
    except DBError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from None


@router.post("", response_model=ChatItem, status_code=201)
def add_chat(payload: ChatCreateRequest) -> dict:
    try:
        return manna.create_chat(
            user_id=payload.user_id,
            question=payload.question,
            answer=payload.answer,
            model=payload.model,
        )
    except DBError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from None


@router.delete("/{chat_id}", response_model=DeleteResponse)
def remove_chat(chat_id: str) -> DeleteResponse:
    try:
        deleted = manna.delete_chat_by_id(chat_id)
    except DBError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from None
    if not deleted:
        raise HTTPException(status_code=404, detail="삭제할 대화 기록을 찾을 수 없습니다.")
    return DeleteResponse(deleted=True, id=chat_id)


@router.delete("/user/{user_id}", response_model=DeleteResponse)
def remove_user_chats(user_id: str) -> DeleteResponse:
    try:
        count = manna.delete_chat_history(user_id)
    except DBError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from None
    return DeleteResponse(deleted=count > 0, deleted_count=count)
