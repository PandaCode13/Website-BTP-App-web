from pathlib import Path

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "postgresql+psycopg://reserves:reserves@localhost:5433/reserves"
    upload_dir: Path = BACKEND_DIR / "uploads"
    secret_key: SecretStr
    session_expire_minutes: int = Field(default=60, gt=0, le=1440)
    cookie_secure: bool = False
    smtp_host: str = "localhost"
    smtp_port: int = Field(default=1025, gt=0, le=65535)
    smtp_from_email: str = "no-reply@teknosure.local"
    smtp_username: str | None = None
    smtp_password: SecretStr | None = None
    smtp_use_tls: bool = False

    @field_validator("secret_key")
    @classmethod
    def require_a_strong_secret(cls, value: SecretStr) -> SecretStr:
        if len(value.get_secret_value().encode("utf-8")) < 32:
            raise ValueError("SECRET_KEY doit contenir au moins 32 octets.")
        return value


settings = Settings()
