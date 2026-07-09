from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models import User
from app.routers import admin, ai_chat, ai_jobs, auth, companies, documents, health, integrations, tasks


settings = get_settings()
app = FastAPI(title="柚子正式版 API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(companies.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(tasks.router, prefix="/api")
app.include_router(ai_chat.router, prefix="/api")
app.include_router(ai_jobs.router, prefix="/api")
app.include_router(integrations.router, prefix="/api")
app.include_router(admin.router, prefix="/api")


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    settings.upload_path.mkdir(parents=True, exist_ok=True)
    seed_admin()


def seed_admin() -> None:
    db = SessionLocal()
    try:
        exists = db.scalar(select(User).where(User.email == settings.admin_email))
        if exists:
            return
        admin_user = User(
            email=settings.admin_email,
            display_name="平台管理员",
            password_hash=hash_password(settings.admin_password),
            role="admin",
        )
        db.add(admin_user)
        db.commit()
    finally:
        db.close()


public_dir = Path(__file__).resolve().parents[2] / "public"
if public_dir.exists():
    app.mount("/", StaticFiles(directory=public_dir, html=True), name="public")
