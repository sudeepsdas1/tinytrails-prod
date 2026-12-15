"""Server-to-server jobs, called by a scheduler (for example an hourly Render cron job) with the
shared secret in the X-Job-Secret header. Never called by the app."""

import hmac
from datetime import UTC, datetime, timedelta

import psycopg
from fastapi import APIRouter, Depends, Header, HTTPException

from app.config import settings
from app.db import get_conn
from app.push import BODY, TITLE, PushSender, get_sender
from app.streaks import zone

router = APIRouter(prefix="/v1/internal/jobs", tags=["jobs"])

# Called every hour, this sends at most one nudge per parent per day: only in the 19:00 hour of
# the parent's own time zone.
SEND_HOUR = 19


def require_secret(x_job_secret: str | None = Header(default=None)) -> None:
    if not settings.internal_job_secret:
        raise HTTPException(status_code=503, detail="Jobs are not configured")
    if not x_job_secret or not hmac.compare_digest(x_job_secret, settings.internal_job_secret):
        raise HTTPException(status_code=401, detail="Not allowed")


def streak_at_risk_tokens(conn: psycopg.Connection, now: datetime) -> list[str]:
    """Device tokens of parents whose child has a live streak but has not played yet today, where it
    is now the 19:00 hour for that parent and they have reminders on."""
    rows = conn.execute(
        """
        select distinct pt.token, p.timezone, s.last_active_date
        from public.push_tokens pt
        join public.parents p on p.id = pt.parent_id
        join public.reminder_settings r on r.parent_id = p.id and r.enabled
        join public.child_profiles c on c.parent_id = p.id and c.archived_at is null
        join public.streaks s on s.profile_id = c.id
        where s.current > 0 and s.last_active_date is not null
        """
    ).fetchall()
    tokens: set[str] = set()
    for row in rows:
        local = now.astimezone(zone(row["timezone"]))
        if local.hour == SEND_HOUR and row["last_active_date"] == local.date() - timedelta(days=1):
            tokens.add(row["token"])
    return sorted(tokens)


def run_streak_at_risk(conn: psycopg.Connection, sender: PushSender, now: datetime) -> dict:
    tokens = streak_at_risk_tokens(conn, now)
    if not tokens or not sender.enabled:
        return {
            "candidates": len(tokens),
            "sent": 0,
            "removed_tokens": 0,
            "enabled": sender.enabled,
        }
    invalid = sender.send(tokens, TITLE, BODY)
    if invalid:
        conn.execute("delete from public.push_tokens where token = any(%s)", (invalid,))
    return {
        "candidates": len(tokens),
        "sent": len(tokens) - len(invalid),
        "removed_tokens": len(invalid),
        "enabled": True,
    }


@router.post("/streak-at-risk", dependencies=[Depends(require_secret)])
def streak_at_risk(
    conn: psycopg.Connection = Depends(get_conn), sender: PushSender = Depends(get_sender)
):
    return run_streak_at_risk(conn, sender, datetime.now(UTC))
