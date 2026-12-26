"""Protect private records and paid AI endpoints in hosted deployments."""

import os
from secrets import compare_digest

from fastapi import HTTPException, Request


def private_api_requires_token() -> bool:
    return bool(os.getenv("API_ADMIN_TOKEN", "").strip()) or (
        os.getenv("APP_ENV", "").lower() == "production"
        or os.getenv("RENDER", "").lower() == "true"
    )


def require_private_api_access(request: Request) -> None:
    if not private_api_requires_token():
        return
    expected = os.getenv("API_ADMIN_TOKEN", "").strip()
    if not expected:
        raise HTTPException(status_code=503, detail="서버 관리용 접근 코드를 설정해 주세요.")
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    if scheme.lower() != "bearer" or not compare_digest(
        token.encode("utf-8"), expected.encode("utf-8")
    ):
        raise HTTPException(
            status_code=401,
            detail="설정에서 서버 관리용 접근 코드를 입력해 주세요.",
            headers={"WWW-Authenticate": "Bearer"},
        )
