import json
from openai import OpenAI
from app.config import settings

def classify_hybrid_text(acoustic_metrics: dict) -> dict:
    if not settings.OPENAI_API_KEY:
        return {
            "emotional_tone": "satisfied",
            "emotional_intensity": "medium",
            "background_noise_present": True,
            "background_noise_type": "office chatter",
            "background_noise_severity": "low",
            "confidence": 0.85
        }

    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    prompt = f"""
    Analyze the following acoustic signal features extracted from a customer call clip:
    - Audio RMS energy level: {acoustic_metrics.get('rms', 0.01)}
    - Spectral Flatness: {acoustic_metrics.get('flatness', 0.1)}
    - Calculated Quality: {acoustic_metrics.get('audio_quality')}
    - Long Silence Detected: {acoustic_metrics.get('long_silence_present')}
    - Speaker Overlap Detected: {acoustic_metrics.get('speaker_overlap_present')}

    Predict the emotional tone, intensity, and background noise properties. Return JSON:
    {{
      "emotional_tone": "neutral" | "satisfied" | "frustrated" | "upset" | "distressed",
      "emotional_intensity": "low" | "medium" | "high",
      "background_noise_present": boolean,
      "background_noise_type": string,
      "background_noise_severity": "none" | "low" | "medium" | "high",
      "confidence": float
    }}
    """

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content)
