"""Data access layer wrapping `src.api.db_api` for the `public.manna` table."""

from src.api import db_api
from src.api.db_api import DBError

__all__ = [
    "DBError",
    "list_chat",
    "create_chat",
    "delete_chat_history",
    "delete_chat_by_id",
    "save_study",
    "list_studies",
    "delete_study",
]


def list_chat(user_id: str | None = None, limit: int = 20) -> list[dict]:
    safe_limit = max(1, min(int(limit), 200))
    rows = db_api.list_chat(user_id=user_id, limit=safe_limit)
    return [
        {
            "id": str(r.get("id") or ""),
            "user_id": str(r.get("user_id") or ""),
            "question": str(r.get("question") or ""),
            "answer": str(r.get("answer") or ""),
            "model": str(r.get("model") or ""),
            "created_at": db_api.get_ko_time(r.get("created_at")),
        }
        for r in rows
    ]


def create_chat(user_id: str, question: str, answer: str, model: str = "") -> dict:
    row = db_api.create_chat(
        user_id=user_id.strip(),
        question=question.strip(),
        answer=answer.strip(),
        model=(model or "").strip(),
    )
    return {
        "id": str(row.get("id") or ""),
        "user_id": str(row.get("user_id") or user_id),
        "question": str(row.get("question") or question),
        "answer": str(row.get("answer") or answer),
        "model": str(row.get("model") or model),
        "created_at": db_api.get_ko_time(row.get("created_at")),
    }


def delete_chat_history(user_id: str) -> int:
    return db_api.delete_chat_history(user_id.strip())


def delete_chat_by_id(chat_id: str) -> dict | None:
    return db_api.delete_chat_by_id(chat_id.strip())


def save_study(user_id: str, verse: str, language: str, analysis: str, model: str = "") -> dict:
    row = db_api.save_study(
        user_id=user_id.strip(),
        verse=verse.strip(),
        language=language.strip(),
        analysis=analysis.strip(),
        model=(model or "").strip(),
    )
    return {
        "id": str(row.get("id") or ""),
        "user_id": str(row.get("user_id") or user_id),
        "verse": verse.strip(),
        "language": language.strip(),
        "analysis": str(row.get("answer") or analysis),
        "model": str(row.get("model") or model),
        "created_at": db_api.get_ko_time(row.get("created_at")),
    }


def list_studies(user_id: str | None = None, limit: int = 20) -> list[dict]:
    safe_limit = max(1, min(int(limit), 200))
    return db_api.list_studies(user_id=user_id, limit=safe_limit)


def delete_study(study_id: str) -> dict | None:
    return db_api.delete_study(study_id.strip())
