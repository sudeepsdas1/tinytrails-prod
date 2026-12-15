"""Sign-in check. The app sends the parent's Supabase access token; we ask Supabase Auth who it
belongs to. This avoids handling signing keys here and is the method Supabase documents for
servers that do not parse JWTs themselves. Results are cached briefly."""

import hashlib
import time
from uuid import UUID

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from app.config import settings

_bearer = HTTPBearer(auto_error=False)
_CACHE_SECONDS = 60
_MAX_CACHE = 2000
_cache: dict[str, tuple[float, "AuthUser"]] = {}


class AuthUser(BaseModel):
    id: UUID
    email: str | None = None


def _lookup(token: str) -> AuthUser | None:
    if not settings.supabase_url or not settings.supabase_publishable_key:
        raise HTTPException(status_code=503, detail="Auth is not configured")
    try:
        r = httpx.get(
            f"{settings.supabase_url.rstrip('/')}/auth/v1/user",
            headers={
                "apikey": settings.supabase_publishable_key,
                "Authorization": f"Bearer {token}",
            },
            timeout=10,
        )
    except httpx.HTTPError as e:
        raise HTTPException(status_code=503, detail="Could not reach the sign-in service") from e
    if r.status_code != 200:
        return None
    data = r.json()
    return AuthUser(id=data["id"], email=data.get("email"))


def current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> AuthUser:
    if creds is None or not creds.credentials:
        raise HTTPException(status_code=401, detail="Sign in required")
    key = hashlib.sha256(creds.credentials.encode()).hexdigest()
    now = time.monotonic()
    hit = _cache.get(key)
    if hit and now - hit[0] < _CACHE_SECONDS:
        return hit[1]
    user = _lookup(creds.credentials)
    if user is None:
        _cache.pop(key, None)
        raise HTTPException(status_code=401, detail="Sign in again")
    if len(_cache) >= _MAX_CACHE:
        _cache.clear()
    _cache[key] = (now, user)
    return user
