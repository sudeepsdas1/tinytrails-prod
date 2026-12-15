from datetime import UTC, date, datetime
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.push import DisabledSender
from app.routers import jobs


class FakeSender:
    enabled = True

    def __init__(self, invalid=()):
        self.sent: list[tuple[list[str], str, str]] = []
        self.invalid = list(invalid)

    def send(self, tokens, title, body):
        self.sent.append((tokens, title, body))
        return [t for t in tokens if t in self.invalid]


def conn_with(rows):
    conn = MagicMock()
    conn.execute.return_value.fetchall.return_value = rows
    return conn


def row(token, tz, last):
    return {"token": token, "timezone": tz, "last_active_date": last}


NOW = datetime(2027, 1, 5, 19, 30, tzinfo=UTC)  # 19:30 UTC, 01:00 next day in Kolkata


def test_only_parents_in_their_evening_hour_who_have_not_played_today():
    rows = [
        row("alive-utc", "UTC", date(2027, 1, 4)),  # played yesterday, not today: nudge
        row("played-today", "UTC", date(2027, 1, 5)),  # already played: no nudge
        row("broken", "UTC", date(2027, 1, 3)),  # streak already broken: no nudge
        row("wrong-hour", "Asia/Kolkata", date(2027, 1, 5)),  # 01:00 there: not their hour
    ]
    assert jobs.streak_at_risk_tokens(conn_with(rows), NOW) == ["alive-utc"]


def test_message_has_no_child_name():
    assert "Mia" not in jobs.BODY and "Mia" not in jobs.TITLE


def test_sends_and_removes_dead_tokens():
    conn = conn_with([row("good", "UTC", date(2027, 1, 4)), row("dead", "UTC", date(2027, 1, 4))])
    sender = FakeSender(invalid=["dead"])
    result = jobs.run_streak_at_risk(conn, sender, NOW)
    assert result == {"candidates": 2, "sent": 1, "removed_tokens": 1, "enabled": True}
    assert sender.sent[0][0] == ["dead", "good"]
    assert any("delete from public.push_tokens" in str(c) for c in conn.execute.call_args_list)


def test_disabled_sender_sends_nothing():
    conn = conn_with([row("good", "UTC", date(2027, 1, 4))])
    result = jobs.run_streak_at_risk(conn, DisabledSender(), NOW)
    assert result == {"candidates": 1, "sent": 0, "removed_tokens": 0, "enabled": False}


def test_job_endpoint_needs_the_secret(monkeypatch):
    client = TestClient(app)
    monkeypatch.setattr(settings, "internal_job_secret", "")
    assert client.post("/v1/internal/jobs/streak-at-risk").status_code == 503
    monkeypatch.setattr(settings, "internal_job_secret", "s3cret-value")
    assert client.post("/v1/internal/jobs/streak-at-risk").status_code == 401
    r = client.post("/v1/internal/jobs/streak-at-risk", headers={"X-Job-Secret": "wrong"})
    assert r.status_code == 401


@pytest.mark.skipif(not settings.database_url, reason="database not configured")
def test_job_runs_against_the_real_database_with_no_firebase(monkeypatch):
    monkeypatch.setattr(settings, "internal_job_secret", "s3cret-value")
    r = TestClient(app).post(
        "/v1/internal/jobs/streak-at-risk", headers={"X-Job-Secret": "s3cret-value"}
    )
    assert r.status_code == 200
    assert r.json()["sent"] == 0 and r.json()["enabled"] is False
