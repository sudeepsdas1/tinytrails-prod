"""The real API against the real Supabase project, as a throwaway parent who is always deleted."""

import secrets
import uuid
from datetime import UTC, datetime, timedelta

import httpx
import psycopg
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app

pytestmark = pytest.mark.skipif(
    not (
        settings.supabase_url
        and settings.supabase_secret_key
        and settings.supabase_publishable_key
        and settings.database_url
    ),
    reason="Supabase keys not set",
)

BASE = settings.supabase_url.rstrip("/")
client = TestClient(app)


def admin():
    k = settings.supabase_secret_key
    return {"apikey": k, "Authorization": f"Bearer {k}"}


@pytest.fixture()
def me():
    email = f"api-e2e-{uuid.uuid4().hex[:10]}@example.com"
    password = secrets.token_urlsafe(18)
    created = httpx.post(
        f"{BASE}/auth/v1/admin/users",
        headers=admin(),
        json={"email": email, "password": password, "email_confirm": True},
        timeout=30,
    )
    assert created.status_code < 300, created.text
    uid = created.json()["id"]
    try:
        login = httpx.post(
            f"{BASE}/auth/v1/token?grant_type=password",
            headers={"apikey": settings.supabase_publishable_key},
            json={"email": email, "password": password},
            timeout=30,
        )
        token = login.json()["access_token"]
        sb = {
            "apikey": settings.supabase_publishable_key,
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }
        child = httpx.post(
            f"{BASE}/rest/v1/child_profiles",
            headers=sb,
            json={
                "parent_id": uid,
                "first_name": "Mia",
                "birth_month": 6,
                "birth_year": 2024,
                "buddy": "lion",
                "level": 1,
            },
            timeout=30,
        ).json()[0]
        yield {"uid": uid, "cid": child["id"], "auth": {"Authorization": f"Bearer {token}"}}
    finally:
        httpx.delete(f"{BASE}/auth/v1/admin/users/{uid}", headers=admin(), timeout=30)
        with psycopg.connect(settings.database_url) as conn:
            left = conn.execute(
                "select count(*) from public.parents where id = %s", (uid,)
            ).fetchone()[0]
        assert left == 0, "test user was not cleaned up"


def iso(delta_days=0):
    return (datetime.now(UTC) - timedelta(days=delta_days)).isoformat()


def test_sign_in_is_required_and_checked(me):
    assert client.get("/v1/profiles").status_code == 401
    assert (
        client.get("/v1/profiles", headers={"Authorization": "Bearer not-a-token"}).status_code
        == 401
    )
    r = client.get("/v1/profiles", headers=me["auth"])
    assert r.status_code == 200 and [p["first_name"] for p in r.json()] == ["Mia"]


def test_profiles_belong_to_their_parent(me):
    h = me["auth"]
    assert client.get(f"/v1/profiles/{me['cid']}", headers=h).status_code == 200
    stranger = uuid.uuid4()
    for path in (
        f"/v1/profiles/{stranger}",
        f"/v1/profiles/{stranger}/streak",
        f"/v1/profiles/{stranger}/progress",
    ):
        assert client.get(path, headers=h).status_code == 404
    body = {"days": [{"level": 1, "day": 1, "completed_at": iso(), "stars": 3}], "topics": []}
    assert client.post(f"/v1/profiles/{stranger}/progress", json=body, headers=h).status_code == 404


