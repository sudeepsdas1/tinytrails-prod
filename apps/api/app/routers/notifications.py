from uuid import UUID  # noqa: F401  (kept for the Phase 9 jobs added to this module)

import psycopg
from fastapi import APIRouter, Depends, Response

from app.auth import AuthUser, current_user
from app.db import get_conn
from app.models import PushTokenIn

router = APIRouter(prefix="/v1/push-tokens", tags=["notifications"])


@router.put("", status_code=204)
def register(
    body: PushTokenIn,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    """Parent device tokens only; never linked to a child. A token that moves to another account is reassigned."""
    conn.execute(
        """
        insert into public.push_tokens (parent_id, token, platform) values (%s, %s, %s)
        on conflict (token) do update
          set parent_id = excluded.parent_id, platform = excluded.platform, last_seen_at = now()
        """,
        (user.id, body.token, body.platform),
    )
    return Response(status_code=204)


@router.delete("", status_code=204)
def unregister(
    body: PushTokenIn,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    conn.execute(
        "delete from public.push_tokens where token = %s and parent_id = %s", (body.token, user.id)
    )
    return Response(status_code=204)
