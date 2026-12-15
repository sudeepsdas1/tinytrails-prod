from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends

from app.auth import AuthUser, current_user
from app.db import get_conn, owned_profile
from app.models import ProgressIn, ProgressOut
from app.routers.streaks import refresh_streak

router = APIRouter(prefix="/v1/profiles", tags=["progress"])


@router.post("/{profile_id}/progress", response_model=ProgressOut)
def sync_progress(
    profile_id: UUID,
    body: ProgressIn,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    """Idempotent: sending the same days and topics again changes nothing. A day keeps its first
    finish time and best stars; a topic keeps the newest client update."""
    profile = owned_profile(conn, user.id, profile_id)
    for d in body.days:
        conn.execute(
            """
            insert into public.day_progress (profile_id, level, day, completed_at, stars, client_updated_at)
            values (%s, %s, %s, %s, %s, %s)
            on conflict (profile_id, level, day) do update
              set completed_at = least(public.day_progress.completed_at, excluded.completed_at),
                  stars = greatest(public.day_progress.stars, excluded.stars),
                  client_updated_at = excluded.client_updated_at
            """,
            (profile_id, d.level, d.day, d.completed_at, d.stars, d.completed_at),
        )
    for t in body.topics:
        conn.execute(
            """
            insert into public.topic_results
              (profile_id, topic_id, revision_done, activity_done, parent_card_status, missed_items, client_updated_at)
            values (%s, %s, %s, %s, %s, %s::jsonb, %s)
            on conflict (profile_id, topic_id) do update
              set revision_done = excluded.revision_done,
                  activity_done = excluded.activity_done,
                  parent_card_status = excluded.parent_card_status,
                  missed_items = excluded.missed_items,
                  client_updated_at = excluded.client_updated_at
              where public.topic_results.client_updated_at is null
                 or public.topic_results.client_updated_at <= excluded.client_updated_at
            """,
            (
                profile_id,
                t.topic_id,
                t.revision_done,
                t.activity_done,
                t.parent_card_status,
                psycopg.types.json.Jsonb(t.missed_items),
                t.client_updated_at,
            ),
        )
    streak = refresh_streak(conn, profile)
    totals = conn.execute(
        "select count(*)::int as n, coalesce(sum(stars), 0)::int as stars from public.day_progress where profile_id = %s",
        (profile_id,),
    ).fetchone()
    return ProgressOut(days_done=totals["n"], stars=totals["stars"], streak=streak)


@router.get("/{profile_id}/progress")
def read_progress(
    profile_id: UUID,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    owned_profile(conn, user.id, profile_id)
    days = conn.execute(
        "select level, day, completed_at, stars from public.day_progress where profile_id = %s order by level, day",
        (profile_id,),
    ).fetchall()
    topics = conn.execute(
        """
        select topic_id, revision_done, activity_done, parent_card_status, missed_items
        from public.topic_results where profile_id = %s order by topic_id
        """,
        (profile_id,),
    ).fetchall()
    return {"days": days, "topics": topics}
