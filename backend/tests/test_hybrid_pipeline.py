import os
import pytest
from unittest.mock import patch
from app.services.hybrid_pipeline import process_audio_clip
from app.models.schema import EvaluationOutput, EvaluationMode, EmotionalTone

@pytest.fixture
def mock_audio_path(tmp_path):
    path = os.path.join(tmp_path, "sample.wav")
    with open(path, "wb") as f:
        f.write(b"RIFF....WAVEfmt ....data....")
    return path

@patch("app.services.gemini_classifier.classify_direct_audio")
@patch("app.services.gpt4o_mini_classifier.classify_hybrid_text")
@patch("app.services.acoustic_analyzer.analyze_acoustic_features")
def test_dual_mode_selection(mock_acoustic, mock_gpt4o, mock_gemini, mock_audio_path):
    mock_acoustic.return_value = {
        "long_silence_present": False,
        "audio_quality": "clear",
        "speaker_overlap_present": False,
        "duration_seconds": 60.0,
        "rms": 0.02,
        "flatness": 0.05
    }
    mock_gemini.return_value = {
        "emotional_tone": "upset",
        "emotional_intensity": "high",
        "background_noise_present": False,
        "background_noise_type": "",
        "background_noise_severity": "none",
        "audio_quality": "clear",
        "speaker_overlap_present": False,
        "long_silence_present": False,
        "confidence": 0.90
    }
    mock_gpt4o.return_value = {
        "emotional_tone": "frustrated",
        "emotional_intensity": "medium",
        "background_noise_present": True,
        "background_noise_type": "TV",
        "background_noise_severity": "low",
        "confidence": 0.85
    }

    # Test Mode A: Direct Gemini Flash
    res_a, cost_a, _ = process_audio_clip(mock_audio_path, mode=EvaluationMode.DIRECT_GEMINI_FLASH)
    assert res_a.emotional_tone == EmotionalTone.UPSET
    assert cost_a == pytest.approx(0.0012, 0.0001)

    # Test Mode B: Hybrid GPT-4o-mini
    res_b, cost_b, _ = process_audio_clip(mock_audio_path, mode=EvaluationMode.HYBRID_GPT4O_MINI)
    assert res_b.emotional_tone == EmotionalTone.FRUSTRATED
    assert cost_b == pytest.approx(0.0002, 0.0001)
