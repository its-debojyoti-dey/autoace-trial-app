import json
import logging
import urllib.request
import urllib.error
from app.config import settings

logger = logging.getLogger("autoace")

def openrouter_chat_completion(model: str, messages: list, response_format: dict = None) -> dict:
    """
    Pure HTTP Client for OpenRouter API eliminating all SDK dependencies (google-genai, openai).
    """
    api_key = settings.OPENROUTER_API_KEY or settings.GEMINI_API_KEY or settings.OPENAI_API_KEY
    if not api_key:
        raise ValueError("No OpenRouter API key configured.")

    url = "https://openrouter.ai/api/v1/chat/completions"
    payload = {
        "model": model,
        "messages": messages
    }
    if response_format:
        payload["response_format"] = response_format

    data = json.dumps(payload).encode("utf-8")
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/autoace-trial-app",
        "X-Title": "AutoAce AI Audio Classifier"
    }

    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    
    with urllib.request.urlopen(req, timeout=60) as resp:
        body = resp.read().decode("utf-8")
        result = json.loads(body)
        content_str = result["choices"][0]["message"]["content"]
        return json.loads(content_str)
