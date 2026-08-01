import os
from pydantic import BaseModel

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass




class Settings(BaseModel):
    OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")

    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    MONGODB_URI: str = os.getenv("MONGODB_URI", "")
    CLERK_SECRET_KEY: str = os.getenv("CLERK_SECRET_KEY", "")
    COST_PER_AUDIO_MINUTE_CEILING: float = 0.003
    DIRECT_AUDIO_MODEL: str = os.getenv("DIRECT_AUDIO_MODEL", "google/gemini-2.0-flash-001")
    HYBRID_PIPELINE_MODEL: str = os.getenv("HYBRID_PIPELINE_MODEL", "openai/gpt-4o-mini")

settings = Settings()

