"""Row-level security tests against the real Supabase database.

Every test runs inside one transaction that is rolled back, so no data is left behind.
Skipped automatically when DATABASE_URL is not set.
"""

import json
import uuid

import psycopg
import pytest
from psycopg import errors

from app.config import settings

pytestmark = pytest.mark.skipif(not settings.database_url, reason="DATABASE_URL not set")


@pytest.fixture()
def db():
    conn = psycopg.connect(settings.database_url, autocommit=False, connect_timeout=15)
    try:
        yield conn
    finally:
        conn.rollback()
        conn.close()


def new_user(conn) -> str:
    uid = str(uuid.uuid4())
    conn.execute(
        "insert into auth.users (id, aud, role, email) values (%s, 'authenticated', 'authenticated', %s)",
        (uid, f"rls-test-{uid}@example.invalid"),
    )
    return uid


def as_user(conn, uid: str) -> None:
    conn.execute("reset role")
    conn.execute("set local role authenticated")
    claims = json.dumps({"sub": uid, "role": "authenticated"})
    conn.execute("select set_config('request.jwt.claims', %s, true)", (claims,))


def as_anon(conn) -> None:
    conn.execute("reset role")
    conn.execute("set local role anon")


def as_service(conn) -> None:
    conn.execute("reset role")


def add_child(conn, parent_id: str, name="Mia", level=1) -> str:
    row = conn.execute(
        "insert into public.child_profiles (parent_id, first_name, birth_month, birth_year, buddy, level) "
        "values (%s, %s, 3, 2024, 'lion', %s) returning id",
        (parent_id, name, level),
    ).fetchone()
    return str(row[0])


def count(conn, sql: str, args=()) -> int:
    return conn.execute(sql, args).fetchone()[0]


def test_signup_creates_parent_and_reminder_rows(db):
    uid = new_user(db)
    assert count(db, "select count(*) from public.parents where id = %s", (uid,)) == 1
    assert (
        count(db, "select count(*) from public.reminder_settings where parent_id = %s", (uid,)) == 1
    )


def test_child_creation_creates_streak_row(db):
    a = new_user(db)
    as_user(db, a)
    child = add_child(db, a)
    assert count(db, "select count(*) from public.streaks where profile_id = %s", (child,)) == 1


def test_parent_cannot_see_or_change_another_familys_data(db):
    a, b = new_user(db), new_user(db)
    as_user(db, a)
    child_a = add_child(db, a)
    db.execute(
        "insert into public.day_progress (profile_id, level, day, completed_at) values (%s, 1, 1, now())",
        (child_a,),
    )
    as_user(db, b)
    assert count(db, "select count(*) from public.child_profiles") == 0
    assert count(db, "select count(*) from public.day_progress") == 0
    assert count(db, "select count(*) from public.parents") == 1  # only their own row
    # cannot update or delete A's child (silently matches 0 rows)
    assert (
        db.execute(
            "update public.child_profiles set first_name = 'x' where id = %s", (child_a,)
        ).rowcount
        == 0
    )
    assert db.execute("delete from public.child_profiles where id = %s", (child_a,)).rowcount == 0
    # cannot insert a child under A, or progress for A's child
    with pytest.raises(errors.InsufficientPrivilege), db.transaction():
        add_child(db, a, "Sneaky")
    with pytest.raises(errors.InsufficientPrivilege), db.transaction():
        db.execute(
            "insert into public.day_progress (profile_id, level, day, completed_at) values (%s, 1, 2, now())",
            (child_a,),
        )


def test_progress_sync_is_idempotent_and_validated(db):
    a = new_user(db)
    as_user(db, a)
    child = add_child(db, a)
    upsert = (
        "insert into public.day_progress (profile_id, level, day, completed_at, stars) values (%s, 1, 5, now(), %s) "
        "on conflict (profile_id, level, day) do update set stars = excluded.stars"
    )
    db.execute(upsert, (child, 2))
    db.execute(upsert, (child, 3))
    assert (
        count(db, "select count(*) from public.day_progress where profile_id = %s", (child,)) == 1
    )
    assert count(db, "select stars from public.day_progress where profile_id = %s", (child,)) == 3
    with pytest.raises(errors.CheckViolation), db.transaction():
        db.execute(upsert, (child, 9))
    with pytest.raises(errors.CheckViolation), db.transaction():
        db.execute(
            "insert into public.day_progress (profile_id, level, day, completed_at) values (%s, 1, 400, now())",
            (child,),
        )
    with pytest.raises(errors.CheckViolation), db.transaction():
        db.execute(
            "insert into public.topic_results (profile_id, topic_id) values (%s, 'bad-id')",
            (child,),
        )


