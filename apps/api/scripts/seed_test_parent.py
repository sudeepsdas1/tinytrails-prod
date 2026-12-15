"""Creates ONE test parent with an age 2 child and an age 3 child in the connected Supabase project.

Not run automatically. Usage (from apps/api):
    .venv\\Scripts\\python scripts\\seed_test_parent.py --confirm

Prints the test login once. The password is random and is not stored anywhere.
Use it only in a development project; delete the user in the Supabase dashboard when done.
"""

import secrets
import sys

import httpx
import psycopg

from app.config import settings

EMAIL = "seed-parent@example.com"


def main() -> int:
    if "--confirm" not in sys.argv:
        print(
            "This creates a test user in the Supabase project from apps/api/.env. Re-run with --confirm."
        )
        return 1
    if not (settings.supabase_url and settings.supabase_secret_key and settings.database_url):
        print("SUPABASE_URL, SUPABASE_SECRET_KEY and DATABASE_URL must be set in apps/api/.env")
        return 1

    password = secrets.token_urlsafe(18)
    headers = {
        "apikey": settings.supabase_secret_key,
        "Authorization": f"Bearer {settings.supabase_secret_key}",
    }
    resp = httpx.post(
        f"{settings.supabase_url}/auth/v1/admin/users",
        headers=headers,
        json={"email": EMAIL, "password": password, "email_confirm": True},
        timeout=30,
    )
    if resp.status_code >= 400:
        print(f"Could not create the user ({resp.status_code}): {resp.text[:200]}")
        return 1
    user_id = resp.json()["id"]

    with psycopg.connect(settings.database_url) as conn:
        conn.execute(
            "update public.parents set display_name = 'Test Parent', role = 'mum', consented_at = now(), "
            "consent_version = 'seed' where id = %s",
            (user_id,),
        )
        conn.execute(
            "insert into public.child_profiles (parent_id, first_name, birth_month, birth_year, buddy, level) "
            "values (%s, 'Ava', 6, 2024, 'bunny', 1), (%s, 'Noah', 6, 2023, 'fox', 2)",
            (user_id, user_id),
        )
    print(f"Created {EMAIL} with children Ava (age 2, level 1) and Noah (age 3, level 2).")
    print(f"Password (shown once): {password}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
