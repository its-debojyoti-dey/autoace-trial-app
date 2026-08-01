import json
from google import genai
from google.genai import types
from app.config import settings

def classify_direct_audio(audio_path: str) -> dict:
    if not settings.GEMINI_API_KEY:
        return {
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

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    with open(audio_path, "rb") as f:
        audio_bytes = f.read()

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

    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=[types.Part.from_bytes(data=audio_bytes, mime_type='audio/wav'), prompt],
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return json.loads(response.text)