def test_clients_can_read_but_not_write_streaks(db):
    a = new_user(db)
    as_user(db, a)
    child = add_child(db, a)
    assert count(db, "select current from public.streaks where profile_id = %s", (child,)) == 0
    with pytest.raises(errors.InsufficientPrivilege), db.transaction():
        db.execute("update public.streaks set current = 99 where profile_id = %s", (child,))
    as_service(db)
    db.execute("update public.streaks set current = 4 where profile_id = %s", (child,))
    assert count(db, "select current from public.streaks where profile_id = %s", (child,)) == 4


def test_anonymous_users_get_nothing(db):
    as_anon(db)
    for table in (
        "parents",
        "child_profiles",
        "day_progress",
        "streaks",
        "push_tokens",
        "explorers_view",
    ):
        with pytest.raises(errors.InsufficientPrivilege), db.transaction():
            db.execute(f"select 1 from public.{table} limit 1")


def test_child_limit_and_parent_lock(db):
    a, b = new_user(db), new_user(db)
    as_user(db, a)
    child = add_child(db, a)
    for i in range(5):
        add_child(db, a, f"Kid{i}")
    with pytest.raises(errors.CheckViolation), db.transaction():
        add_child(db, a, "Seventh")
    # blocked by the lock trigger (check violation) or, failing that, by row-level security
    with pytest.raises((errors.CheckViolation, errors.InsufficientPrivilege)), db.transaction():
        db.execute("update public.child_profiles set parent_id = %s where id = %s", (b, child))


def test_child_data_is_validated(db):
    a = new_user(db)
    as_user(db, a)
    for bad in (
        ("", 3, 2024, 1),
        ("Mia", 13, 2024, 1),
        ("Mia", 3, 1999, 1),
        ("Mia", 3, 2024, 3),
    ):
        with pytest.raises(errors.CheckViolation), db.transaction():
            db.execute(
                "insert into public.child_profiles (parent_id, first_name, birth_month, birth_year, buddy, level) "
                "values (%s, %s, %s, %s, 'fox', %s)",
                (a, *bad),
            )


def test_explorers_board_shows_only_opted_in_nicknames_and_counts(db):
    a, b = new_user(db), new_user(db)
    as_user(db, a)
    shown = add_child(db, a, "SecretFirstName")
    hidden = add_child(db, a, "NotOptedIn")
    db.execute(
        "insert into public.explorer_optin (profile_id, nickname) values (%s, 'Sunny-Fox')",
        (shown,),
    )
    db.execute(
        "insert into public.day_progress (profile_id, level, day, completed_at) values (%s, 1, 1, now())",
        (shown,),
    )
    with pytest.raises(errors.CheckViolation), db.transaction():
        db.execute(
            "insert into public.explorer_optin (profile_id, nickname) values (%s, 'bad@name!')",
            (hidden,),
        )
    as_user(db, b)
    rows = db.execute("select * from public.explorers_view").fetchall()
    cols = [d.name for d in db.execute("select * from public.explorers_view limit 0").description]
    assert cols == ["nickname", "buddy", "days_done", "streak"]
    assert len(rows) == 1 and rows[0][0] == "Sunny-Fox" and rows[0][2] == 1
    assert "SecretFirstName" not in str(rows)
    # B cannot opt in A's child
    with pytest.raises(errors.InsufficientPrivilege), db.transaction():
        db.execute(
            "insert into public.explorer_optin (profile_id, nickname) values (%s, 'Hijack')",
            (hidden,),
        )


def test_push_tokens_are_private_and_deletion_log_is_service_only(db):
    a, b = new_user(db), new_user(db)
    as_user(db, a)
    db.execute(
        "insert into public.push_tokens (parent_id, token, platform) values (%s, %s, 'android')",
        (a, "t" * 40),
    )
    as_user(db, b)
    assert count(db, "select count(*) from public.push_tokens") == 0
    with pytest.raises(errors.InsufficientPrivilege), db.transaction():
        db.execute("select 1 from public.account_deletions")


def test_deleting_a_user_removes_all_their_data(db):
    a = new_user(db)
    as_user(db, a)
    child = add_child(db, a)
    db.execute(
        "insert into public.day_progress (profile_id, level, day, completed_at) values (%s, 1, 1, now())",
        (child,),
    )
    as_service(db)
    db.execute("delete from auth.users where id = %s", (a,))
    for table, col in (
        ("parents", "id"),
        ("child_profiles", "parent_id"),
        ("reminder_settings", "parent_id"),
    ):
        assert count(db, f"select count(*) from public.{table} where {col} = %s", (a,)) == 0
    assert (
        count(db, "select count(*) from public.day_progress where profile_id = %s", (child,)) == 0
    )
    assert count(db, "select count(*) from public.streaks where profile_id = %s", (child,)) == 0
