"""The Explorers board shows nicknames and numbers only: no photos, no names, no contact. A child
appears only after a parent opts in with a nickname. Until there are enough real explorers, sample
entries fill the board and are marked as samples."""

from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, Response

from app.auth import AuthUser, current_user
from app.db import get_conn, owned_profile
from app.models import ExplorerOptIn, ExplorerOut

router = APIRouter(prefix="/v1", tags=["explorers"])

MIN_REAL_ENTRIES = 5
SAMPLES = [
    ExplorerOut(nickname="Sample Sunny", buddy="lion", days_done=21, streak=7, sample=True),
    ExplorerOut(nickname="Sample Pip", buddy="bunny", days_done=14, streak=5, sample=True),
    ExplorerOut(nickname="Sample Bamboo", buddy="panda", days_done=9, streak=3, sample=True),
    ExplorerOut(nickname="Sample Fern", buddy="fox", days_done=6, streak=2, sample=True),
    ExplorerOut(nickname="Sample Hoot", buddy="owl", days_done=3, streak=1, sample=True),
]


@router.get("/explorers", response_model=list[ExplorerOut])
def board(user: AuthUser = Depends(current_user), conn: psycopg.Connection = Depends(get_conn)):
    rows = conn.execute(
        """
        select nickname, buddy::text as buddy, days_done, streak
        from public.explorers_view order by days_done desc, streak desc, nickname limit 50
        """
    ).fetchall()
    real = [ExplorerOut(**r) for r in rows]
    if len(real) >= MIN_REAL_ENTRIES:
        return real
    return real + SAMPLES[: MIN_REAL_ENTRIES - len(real)]


@router.put("/profiles/{profile_id}/explorer", status_code=204)
def opt_in(
    profile_id: UUID,
    body: ExplorerOptIn,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    owned_profile(conn, user.id, profile_id)
    conn.execute(
        """
        insert into public.explorer_optin (profile_id, nickname) values (%s, %s)
        on conflict (profile_id) do update set nickname = excluded.nickname
        """,
        (profile_id, body.nickname.strip()),
    )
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
