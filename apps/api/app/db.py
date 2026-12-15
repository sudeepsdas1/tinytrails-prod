"""Database access. The API connects with the server's database URL, which bypasses row-level
security, so every query here must check ownership itself (see `owned_profile`)."""

from collections.abc import Iterator
from uuid import UUID

import psycopg
from fastapi import HTTPException
from psycopg.rows import dict_row

from app.config import settings


def get_conn() -> Iterator[psycopg.Connection]:
    """One transaction per request: committed when the request succeeds, rolled back on error."""
    if not settings.database_url:
        raise HTTPException(status_code=503, detail="Database is not configured")
    with psycopg.connect(settings.database_url, row_factory=dict_row) as conn:
        yield conn


def owned_profile(conn: psycopg.Connection, user_id: UUID, profile_id: UUID) -> dict:
    """The child profile, only if it belongs to this parent. 404 otherwise, so ids cannot be probed."""
    row = conn.execute(
        """
        select c.id, c.first_name, c.level, c.buddy, c.start_date, p.timezone
        from public.child_profiles c
        join public.parents p on p.id = c.parent_id
        where c.id = %s and c.parent_id = %s and c.archived_at is null
        """,
        (profile_id, user_id),
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return row
