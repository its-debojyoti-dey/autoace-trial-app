import json
import logging
from app.config import settings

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

    # 1. Use native Google Gemini SDK if GEMINI_API_KEY is set
    if settings.GEMINI_API_KEY:
        try:
            from google import genai
            from google.genai import types
            
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            with open(audio_path, "rb") as f:
                audio_bytes = f.read()

            ext = audio_path.lower().split('.')[-1]
            mime_type = "audio/ogg" if ext == "ogg" else "audio/mp3" if ext == "mp3" else "audio/flac" if ext == "flac" else "audio/wav"

            response = client.models.generate_content(
                model='gemini-2.0-flash',
                contents=[types.Part.from_bytes(data=audio_bytes, mime_type=mime_type), prompt],
                config=types.GenerateContentConfig(response_mime_type="application/json")
            )
            return json.loads(response.text)
        except Exception as err:
            logger.error(f"Native Gemini API request failed ({err}). Returning fallback.", exc_info=True)
            return fallback_response

    # 2. OpenRouter client fallback if OPENROUTER_API_KEY is set
    if settings.OPENROUTER_API_KEY:
        try:
            import base64
            from openai import OpenAI
            
            client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=settings.OPENROUTER_API_KEY
            )

            with open(audio_path, "rb") as f:
                audio_bytes = f.read()

            audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")
            ext = audio_path.lower().split('.')[-1]
            mime_type = "audio/ogg" if ext == "ogg" else "audio/mp3" if ext == "mp3" else "audio/flac" if ext == "flac" else "audio/wav"

            response = client.chat.completions.create(
                model=settings.DIRECT_AUDIO_MODEL,
                messages=[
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
                ],
                response_format={"type": "json_object"}
            )
            return json.loads(response.choices[0].message.content)
        except Exception as err:
            logger.error(f"OpenRouter Direct Audio API request failed ({err}). Returning fallback.", exc_info=True)
            return fallback_response

    logger.warning("No GEMINI_API_KEY or OPENROUTER_API_KEY provided. Returning fallback dict.")
    return fallback_response



