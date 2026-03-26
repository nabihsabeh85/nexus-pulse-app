from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://localhost:5432/semanticstudio_dev"
    cors_allowed_origins: str = "http://localhost:5173"
    sync_interval_minutes: int = 5
    capstone_health_url: str = "https://capstone-chat.azurewebsites.net/health"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
