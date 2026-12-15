from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str = ""
    supabase_secret_key: str = ""
    supabase_publishable_key: str = ""
    database_url: str = ""
    cors_origins: str = ""


settings = Settings()
