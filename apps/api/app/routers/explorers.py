"""The Explorers board shows nicknames and numbers only: no photos, no names, no contact. A child
appears only after a parent opts in with a nickname. Until there are enough real explorers, sample
entries fill the board and are marked as samples."""

from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Response

from app.auth import AuthUser, current_user
from app.db import get_conn, owned_profile
from app.models import ExplorerMine, ExplorerOptIn, ExplorerOut

router = APIRouter(prefix="/v1", tags=["explorers"])

MIN_REAL_ENTRIES = 5
# The same examples as the app shows (apps/mobile/src/features/leaderboard/api.ts), always marked.
SAMPLES = [
    ExplorerOut(nickname="Sunny Fox", buddy="fox", days_done=42, streak=6, gifts=4, trophies=1, sample=True),
    ExplorerOut(nickname="Little Panda", buddy="panda", days_done=31, streak=3, gifts=3, trophies=1, sample=True),
    ExplorerOut(nickname="Brave Bunny", buddy="bunny", days_done=18, streak=4, gifts=1, trophies=1, sample=True),
    ExplorerOut(nickname="Cosy Koala", buddy="koala", days_done=9, streak=2, gifts=0, trophies=1, sample=True),
    ExplorerOut(nickname="Tiny Tiger", buddy="tiger", days_done=5, streak=1, gifts=0, trophies=1, sample=True),
]

BOARD = """
    select nickname, buddy::text as buddy, days_done, streak{extra}
    from public.explorers_view order by days_done desc, streak desc, nickname limit 50
"""


@router.get("/explorers", response_model=list[ExplorerOut])
def board(user: AuthUser = Depends(current_user), conn: psycopg.Connection = Depends(get_conn)):
    try:
        rows = conn.execute(BOARD.format(extra=", gifts, trophies")).fetchall()
    except psycopg.errors.UndefinedColumn:
        # The gifts and trophies migration (20261225000100) is not applied yet: counts show as 0.
        conn.rollback()
        rows = conn.execute(BOARD.format(extra="")).fetchall()
    real = [ExplorerOut(**r) for r in rows]
    if len(real) >= MIN_REAL_ENTRIES:
        return real
    return real + SAMPLES[: MIN_REAL_ENTRIES - len(real)]


@router.get("/profiles/{profile_id}/explorer", response_model=ExplorerMine)
def my_nickname(
    profile_id: UUID,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    """The nickname this child shows on the board, or null when the parent has not opted in."""
    owned_profile(conn, user.id, profile_id)
    row = conn.execute(
        "select nickname from public.explorer_optin where profile_id = %s", (profile_id,)
    ).fetchone()
    return ExplorerMine(nickname=row["nickname"] if row else None)


@router.put("/profiles/{profile_id}/explorer", status_code=204)
def opt_in(
    profile_id: UUID,
    body: ExplorerOptIn,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    owned_profile(conn, user.id, profile_id)
    try:
        conn.execute(
            """
            insert into public.explorer_optin (profile_id, nickname) values (%s, %s)
            on conflict (profile_id) do update set nickname = excluded.nickname
            """,
            (profile_id, body.nickname.strip()),
        )
    except psycopg.errors.UniqueViolation:
        # Nicknames are unique on the board (migration 20261220000100).
        raise HTTPException(status_code=409, detail="That nickname is already taken") from None
    return Response(status_code=204)


@router.delete("/profiles/{profile_id}/explorer", status_code=204)
def opt_out(
    profile_id: UUID,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    owned_profile(conn, user.id, profile_id)
    conn.execute("delete from public.explorer_optin where profile_id = %s", (profile_id,))
    return Response(status_code=204)
