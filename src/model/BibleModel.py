"""Pydantic models for Bible reference parsing, language ordering, and theological studies."""

from typing import Literal
from pydantic import BaseModel, Field, field_validator


Testament = Literal["OT", "NT"]
LLMProvider = Literal["openai", "gemini", "qwen", "kt", "lg"]


class LanguageInfo(BaseModel):
    code: str
    name: str
    native_name: str
    direction: Literal["ltr", "rtl"] = "ltr"
    required_foreign: bool = False
    group: Literal["core", "required_foreign", "extra_foreign"] = "core"


class BibleBookInfo(BaseModel):
    id: int = Field(..., ge=1, le=66)
    code: str
    ko: str
    en: str
    abbr: list[str] = Field(default_factory=list)
    testament: Testament
    category: str
    chapters: int = Field(..., ge=1, le=150)


class BibleReference(BaseModel):
    book_id: int = Field(..., ge=1, le=66)
    book_code: str
    book_ko: str
    book_en: str
    testament: Testament
    category: str
    chapter: int = Field(..., ge=1, le=150)
    verse: int = Field(1, ge=1)
    end_verse: int | None = None
    is_chapter_only: bool = False
    label: str
    core_language_order: list[str]


class LanguageOrderResponse(BaseModel):
    old_testament_order: list[str]
    new_testament_order: list[str]
    required_foreign_languages: list[LanguageInfo]
    extra_foreign_languages: list[LanguageInfo]
    core_languages: list[LanguageInfo]


class BibleParseRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000, description="카카오톡 메시지 또는 성경 구절")

    @field_validator("message")
    @classmethod
    def not_blank(cls, v: str) -> str:
        text = v.strip()
        if not text:
            raise ValueError("카카오톡 메시지 또는 성경 구절을 입력하세요.")
        return text


class BibleParseResponse(BaseModel):
    sender: str = ""
    time: str = ""
    raw_message: str
    primary: BibleReference | None = None
    references: list[BibleReference] = Field(default_factory=list)


class TheologySixAxis(BaseModel):
    title: str
    subtitle: str = ""
    godWill: str
    context: str
    biblical: str
    systematic: str
    historical: str
    practical: str
    questions: list[str] = Field(default_factory=list)
    prayer: str = ""


class BibleStudyRequest(BaseModel):
    verse: str = Field(..., min_length=1, max_length=200, description="예: 마태복음 1장 1절")
    verse_text: str = Field("", max_length=2000, description="개역한글 본문(선택)")
    selected_languages: list[str] = Field(default_factory=lambda: ["uz", "fa", "si"])
    provider: LLMProvider = "gemini"
    max_tokens: int = Field(2048, ge=256, le=8192)
    save_to_db: bool = False
    user_id: str = Field("default", min_length=1, max_length=100)

    @field_validator("verse")
    @classmethod
    def strip_verse(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("성경 구절을 입력하세요.")
        return cleaned


class BibleStudyResponse(BaseModel):
    reference: BibleReference | None = None
    provider: str
    model: str
    language_order: list[str]
    selected_foreign_languages: list[str]
    theology: TheologySixAxis
    raw_answer: str
    saved_id: str | None = None
