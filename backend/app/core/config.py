from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Aladdin"
    app_version: str = "1.0.0"
    debug: bool = False
    cors_origins: list[str] = ["http://localhost:3000"]

    model_config = {"env_prefix": "ALADDIN_"}


settings = Settings()
