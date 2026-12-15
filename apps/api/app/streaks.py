"""Streak rule (assumption, plan Q11/Q12 unanswered): a streak is a run of calendar days, in the
parent's time zone, with at least one finished chapter. It stays alive through today if yesterday
was played, and resets after a missed day. The mobile app uses the same rule for offline display."""

from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


def compute_streak(active: set[date], today: date) -> tuple[int, int]:
    """Returns (current, longest)."""
    if not active:
        return 0, 0
    cursor = today if today in active else today - timedelta(days=1)
    current = 0
    while cursor in active:
        current += 1
        cursor -= timedelta(days=1)
    longest = 0
    for d in active:
        if d - timedelta(days=1) in active:
            continue
        run, c = 0, d
        while c in active:
            run += 1
            c += timedelta(days=1)
        longest = max(longest, run)
    return current, max(longest, current)


def zone(name: str) -> ZoneInfo:
    try:
        return ZoneInfo(name)
    except (ZoneInfoNotFoundError, ValueError):
        return ZoneInfo("UTC")


def local_today(tz_name: str, now: datetime | None = None) -> date:
    return (now or datetime.now(ZoneInfo("UTC"))).astimezone(zone(tz_name)).date()
