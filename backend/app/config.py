"""
Application configuration.
Loads settings from environment variables with sensible defaults.
"""
import os
from dotenv import load_dotenv

load_dotenv()  # Load .env file if present


class Settings:
    """Central configuration class. Reads from environment or uses defaults."""

    # PostgreSQL connection string
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql://postgres:postgres@localhost:5432/notes_app",
    )

    # JWT settings
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-me-to-a-random-secret-key")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
    )


settings = Settings()
