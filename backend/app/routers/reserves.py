from datetime import date, datetime, timezone
from pathlib import Path
from typing import Annotated, NamedTuple
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from pydantic import StringConstraints
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.core.database import get_db
from app.models import Organization, Reserve, ReservePhoto, ReserveUpdate, User, UserRole
from app.routers.auth import get_current_user
from app.schemas.reserve import ReservePhotoResponse, ReserveResponse, ReserveUpdateResponse

router = APIRouter(prefix="/reserves", tags=["Réserves"])
MAX_PHOTOS_PER_SUBMISSION = 5
MAX_PHOTO_BYTES = 10 * 1024 * 1024
IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}
CREATE_ROLES = {UserRole.ADMIN, UserRole.CONDUCTEUR_TRAVAUX, UserRole.MAITRE_OEUVRE}


class PhotoPayload(NamedTuple):
    data: bytes
    content_type: str
    original_name: str


async def _read_photos(photos: list[UploadFile] | None) -> list[PhotoPayload]:
    uploaded = photos or []
    if len(uploaded) > MAX_PHOTOS_PER_SUBMISSION:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Vous pouvez joindre au maximum cinq photos par envoi.")

    payloads: list[PhotoPayload] = []
    for photo in uploaded:
        content_type = (photo.content_type or "").lower()
        if content_type not in IMAGE_TYPES:
            raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Formats acceptés : JPG, PNG et WEBP.")
        data = await photo.read(MAX_PHOTO_BYTES + 1)
        if len(data) > MAX_PHOTO_BYTES:
            raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Chaque photo doit faire 10 Mo maximum.")
        if data:
            payloads.append(PhotoPayload(data, content_type, Path(photo.filename or "photo").name[:255]))
    return payloads


def _commit_with_photos(
    db: Session,
    payloads: list[PhotoPayload],
    reserve_id: UUID,
    user_id: UUID,
    update_id: UUID | None = None,
) -> None:
    """Écrit les photos puis valide la transaction ; en cas d'échec, annule les deux."""
    stored_paths: list[Path] = []
    try:
        settings.upload_dir.mkdir(parents=True, exist_ok=True)
        for payload in payloads:
            storage_name = f"{uuid4().hex}{IMAGE_TYPES[payload.content_type]}"
            stored_path = settings.upload_dir / storage_name
            stored_paths.append(stored_path)
            stored_path.write_bytes(payload.data)
            db.add(
                ReservePhoto(
                    reserve_id=reserve_id,
                    update_id=update_id,
                    uploaded_by_id=user_id,
                    original_name=payload.original_name,
                    content_type=payload.content_type,
                    storage_name=storage_name,
                )
            )
        db.commit()
    except Exception:
        db.rollback()
        for stored_path in stored_paths:
            stored_path.unlink(missing_ok=True)
        raise


def _reserve_query():
    return select(Reserve).options(
        selectinload(Reserve.organization),
        selectinload(Reserve.updates).selectinload(ReserveUpdate.user),
        selectinload(Reserve.photos),
    ).execution_options(populate_existing=True)  # Relit les suivis et photos après un ajout.


def _photo_response(photo: ReservePhoto) -> ReservePhotoResponse:
    return ReservePhotoResponse(
        id=photo.id,
        original_name=photo.original_name,
        content_type=photo.content_type,
        # Une photo sans suivi associé a été prise à la création de la réserve.
        phase="avant" if photo.update_id is None else "apres",
        url=f"/api/reserves/{photo.reserve_id}/photos/{photo.id}",
        created_at=photo.created_at,
    )


def _reserve_response(reserve: Reserve) -> ReserveResponse:
    updates = [
        ReserveUpdateResponse(
            id=update.id,
            status=update.status,
            comment=update.comment,
            author=update.user.full_name or update.user.email,
            created_at=update.created_at,
            photos=[_photo_response(photo) for photo in reserve.photos if photo.update_id == update.id],
        )
        for update in reserve.updates
    ]
    return ReserveResponse(
        id=reserve.id,
        organization_id=reserve.organization_id,
        organization_name=reserve.organization.name,
        title=reserve.title,
        chantier=reserve.chantier,
        location=reserve.location,
        supervisor=reserve.supervisor,
        due_date=reserve.due_date,
        status=reserve.status,
        created_at=reserve.created_at,
        updated_at=reserve.updated_at,
        updates=updates,
        photos=[_photo_response(photo) for photo in reserve.photos],
    )


