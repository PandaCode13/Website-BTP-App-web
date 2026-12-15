from datetime import datetime, timedelta, timezone
from uuid import UUID

import jwt
from pwdlib import PasswordHash

from app.core.config import settings

ALGORITHM = "HS256"
SESSION_COOKIE_NAME = "teknosure_session"
password_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return password_hasher.verify(password, password_hash)
    except (ValueError, TypeError):
        return False


def _encode_token(claims: dict[str, object]) -> str:
    return jwt.encode(claims, settings.secret_key.get_secret_value(), algorithm=ALGORITHM)


def create_session_token(
    user_id: UUID,
    organization_id: UUID,
    role: str,
    session_version: int,
) -> str:
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=settings.session_expire_minutes)
    claims = {
        "sub": str(user_id),
        "org": str(organization_id),
        "role": role,
        "type": "session",
        "session_version": session_version,
        "iat": now,
        "exp": expires_at,
    }
    return _encode_token(claims)


def create_password_reset_token(user_id: UUID, organization_id: UUID, code_id: UUID, jti: str) -> str:
    now = datetime.now(timezone.utc)
    return _encode_token({
        "sub": str(user_id),
        "org": str(organization_id),
        "type": "password_reset",
        "code_id": str(code_id),
        "jti": jti,
        "iat": now,
        "exp": now + timedelta(minutes=10),
    })


def _decode_token(token: str, required: list[str]) -> dict[str, object] | None:
    try:
        claims = jwt.decode(
            token,
            settings.secret_key.get_secret_value(),
            algorithms=[ALGORITHM],
            options={"require": required},
        )
        UUID(str(claims["sub"]))
        UUID(str(claims["org"]))
        return claims
    except (jwt.PyJWTError, KeyError, ValueError, TypeError):
        return None


def decode_session_token(token: str) -> dict[str, object] | None:
    claims = _decode_token(token, ["sub", "org", "role", "type", "session_version", "exp"])
    if claims is None or claims.get("type") != "session":
        return None
    return claims


def decode_password_reset_token(token: str) -> dict[str, object] | None:
    claims = _decode_token(token, ["sub", "org", "type", "code_id", "jti", "exp"])
    if claims is None or claims.get("type") != "password_reset":
        return None
    try:
        UUID(str(claims["code_id"]))
    except (KeyError, ValueError, TypeError):
        return None
    return claims
