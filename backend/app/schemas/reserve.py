from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ReserveCreate(BaseModel):
    organization_id: UUID
    title: str = Field(min_length=3, max_length=240)
    chantier: str = Field(min_length=2, max_length=180)
    location: str = Field(min_length=2, max_length=240)
    supervisor: str = Field(min_length=2, max_length=180)
    due_date: date | None = None


class ReservePhotoResponse(BaseModel):
    id: UUID
    original_name: str
    content_type: str
    url: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ReserveUpdateResponse(BaseModel):
    id: UUID
    status: str
    comment: str | None
    author: str
    created_at: datetime
    photos: list[ReservePhotoResponse]


class ReserveResponse(BaseModel):
    id: UUID
    organization_id: UUID
    organization_name: str
    title: str
    chantier: str
    location: str
    supervisor: str
    due_date: date | None
    status: str
    created_at: datetime
    updated_at: datetime
    updates: list[ReserveUpdateResponse]
    photos: list[ReservePhotoResponse]
