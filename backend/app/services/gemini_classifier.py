import json
import base64
import logging
from app.config import settings
from app.services.openrouter_client import openrouter_chat_completion

logger = logging.getLogger("autoace")

def classify_direct_audio(audio_path: str) -> dict:
    prompt = """
    Perform direct multimodal audio reasoning on the provided customer call audio clip. Output a JSON object with:
    1. "emotional_tone": One of ["neutral", "satisfied", "frustrated", "upset", "distressed"]
    2. "emotional_intensity": One of ["low", "medium", "high"]
    3. "background_noise_present": true or false
    4. "background_noise_type": String description of noise or ""
    5. "background_noise_severity": One of ["none", "low", "medium", "high"]
    6. "audio_quality": One of ["clear", "slightly_impaired", "severely_impaired"]
    7. "speaker_overlap_present": true or false
    8. "long_silence_present": true or false
    9. "confidence": Float from 0.0 to 1.0

    Return raw JSON only.
    """

    fallback_response = {
        "emotional_tone": "neutral",
        "emotional_intensity": "low",
        "background_noise_present": False,
        "background_noise_type": "",
        "background_noise_severity": "none",
        "audio_quality": "clear",
        "speaker_overlap_present": False,
        "long_silence_present": False,
        "confidence": 0.80
    }

    try:
        with open(audio_path, "rb") as f:
            audio_bytes = f.read()

        audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")
        ext = audio_path.lower().split('.')[-1]
        mime_type = "audio/ogg" if ext == "ogg" else "audio/mp3" if ext == "mp3" else "audio/flac" if ext == "flac" else "audio/wav"

        messages = [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime_type};base64,{audio_b64}"
                        }
                    }
                ]
            }
        ]

        model_name = settings.DIRECT_AUDIO_MODEL
        return openrouter_chat_completion(model=model_name, messages=messages, response_format={"type": "json_object"})

    except Exception as err:
        logger.error(f"OpenRouter Direct Audio API request failed ({err}). Returning fallback.", exc_info=True)
        return fallback_response




