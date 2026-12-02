import os
from typing import List
from dotenv import load_dotenv, find_dotenv

# Search and load .env from multiple potential locations
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT_ENV = os.path.join(BASE_DIR, ".env")
BACKEND_ENV = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")

if os.path.exists(ROOT_ENV):
    load_dotenv(dotenv_path=ROOT_ENV, override=True)
elif os.path.exists(BACKEND_ENV):
    load_dotenv(dotenv_path=BACKEND_ENV, override=True)
else:
    load_dotenv(find_dotenv(), override=True)

class Settings:
    PROJECT_NAME: str = "YouTube Content Analyzer"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    @property
    def YOUTUBE_API_KEY(self) -> str:
        # Dynamic property to allow hot-reloading if .env changes
        key = os.getenv("YOUTUBE_API_KEY", "")
        if not key and os.path.exists(ROOT_ENV):
            load_dotenv(dotenv_path=ROOT_ENV, override=True)
            key = os.getenv("YOUTUBE_API_KEY", "")
        return key.strip().strip("'\"")

    @property
    def DATABASE_URL(self) -> str:
        return os.getenv("DATABASE_URL", "sqlite:///./youtube_analyzer.db")

    @property
    def FRONTEND_ORIGIN(self) -> str:
        return os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ]
    
    @property
    def HOST(self) -> str:
        return os.getenv("HOST", "127.0.0.1")

    @property
    def PORT(self) -> int:
        return int(os.getenv("PORT", "8000"))

    @property
    def DEBUG(self) -> bool:
        return os.getenv("DEBUG", "False").lower() in ("true", "1", "yes")

settings = Settings()

