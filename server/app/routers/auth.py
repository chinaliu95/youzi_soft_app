from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import get_settings
from app.core.security import create_access_token, get_current_user, hash_password, verify_password
from app.models import User
from app.schemas import LoginInput, RegisterInput, TokenRead, UserRead


router = APIRouter(prefix="/auth", tags=["auth"])
LOGIN_WINDOW = timedelta(minutes=15)
LOGIN_MAX_FAILURES = 8
_login_failures: dict[str, list[datetime]] = {}


def _login_key(request: Request, email: str) -> str:
    client_ip = request.client.host if request.client else "unknown"
    return f"{client_ip}:{email.lower().strip()}"


def _check_login_limit(request: Request, email: str) -> None:
    key = _login_key(request, email)
    cutoff = datetime.utcnow() - LOGIN_WINDOW
    attempts = [stamp for stamp in _login_failures.get(key, []) if stamp > cutoff]
    _login_failures[key] = attempts
    if len(attempts) >= LOGIN_MAX_FAILURES:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="登录尝试过多，请稍后再试。")


def _record_login_failure(request: Request, email: str) -> None:
    key = _login_key(request, email)
    _login_failures.setdefault(key, []).append(datetime.utcnow())


def _clear_login_failures(request: Request, email: str) -> None:
    _login_failures.pop(_login_key(request, email), None)


def set_auth_cookie(response: Response, token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        "youzi_access_token",
        token,
        httponly=True,
        samesite="lax",
        secure=settings.env == "production",
    )


@router.post("/register", response_model=TokenRead, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterInput, response: Response, db: Session = Depends(get_db)) -> TokenRead:
    exists = db.scalar(select(User).where(User.email == payload.email))
    if exists:
        raise HTTPException(status_code=409, detail="Email already registered")
    user = User(
        email=payload.email,
        display_name=payload.display_name,
        password_hash=hash_password(payload.password),
        role="user",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user.id)
    set_auth_cookie(response, token)
    return TokenRead(access_token=token, user=UserRead.model_validate(user))


@router.post("/login", response_model=TokenRead)
def login(payload: LoginInput, request: Request, response: Response, db: Session = Depends(get_db)) -> TokenRead:
    _check_login_limit(request, payload.email)
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not verify_password(payload.password, user.password_hash):
        _record_login_failure(request, payload.email)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="账号或密码错误")
    _clear_login_failures(request, payload.email)
    token = create_access_token(user.id)
    set_auth_cookie(response, token)
    return TokenRead(access_token=token, user=UserRead.model_validate(user))


@router.post("/logout")
def logout(response: Response) -> dict[str, bool]:
    response.delete_cookie("youzi_access_token")
    return {"ok": True}


@router.get("/me", response_model=UserRead)
def me(user: User = Depends(get_current_user)) -> User:
    return user