def test_progress_sync_is_idempotent_and_the_server_owns_the_streak(me):
    h, cid = me["auth"], me["cid"]
    url = f"/v1/profiles/{cid}/progress"
    payload = {
        "days": [
            {"level": 1, "day": 1, "completed_at": iso(1), "stars": 2},
            {"level": 1, "day": 2, "completed_at": iso(0), "stars": 3},
        ],
        "topics": [
            {
                "topic_id": "a2-d001-t1",
                "revision_done": True,
                "activity_done": True,
                "parent_card_status": "later",
                "missed_items": ["eyes"],
                "client_updated_at": iso(0),
            }
        ],
    }
    first = client.post(url, json=payload, headers=h)
    assert first.status_code == 200, first.text
    assert first.json()["days_done"] == 2 and first.json()["streak"]["current"] == 2
    again = client.post(url, json=payload, headers=h)
    assert again.json() == first.json()

    # replaying a day keeps its best stars and first finish time
    replay = {"days": [{"level": 1, "day": 1, "completed_at": iso(0), "stars": 1}], "topics": []}
    assert client.post(url, json=replay, headers=h).json()["stars"] == 5

    # an older topic update does not overwrite a newer one
    stale = {
        "days": [],
        "topics": [
            {
                "topic_id": "a2-d001-t1",
                "activity_done": False,
                "parent_card_status": "done",
                "client_updated_at": iso(3),
            }
        ],
    }
    assert client.post(url, json=stale, headers=h).status_code == 200
    topics = client.get(url, headers=h).json()["topics"]
    assert topics[0]["activity_done"] is True and topics[0]["parent_card_status"] == "later"

    streak = client.get(f"/v1/profiles/{cid}/streak", headers=h).json()
    assert streak["current"] == 2 and streak["longest"] == 2

    # the stored streak row matches (clients can read it but never write it)
    with psycopg.connect(settings.database_url) as conn:
        row = conn.execute(
            "select current, longest from public.streaks where profile_id = %s", (cid,)
        ).fetchone()
    assert row == (2, 2)


def test_bad_progress_is_rejected(me):
    url = f"/v1/profiles/{me['cid']}/progress"
    bad = {"days": [{"level": 1, "day": 400, "completed_at": iso(), "stars": 3}], "topics": []}
    assert client.post(url, json=bad, headers=me["auth"]).status_code == 422


def test_explorers_board_shows_nicknames_and_marks_samples(me):
    h, cid = me["auth"], me["cid"]
    assert (
        client.put(f"/v1/profiles/{cid}/explorer", json={"nickname": "x"}, headers=h).status_code
        == 422
    )
    assert (
        client.put(
            f"/v1/profiles/{cid}/explorer", json={"nickname": "Mia Real"}, headers=h
        ).status_code
        == 204
    )
    assert client.get(f"/v1/profiles/{cid}/explorer", headers=h).json() == {"nickname": "Mia Real"}
    board = client.get("/v1/explorers", headers=h).json()
    mine = [e for e in board if e["nickname"] == "Mia Real"]
    assert len(mine) == 1 and mine[0]["sample"] is False
    assert all(set(e) == {"nickname", "buddy", "days_done", "streak", "sample"} for e in board)
    assert any(e["sample"] for e in board)
    assert client.delete(f"/v1/profiles/{cid}/explorer", headers=h).status_code == 204
    assert all(e["nickname"] != "Mia Real" for e in client.get("/v1/explorers", headers=h).json())
    assert client.get(f"/v1/profiles/{cid}/explorer", headers=h).json() == {"nickname": None}


def test_push_token_register_and_remove(me):
    h = me["auth"]
    token = {"token": "fcm-" + secrets.token_urlsafe(40), "platform": "android"}
    assert client.put("/v1/push-tokens", json=token, headers=h).status_code == 204
    assert client.put("/v1/push-tokens", json=token, headers=h).status_code == 204  # idempotent
    with psycopg.connect(settings.database_url) as conn:
        n = conn.execute(
            "select count(*) from public.push_tokens where parent_id = %s", (me["uid"],)
        ).fetchone()[0]
    assert n == 1
    assert client.request("DELETE", "/v1/push-tokens", json=token, headers=h).status_code == 204


def test_account_deletion_removes_everything(me):
    h, cid = me["auth"], me["cid"]
    client.post(
        f"/v1/profiles/{cid}/progress",
        json={"days": [{"level": 1, "day": 1, "completed_at": iso(), "stars": 3}], "topics": []},
        headers=h,
    )
    assert client.delete("/v1/account", headers=h).status_code == 204
    with psycopg.connect(settings.database_url) as conn:
        left = conn.execute(
            "select (select count(*) from public.parents where id=%s), (select count(*) from public.child_profiles where id=%s), (select count(*) from public.day_progress where profile_id=%s)",
            (me["uid"], cid, cid),
        ).fetchone()
        audit = conn.execute(
            "select completed_at is not null from public.account_deletions where parent_id=%s",
            (me["uid"],),
        ).fetchone()
        conn.execute("delete from public.account_deletions where parent_id=%s", (me["uid"],))
        conn.commit()
    assert left == (0, 0, 0)
    assert audit == (True,)
