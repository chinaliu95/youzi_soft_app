from __future__ import annotations

import ipaddress
from urllib.parse import urlparse


class UnsafeUrlError(ValueError):
    pass


def validate_external_endpoint(endpoint: str | None, *, production_like: bool) -> str | None:
    if endpoint is None or not endpoint.strip():
        return None

    raw = endpoint.strip()
    parsed = urlparse(raw)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise UnsafeUrlError("Endpoint 必须是完整的 http(s) 地址。")
    if production_like and parsed.scheme != "https":
        raise UnsafeUrlError("生产环境 Endpoint 必须使用 HTTPS。")

    hostname = parsed.hostname.strip().lower()
    if hostname in {"localhost", "127.0.0.1", "::1"}:
        if production_like:
            raise UnsafeUrlError("生产环境不能使用 localhost / 127.0.0.1 作为第三方 Endpoint。")
        return raw

    if hostname.endswith(".example.com") or hostname in {"example.com", "api.example.com"}:
        raise UnsafeUrlError("请填写真实服务商 Endpoint，不能使用 example.com 演示地址。")

    try:
        ip = ipaddress.ip_address(hostname)
    except ValueError:
        return raw

    if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved:
        raise UnsafeUrlError("Endpoint 不能指向内网、保留或本机地址。")
    return raw
