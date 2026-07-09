from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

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

    @property
    def is_production_like(self) -> bool:
        env_name = self.env.strip().lower()
        if env_name not in {"", "dev", "development", "local", "test", "testing"}:
            return True
        if not self.database_url.startswith("sqlite:///"):
            return True
        for origin in self.cors_origins:
            hostname = urlparse(origin).hostname or ""
            if hostname and hostname not in {"127.0.0.1", "localhost", "::1"}:
                return True
        return False

    def validate_runtime_security(self) -> None:
        if not self.is_production_like:
            return
        problems: list[str] = []
        if self.secret_key == "dev-change-me" or len(self.secret_key) < 32:
            problems.append("YOUZI_SECRET_KEY 必须设置为至少 32 位的随机值")
        if self.admin_password == "123456" or len(self.admin_password) < 8:
            problems.append("YOUZI_ADMIN_PASSWORD 必须设置为安全密码，不能使用默认值")
        if problems:
            raise RuntimeError("生产环境安全配置不完整：" + "；".join(problems))


@lru_cache
def get_settings() -> Settings:
    return Settings()
