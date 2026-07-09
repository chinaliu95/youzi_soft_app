from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "youzi-api"
    env: str = "development"
    database_url: str = "sqlite:///./youzi.db"
    secret_key: str = "dev-change-me"
    encryption_key: str = ""
    allowed_origins: str = "http://127.0.0.1:4177,http://localhost:4177"
    upload_dir: str = "storage/uploads"
    max_upload_mb: int = 30
    admin_email: str = "admin@youzi.local"
    admin_password: str = "123456"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="YOUZI_",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        return [item.strip() for item in self.allowed_origins.split(",") if item.strip()]

    @property
    def upload_path(self) -> Path:
        return Path(self.upload_dir)


@lru_cache
def get_settings() -> Settings:
    return Settings()
