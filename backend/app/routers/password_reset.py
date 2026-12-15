import logging
import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID, uuid4

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    create_password_reset_token,
    decode_password_reset_token,
    hash_password,
    verify_password,
)
from app.models import PasswordResetCode, User
from app.schemas.auth import (
    ForgotPasswordRequest,
    MessageResponse,
    ResetPasswordRequest,
    ResetTokenResponse,
    VerifyCodeRequest,
)
from app.services.auth import password_strength_error
from app.services.email import send_password_changed_notice, send_password_reset_code
from app.services.rate_limit import enforce_password_reset_limit

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Réinitialisation du mot de passe"])

FORGOT_PASSWORD_MESSAGE = "Si ce compte existe, un code vous a été envoyé"
INVALID_CODE_MESSAGE = "Code invalide ou expiré."
RESET_CODE_TTL_MINUTES = 10
MAX_CODE_ATTEMPTS = 5
_DUMMY_CODE_HASH = hash_password("000000")


def _send_reset_code_safely(email: str, code: str) -> None:
    try:
        send_password_reset_code(email, code)
    except Exception:
        logger.exception("Échec de l'envoi du code de réinitialisation.")


@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Demander un code de réinitialisation",
)
def forgot_password(
    payload: ForgotPasswordRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
) -> MessageResponse:
    client_ip = request.client.host if request.client else "unknown"
    email = str(payload.email).lower()
    enforce_password_reset_limit(client_ip, email)

    user = db.scalar(select(User).where(User.email == email, User.is_active.is_(True)))
    if user is not None:
        code = f"{secrets.randbelow(1_000_000):06d}"
        reset_record = PasswordResetCode(
            user_id=user.id,
            code_hash=hash_password(code),
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=RESET_CODE_TTL_MINUTES),
        )
        db.execute(
            update(PasswordResetCode)
            .where(PasswordResetCode.user_id == user.id, PasswordResetCode.is_used.is_(False))
            .values(is_used=True)
        )
        db.add(reset_record)
        db.commit()
        # L'envoi en tâche de fond garde une réponse semblable pour e-mails
        # connus et inconnus. Le code n'est jamais journalisé.
        background_tasks.add_task(_send_reset_code_safely, user.email, code)
    else:
        verify_password("000000", _DUMMY_CODE_HASH)

    return MessageResponse(message=FORGOT_PASSWORD_MESSAGE)


@router.post(
    "/verify-code",
    response_model=ResetTokenResponse,
    summary="Vérifier le code à usage unique",
)
def verify_code(payload: VerifyCodeRequest, db: Session = Depends(get_db)) -> ResetTokenResponse:
    email = str(payload.email).lower()
    user = db.scalar(select(User).where(User.email == email, User.is_active.is_(True)))
    if user is None:
        verify_password(payload.code, _DUMMY_CODE_HASH)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=INVALID_CODE_MESSAGE)

    record = db.scalar(
        select(PasswordResetCode)
        .where(PasswordResetCode.user_id == user.id)
        .order_by(PasswordResetCode.created_at.desc())
        .with_for_update()
    )
    if record is None:
        verify_password(payload.code, _DUMMY_CODE_HASH)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=INVALID_CODE_MESSAGE)

    if record.is_used or record.reset_jti is not None or record.attempts >= MAX_CODE_ATTEMPTS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=INVALID_CODE_MESSAGE)

    code_is_valid = verify_password(payload.code, record.code_hash)
    is_expired = record.expires_at <= datetime.now(timezone.utc)
    if not code_is_valid or is_expired:
        record.attempts += 1
        db.commit()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=INVALID_CODE_MESSAGE)

    jti = str(uuid4())
    record.reset_jti = jti
    db.commit()
    token = create_password_reset_token(user.id, user.organization_id, record.id, jti)
    return ResetTokenResponse(
        reset_token=token,
        expires_in=600,
        message="Code vérifié. Vous pouvez choisir un nouveau mot de passe.",
    )


@router.post(
    "/reset-password",
    response_model=MessageResponse,
    summary="Définir un nouveau mot de passe",
)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)) -> MessageResponse:
    strength_error = password_strength_error(payload.new_password)
    if strength_error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=strength_error)

    claims = decode_password_reset_token(payload.reset_token)
    if claims is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Jeton de réinitialisation invalide ou expiré.")

    user_id = UUID(str(claims["sub"]))
    organization_id = UUID(str(claims["org"]))
    code_id = UUID(str(claims["code_id"]))
    jti = str(claims["jti"])
    record = db.scalar(
        select(PasswordResetCode)
        .where(PasswordResetCode.id == code_id)
        .with_for_update()
    )
    user = db.get(User, user_id)
    if (
        record is None
        or user is None
        or not user.is_active
        or user.organization_id != organization_id
        or record.user_id != user_id
        or record.reset_jti != jti
        or record.is_used
        or record.attempts >= MAX_CODE_ATTEMPTS
        or record.expires_at <= datetime.now(timezone.utc)
    ):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Jeton de réinitialisation invalide ou expiré.")

    user.password_hash = hash_password(payload.new_password)
    user.session_version += 1
    record.is_used = True
    db.commit()

    try:
        send_password_changed_notice(user.email)
    except Exception:
        logger.exception("Échec de l'envoi de l'avis de changement de mot de passe.")

    return MessageResponse(message="Mot de passe modifié avec succès.")
