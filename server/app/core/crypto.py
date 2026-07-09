from __future__ import annotations

import base64
import hashlib
from typing import Optional

from cryptography.fernet import Fernet

from app.core.config import get_settings


def _fernet_key() -> bytes:
    settings = get_settings()
    if settings.encryption_key:
        return settings.encryption_key.encode("utf-8")
    digest = hashlib.sha256(settings.secret_key.encode("utf-8")).digest()
    return base64.urlsafe_b64encode(digest)


def encrypt_secret(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    return Fernet(_fernet_key()).encrypt(value.encode("utf-8")).decode("utf-8")


def decrypt_secret(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    return Fernet(_fernet_key()).decrypt(value.encode("utf-8")).decode("utf-8")


def mask_secret(value: Optional[str]) -> str:
    if not value:
        return "未配置"
    plain = decrypt_secret(value)
    if not plain:
        return "未配置"
    return f"••••{plain[-4:]}" if len(plain) > 4 else "••••"
