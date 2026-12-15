from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends

from app.auth import AuthUser, current_user
from app.db import get_conn, owned_profile
from app.models import ProfileOut

router = APIRouter(prefix="/v1/profiles", tags=["profiles"])


@router.get("", response_model=list[ProfileOut])
def list_profiles(
    user: AuthUser = Depends(current_user), conn: psycopg.Connection = Depends(get_conn)
):
    rows = conn.execute(
        """
        select id, first_name, level, buddy, start_date from public.child_profiles
        where parent_id = %s and archived_at is null order by created_at
        """,
        (user.id,),
    ).fetchall()
    return rows


@router.get("/{profile_id}", response_model=ProfileOut)
def get_profile(
    profile_id: UUID,
    user: AuthUser = Depends(current_user),
    conn: psycopg.Connection = Depends(get_conn),
):
    return owned_profile(conn, user.id, profile_id)
