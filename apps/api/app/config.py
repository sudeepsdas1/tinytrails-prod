from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str = ""
    supabase_secret_key: str = ""
    supabase_publishable_key: str = ""
    database_url: str = ""
    cors_origins: str = ""
    # Shared secret for server-to-server jobs (for example the streak-at-risk push). Empty disables them.
    internal_job_secret: str = ""
    # Firebase service account (the whole JSON as one string) for server pushes. Empty disables pushes.
    firebase_service_account_json: str = ""
    # Optional override; otherwise the content version is a hash of the curriculum JSON files.
    content_version: str = ""


settings = Settings()
