from datetime import date
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends

from app.auth import AuthUser, current_user
from app.db import get_conn, owned_profile
from app.models import StreakOut
from app.streaks import compute_streak, local_today

router = APIRouter(prefix="/v1/profiles", tags=["streaks"])


def refresh_streak(conn: psycopg.Connection, profile: dict) -> StreakOut:
    """Recalculates from finished days in the parent's time zone and stores it. The server is the
    source of truth; clients only read the streaks table."""
    tz = profile["timezone"]
    rows = conn.execute(
        """
        select distinct (completed_at at time zone %s)::date as d
        from public.day_progress where profile_id = %s
        """,
        (tz, profile["id"]),
    ).fetchall()
    active: set[date] = {r["d"] for r in rows}
    today = local_today(tz)
    current, longest = compute_streak(active, today)
    last = max(active) if active else None
    conn.execute(
        """
        insert into public.streaks (profile_id, current, longest, last_active_date)
        values (%s, %s, %s, %s)
        on conflict (profile_id) do update
          set current = excluded.current,
              longest = greatest(public.streaks.longest, excluded.longest),
              last_active_date = excluded.last_active_date
        """,
        (profile["id"], current, longest, last),
    )
    return StreakOut(current=current, longest=longest, last_active_date=last, today=today)


@router.get("/{profile_id}/streak", response_model=StreakOut)
def get_streak(
    profile_id: UUID,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    return refresh_streak(conn, owned_profile(conn, user.id, profile_id))