def _get_visible_reserve(db: Session, reserve_id: UUID, user: User) -> Reserve:
    reserve = db.scalar(_reserve_query().where(Reserve.id == reserve_id))
    if reserve is None or (user.role == UserRole.ENTREPRISE and reserve.organization_id != user.organization_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Réserve introuvable.")
    return reserve


@router.get("", response_model=list[ReserveResponse])
def list_reserves(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[ReserveResponse]:
    query = _reserve_query()
    if user.role == UserRole.ENTREPRISE:
        query = query.where(Reserve.organization_id == user.organization_id)
    reserves = db.scalars(query.order_by(Reserve.due_date.asc().nulls_last(), Reserve.created_at.desc())).all()
    return [_reserve_response(reserve) for reserve in reserves]


@router.get("/organizations")
def list_intervening_organizations(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[dict[str, str]]:
    if user.role not in CREATE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Accès réservé à la supervision.")
    organizations = db.scalars(
        select(Organization)
        .join(User, User.organization_id == Organization.id)
        .where(User.role == UserRole.ENTREPRISE, User.is_active.is_(True))
        .distinct()
        .order_by(Organization.name)
    ).all()
    return [{"id": str(organization.id), "name": organization.name} for organization in organizations]


@router.post("", response_model=ReserveResponse, status_code=status.HTTP_201_CREATED)
async def create_reserve(
    organization_id: Annotated[UUID, Form()],
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=240), Form()],
    chantier: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=180), Form()],
    location: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=240), Form()],
    supervisor: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=180), Form()],
    due_date: Annotated[date | None, Form()] = None,
    photos: list[UploadFile] | None = File(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ReserveResponse:
    if user.role not in CREATE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Votre rôle ne peut pas créer de réserve.")
    if db.get(Organization, organization_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entreprise introuvable.")
    photo_payloads = await _read_photos(photos)
    if not photo_payloads:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Ajoutez au moins une photo du défaut.")

    reserve = Reserve(
        organization_id=organization_id,
        created_by_id=user.id,
        title=title,
        chantier=chantier,
        location=location,
        supervisor=supervisor,
        due_date=due_date,
        status="a_traiter",
    )
    db.add(reserve)
    db.flush()
    _commit_with_photos(db, photo_payloads, reserve.id, user.id)
    return _reserve_response(db.scalar(_reserve_query().where(Reserve.id == reserve.id)))


@router.post("/{reserve_id}/updates", response_model=ReserveResponse)
async def add_reserve_update(
    reserve_id: UUID,
    status_value: str = Form(alias="status"),
    comment: str = Form(default=""),
    photos: list[UploadFile] | None = File(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ReserveResponse:
    if user.role != UserRole.ENTREPRISE:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cette action est réservée aux entreprises intervenantes.")
    reserve = _get_visible_reserve(db, reserve_id, user)
    if reserve.status in {"a_valider", "levee"}:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cette réserve a déjà été transmise à la supervision.")
    if status_value not in {"en_cours", "a_valider"}:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Statut de suivi invalide.")
    clean_comment = comment.strip()
    if status_value == "a_valider" and not clean_comment:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Ajoutez un commentaire avant de déclarer la réserve levée.")
    photo_payloads = await _read_photos(photos)
    if status_value == "a_valider" and not photo_payloads:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Ajoutez au moins une photo après correction.")

    update = ReserveUpdate(
        reserve_id=reserve.id,
        user_id=user.id,
        status=status_value,
        comment=clean_comment or None,
    )
    reserve.status = status_value
    reserve.updated_at = datetime.now(timezone.utc)
    db.add(update)
    db.flush()

    _commit_with_photos(db, photo_payloads, reserve.id, user.id, update.id)
    return _reserve_response(db.scalar(_reserve_query().where(Reserve.id == reserve.id)))


@router.get("/{reserve_id}/photos/{photo_id}")
def get_reserve_photo(
    reserve_id: UUID,
    photo_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> FileResponse:
    reserve = _get_visible_reserve(db, reserve_id, user)
    photo = db.scalar(select(ReservePhoto).where(ReservePhoto.id == photo_id, ReservePhoto.reserve_id == reserve.id))
    if photo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Photo introuvable.")
    path = settings.upload_dir / photo.storage_name
    if not path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier photo introuvable sur le serveur.")
    return FileResponse(path, media_type=photo.content_type, filename=photo.original_name)
