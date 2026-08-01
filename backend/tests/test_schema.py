import pytest
from pydantic import ValidationError
from app.models.schema import EvaluationOutput, EmotionalTone, EmotionalIntensity, AudioQuality, EvaluationMode

def test_valid_evaluation_output():
    data = {
        "emotional_tone": "frustrated",
        "emotional_intensity": "medium",
        "background_noise_present": True,
        "background_noise_type": "office chatter",
        "background_noise_severity": "low",
        "audio_quality": "clear",
        "speaker_overlap_present": False,
        "long_silence_present": False,
        "confidence": 0.82
    }
    output = EvaluationOutput(**data)
    assert output.emotional_tone == EmotionalTone.FRUSTRATED
    assert output.confidence == 0.82

def test_evaluation_mode_enum():
    assert EvaluationMode.DIRECT_GEMINI_FLASH == "direct_gemini_flash"
    assert EvaluationMode.HYBRID_GPT4O_MINI == "hybrid_gpt4o_mini"
