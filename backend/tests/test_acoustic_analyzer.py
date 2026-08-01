import os
import numpy as np
import soundfile as sf
import pytest
from app.services.acoustic_analyzer import analyze_acoustic_features
from app.models.schema import AudioQuality

@pytest.fixture
def temp_audio_file(tmp_path):
    filepath = os.path.join(tmp_path, "test_silence.wav")
    sr = 16000
    audio = np.zeros(sr * 5, dtype=np.float32)
    # 0s to 1s: sine wave
    audio[:sr] = 0.5 * np.sin(2 * np.pi * 440 * np.linspace(0, 1, sr))
    # 4.5s to 5.0s: sine wave -> silence between 1s and 4.5s is 3.5 seconds (long silence >= 3.0s)
    audio[int(sr * 4.5):] = 0.5 * np.sin(2 * np.pi * 440 * np.linspace(0, 0.5, int(sr * 0.5)))
    sf.write(filepath, audio, sr)
    return filepath

def test_long_silence_detection(temp_audio_file):
    result = analyze_acoustic_features(temp_audio_file)
    assert result["long_silence_present"] is True
    assert result["audio_quality"] == AudioQuality.CLEAR
    assert result["duration_seconds"] == pytest.approx(5.0, 0.1)
    assert isinstance(result["long_silence_present"], bool)
    assert isinstance(result["speaker_overlap_present"], bool)

def test_short_silence_detection(tmp_path):
    filepath = os.path.join(tmp_path, "test_short_silence.wav")
    sr = 16000
    audio = np.zeros(sr * 3, dtype=np.float32)
    # Continuous tone with short gap
    audio[:int(sr * 1.0)] = 0.5 * np.sin(2 * np.pi * 440 * np.linspace(0, 1, int(sr * 1.0)))
    audio[int(sr * 1.5):] = 0.5 * np.sin(2 * np.pi * 440 * np.linspace(0, 1.5, int(sr * 1.5)))
    sf.write(filepath, audio, sr)

    result = analyze_acoustic_features(filepath)
    assert result["long_silence_present"] is False
    assert result["duration_seconds"] == pytest.approx(3.0, 0.1)

def test_severely_impaired_audio_quality(tmp_path):
    filepath = os.path.join(tmp_path, "test_quiet.wav")
    sr = 16000
    # Very quiet audio (RMS < 0.005)
    audio = 0.001 * np.sin(2 * np.pi * 440 * np.linspace(0, 2, sr * 2, dtype=np.float32))
    sf.write(filepath, audio, sr)

    result = analyze_acoustic_features(filepath)
    assert result["audio_quality"] == AudioQuality.SEVERELY_IMPAIRED

def test_noisy_audio_quality(tmp_path):
    filepath = os.path.join(tmp_path, "test_noisy.wav")
    sr = 16000
    # White noise (spectral flatness > 0.4)
    rng = np.random.default_rng(42)
    audio = 0.1 * rng.standard_normal(sr * 2, dtype=np.float32)
    sf.write(filepath, audio, sr)

    result = analyze_acoustic_features(filepath)
    assert result["audio_quality"] in (AudioQuality.SEVERELY_IMPAIRED, AudioQuality.SLIGHTLY_IMPAIRED)

def test_entirely_silent_file(tmp_path):
    filepath = os.path.join(tmp_path, "test_all_silent.wav")
    sr = 16000
    audio = np.zeros(sr * 4, dtype=np.float32)
    sf.write(filepath, audio, sr)

    result = analyze_acoustic_features(filepath)
    assert result["long_silence_present"] is True
    assert result["audio_quality"] == AudioQuality.SEVERELY_IMPAIRED
    assert result["duration_seconds"] == pytest.approx(4.0, 0.1)
