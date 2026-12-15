"""End-to-end check of the exact calls the mobile app makes, over Supabase's public REST API.

Creates a throwaway parent, signs in as them with the publishable key (so row-level security
applies exactly as it does on a phone), runs the onboarding save, then ALWAYS deletes the user
(which cascades to every row). Skipped when the keys are not configured.
"""

import secrets
import uuid

import httpx
import psycopg
import pytest

from app.config import settings

pytestmark = pytest.mark.skipif(
    not (
        settings.supabase_url and settings.supabase_secret_key and settings.supabase_publishable_key
    ),
    reason="Supabase keys not set",
)

BASE = settings.supabase_url.rstrip("/")


def admin_headers():
    k = settings.supabase_secret_key
    return {"apikey": k, "Authorization": f"Bearer {k}"}


@pytest.fixture()
def parent():
    email = f"app-e2e-{uuid.uuid4().hex[:10]}@example.com"
    password = secrets.token_urlsafe(18)
    created = httpx.post(
        f"{BASE}/auth/v1/admin/users",
        headers=admin_headers(),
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
        assert login.status_code == 200, login.text
        token = login.json()["access_token"]
        headers = {
            "apikey": settings.supabase_publishable_key,
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }
        yield uid, headers
    finally:
        httpx.delete(f"{BASE}/auth/v1/admin/users/{uid}", headers=admin_headers(), timeout=30)
        with psycopg.connect(settings.database_url) as conn:
            left = conn.execute(
                "select count(*) from public.parents where id = %s", (uid,)
            ).fetchone()[0]
        assert left == 0, "test user was not cleaned up"


def rest(method, path, headers, **kw):
    return httpx.request(method, f"{BASE}/rest/v1/{path}", headers=headers, timeout=30, **kw)


def test_onboarding_save_then_read_back(parent):
    uid, h = parent
    # sign-up trigger created the rows
    me = rest("GET", "parents?select=role,voice_accent,voice_speed,timezone,consented_at", h)
    assert me.status_code == 200 and len(me.json()) == 1
    assert (
        rest("GET", "reminder_settings?select=enabled,local_time", h).json()[0]["enabled"] is True
    )

    # the same calls finalizeOnboarding makes
    r = rest(
        "PATCH",
        f"parents?id=eq.{uid}",
        h,
        json={"role": "dad", "voice_accent": "en-GB", "voice_speed": "gentle"},
    )
    assert r.status_code == 200, r.text
    r = rest(
        "PATCH",
        f"parents?id=eq.{uid}",
        h,
        json={
            "timezone": "Asia/Kolkata",
            "consented_at": "2026-12-16T10:00:00Z",
            "consent_version": "v1-2026-12",
        },
    )
    assert r.status_code == 200, r.text
    r = rest(
        "PATCH",
        f"reminder_settings?parent_id=eq.{uid}",
        h,
        json={"enabled": True, "local_time": "18:30"},
    )
    assert r.status_code == 200 and r.json()[0]["local_time"].startswith("18:30")
    child = rest(
        "POST",
        "child_profiles?select=id,first_name,birth_month,birth_year,buddy,level,start_date",
        h,
        json={
            "parent_id": uid,
            "first_name": "Mia",
            "birth_month": 6,
            "birth_year": 2024,
            "buddy": "bunny",
            "level": 1,
        },
    )
    assert child.status_code == 201, child.text
    cid = child.json()[0]["id"]

    listed = rest(
        "GET",
        "child_profiles?select=id,first_name,level&archived_at=is.null&order=created_at.asc",
        h,
    )
    assert [c["first_name"] for c in listed.json()] == ["Mia"]
    assert rest("GET", f"streaks?profile_id=eq.{cid}&select=current", h).json() == [{"current": 0}]

    # grown-ups area: change level
    assert (
        rest("PATCH", f"child_profiles?id=eq.{cid}", h, json={"level": 2}).json()[0]["level"] == 2
    )

    # a second child, and the settings read back
    r = rest(
        "POST",
        "child_profiles",
        h,
        json={
            "parent_id": uid,
            "first_name": "Noah",
            "birth_month": 1,
            "birth_year": 2023,
            "buddy": "fox",
            "level": 2,
        },
    )
    assert r.status_code == 201
    settings_row = rest("GET", "parents?select=role,voice_accent,voice_speed", h).json()[0]
    assert settings_row == {"role": "dad", "voice_accent": "en-GB", "voice_speed": "gentle"}


def test_clients_cannot_cheat(parent):
    uid, h = parent
    cid = rest(
        "POST",
        "child_profiles",
        h,
        json={
            "parent_id": uid,
            "first_name": "Mia",
            "birth_month": 6,
            "birth_year": 2024,
            "buddy": "lion",
            "level": 1,
        },
    ).json()[0]["id"]
    # cannot write a streak
    r = rest("PATCH", f"streaks?profile_id=eq.{cid}", h, json={"current": 99})
    assert r.status_code in (401, 403), r.text
    # cannot create a child for someone else
    r = rest(
        "POST",
        "child_profiles",
        h,
        json={
            "parent_id": str(uuid.uuid4()),
            "first_name": "Sneaky",
            "birth_month": 6,
            "birth_year": 2024,
            "buddy": "lion",
            "level": 1,
        },
    )
    assert r.status_code in (401, 403), r.text
    # invalid data is refused by the database, not just the app
    r = rest(
        "POST",
        "child_profiles",
        h,
        json={
            "parent_id": uid,
            "first_name": "",
            "birth_month": 6,
            "birth_year": 2024,
            "buddy": "lion",
            "level": 1,
        },
    )
    assert r.status_code == 400, r.text
    # the board and deletion log are not readable for ordinary users beyond their rules
    assert rest("GET", "account_deletions", h).status_code in (401, 403)
    assert rest("GET", "explorers_view", h).json() == []


def test_progress_sync_is_idempotent(parent):
    """The mobile app upserts finished days and topics; repeating a sync must not duplicate rows."""
    uid, h = parent
    cid = rest(
        "POST",
        "child_profiles",
        h,
        json={
            "parent_id": uid,
            "first_name": "Mia",
            "birth_month": 6,
            "birth_year": 2024,
            "buddy": "lion",
            "level": 1,
        },
    ).json()[0]["id"]
    upsert = {**h, "Prefer": "resolution=merge-duplicates,return=representation"}
    topics = [
        {
            "profile_id": cid,
            "topic_id": "a2-d001-t1",
            "revision_done": True,
            "activity_done": True,
            "parent_card_status": "later",
            "missed_items": ["eyes"],
            "client_updated_at": "2027-01-01T10:00:00Z",
        }
    ]
    day = [
        {
            "profile_id": cid,
            "level": 1,
            "day": 1,
            "completed_at": "2027-01-01T10:05:00Z",
            "stars": 3,
            "client_updated_at": "2027-01-01T10:05:00Z",
        }
    ]
    for _ in range(2):  # same payload twice, like a retry after a dropped connection
        r = rest("POST", "topic_results?on_conflict=profile_id,topic_id", upsert, json=topics)
        assert r.status_code in (200, 201), r.text
        r = rest("POST", "day_progress?on_conflict=profile_id,level,day", upsert, json=day)
        assert r.status_code in (200, 201), r.text
    assert len(rest("GET", f"day_progress?profile_id=eq.{cid}", h).json()) == 1
    assert len(rest("GET", f"topic_results?profile_id=eq.{cid}", h).json()) == 1

    # a later sync of the same topic updates it rather than failing
    topics[0]["parent_card_status"] = "done"
    r = rest("POST", "topic_results?on_conflict=profile_id,topic_id", upsert, json=topics)
    assert r.status_code in (200, 201), r.text
    assert r.json()[0]["parent_card_status"] == "done"

    # and a client cannot record progress for a child that is not theirs
    other = [{**day[0], "profile_id": str(uuid.uuid4())}]
    r = rest("POST", "day_progress?on_conflict=profile_id,level,day", upsert, json=other)
    assert r.status_code in (401, 403), r.text
