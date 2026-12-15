import httpx
import psycopg
from fastapi import APIRouter, Depends, HTTPException, Response

from app.auth import AuthUser, current_user
from app.config import settings
from app.db import get_conn

router = APIRouter(prefix="/v1/account", tags=["account"])


@router.delete("", status_code=204)
def delete_account(
    user: AuthUser = Depends(current_user), conn: psycopg.Connection = Depends(get_conn)
):
    """Deletes the parent and, by cascade, every child profile, progress row, streak, token and
    setting. Only an audit row with no personal data stays (required for the store's deletion rules)."""
    if not settings.supabase_secret_key:
        raise HTTPException(status_code=503, detail="Account deletion is not configured")
    row = conn.execute(
        "insert into public.account_deletions (parent_id) values (%s) returning id", (user.id,)
    ).fetchone()
    conn.commit()  # keep the audit row even if the next step fails, so it can be retried
    key = settings.supabase_secret_key
    r = httpx.delete(
        f"{settings.supabase_url.rstrip('/')}/auth/v1/admin/users/{user.id}",
        headers={"apikey": key, "Authorization": f"Bearer {key}"},
        timeout=30,
    )
    if r.status_code >= 300 and r.status_code != 404:
        raise HTTPException(status_code=502, detail="Could not finish deleting the account")
    conn.execute(
        "update public.account_deletions set completed_at = now() where id = %s", (row["id"],)
    )
    return Response(status_code=204)
