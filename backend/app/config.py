import os
from pydantic import BaseModel

class Settings(BaseModel):
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017/autoace_trial")
    CLERK_SECRET_KEY: str = os.getenv("CLERK_SECRET_KEY", "")
    COST_PER_AUDIO_MINUTE_CEILING: float = 0.003

settings = Settings()
