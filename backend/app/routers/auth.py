from uuid import UUID

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import (
    SESSION_COOKIE_NAME,
    create_session_token,
    decode_session_token,
)
from app.models import User
from app.schemas.auth import LoginRequest, UserResponse
from app.services.auth import authenticate_user

router = APIRouter(prefix="/auth", tags=["Connexion"])
INVALID_CREDENTIALS = "E-mail ou mot de passe incorrect."


def _user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        role=user.role.value,
        organization_id=user.organization_id,
        organization_name=user.organization.name,
    )


def get_current_user(
    session_token: str | None = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    db: Session = Depends(get_db),
) -> User:
    claims = decode_session_token(session_token) if session_token else None
    if claims is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expirée.")

    user_id = UUID(str(claims["sub"]))
    organization_id = UUID(str(claims["org"]))
    user = db.get(User, user_id)
    if (
        user is None
        or not user.is_active
        or user.organization_id != organization_id
        or user.session_version != int(claims["session_version"])
    ):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session invalide.")
    return user


@router.post("/login", response_model=UserResponse, summary="Ouvrir une session")
def login(
    credentials: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> UserResponse:
    user = authenticate_user(db, str(credentials.email), credentials.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=INVALID_CREDENTIALS,
        )

    token = create_session_token(
        user.id,
        user.organization_id,
        user.role.value,
        user.session_version,
    )
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        max_age=settings.session_expire_minutes * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )
    return _user_response(user)


@router.get("/me", response_model=UserResponse, summary="Lire la session courante")
def read_session(user: User = Depends(get_current_user)) -> UserResponse:
    return _user_response(user)


@router.post("/logout", summary="Fermer la session")
def logout(response: Response) -> dict[str, str]:
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )
    return {"message": "Session fermée."}
