"""Pydantic models for the Supabase `manna` table (chat & meditation notes)."""

from pydantic import BaseModel, Field, field_validator


class ChatCreateRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=100)
    question: str = Field(..., min_length=1, max_length=4000)
    answer: str = Field(..., min_length=1, max_length=16000)
    model: str = Field("", max_length=120)

    @field_validator("user_id", "question", "answer")
    @classmethod
    def strip_required(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("필수 입력 값이 비어 있습니다.")
        return cleaned


class ChatItem(BaseModel):
    id: str
    user_id: str
    question: str
    answer: str
    model: str = ""
    created_at: str = ""


class StudyCreateRequest(BaseModel):
    user_id: str = Field("default", min_length=1, max_length=100)
    verse: str = Field(..., min_length=1, max_length=200)
    language: str = Field("한국어", min_length=1, max_length=80)
    analysis: str = Field(..., min_length=1, max_length=16000)
    model: str = Field("", max_length=120)

    @field_validator("user_id", "verse", "language", "analysis")
    @classmethod
    def strip_non_empty(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("필수 입력 값이 비어 있습니다.")
        return cleaned


class StudyItem(BaseModel):
    id: str
    user_id: str
    verse: str
    language: str
    analysis: str
    model: str = ""
    created_at: str = ""


class StudyListResponse(BaseModel):
    count: int
    items: list[StudyItem]


class DeleteResponse(BaseModel):
    deleted: bool
    id: str | None = None
    deleted_count: int | None = None
