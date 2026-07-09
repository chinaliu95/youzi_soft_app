from app.core.config import get_settings
from app.core.crypto import encrypt_secret, mask_secret
from app.models import IntegrationConfig
from app.schemas import IntegrationRead, IntegrationWrite
from app.services.url_safety import validate_external_endpoint


def apply_integration_write(config: IntegrationConfig, payload: IntegrationWrite) -> IntegrationConfig:
    settings = get_settings()
    config.module = payload.module
    config.category = payload.category
    config.provider = payload.provider
    config.environment = payload.environment
    config.endpoint = validate_external_endpoint(payload.endpoint, production_like=settings.is_production_like)
    config.key_alias = payload.key_alias
    config.extra_config = payload.extra_config
    config.is_enabled = payload.is_enabled
    if payload.api_key is not None:
        config.encrypted_api_key = encrypt_secret(payload.api_key)
    if payload.secret is not None:
        config.encrypted_secret = encrypt_secret(payload.secret)
    return config


def integration_to_read(config: IntegrationConfig) -> IntegrationRead:
    return IntegrationRead(
        id=config.id,
        module=config.module,
        category=config.category,
        provider=config.provider,
        environment=config.environment,
        endpoint=config.endpoint,
        key_alias=config.key_alias,
        api_key_masked=mask_secret(config.encrypted_api_key),
        secret_masked=mask_secret(config.encrypted_secret),
        extra_config=config.extra_config or {},
        is_enabled=config.is_enabled,
        updated_at=config.updated_at,
    )
