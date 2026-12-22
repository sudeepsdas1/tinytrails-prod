"""Endpoints and checks that need no database or sign-in."""

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import app
from app.models import DayIn, ProgressIn, TopicIn

client = TestClient(app)


def test_content_version_lists_both_levels():
    r = client.get("/v1/content/version")
    assert r.status_code == 200
    body = r.json()
    assert body["levels"]["1"] == {"days": 365, "topics": 1460}
    assert body["levels"]["2"] == {"days": 365, "topics": 1825}
    assert len(body["version"]) == 12


@pytest.mark.parametrize(
    "method,path",
    [
        ("get", "/v1/profiles"),
        ("post", "/v1/profiles/00000000-0000-0000-0000-000000000000/progress"),
        ("get", "/v1/explorers"),
        ("get", "/v1/profiles/00000000-0000-0000-0000-000000000000/explorer"),
        ("put", "/v1/push-tokens"),
        ("delete", "/v1/account"),
    ],
)
def test_protected_routes_need_sign_in(method, path):
    assert getattr(client, method)(path).status_code in (401, 403)


def test_progress_payload_is_validated():
    ok = {"level": 1, "day": 1, "completed_at": "2026-06-01T10:00:00Z", "stars": 3}
    DayIn(**ok)
    for bad in (
        {**ok, "day": 0},
        {**ok, "day": 366},
        {**ok, "stars": 4},
        {**ok, "level": 3},
        {**ok, "completed_at": "2026-06-01T10:00:00"},  # no time zone
        {**ok, "completed_at": "2999-01-01T00:00:00Z"},  # far future
        {**ok, "extra": 1},
    ):
        with pytest.raises(ValidationError):
            DayIn(**bad)
    topic = {"topic_id": "a2-d001-t1", "client_updated_at": "2026-06-01T10:00:00Z"}
    TopicIn(**topic)
    with pytest.raises(ValidationError):
        TopicIn(**{**topic, "topic_id": "a2-d001-t9"})
    with pytest.raises(ValidationError):
        TopicIn(**{**topic, "missed_items": ["x"] * 21})
    with pytest.raises(ValidationError):
        ProgressIn(days=[ok] * 401)
