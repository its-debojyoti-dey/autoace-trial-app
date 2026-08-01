import librosa
import numpy as np
from app.models.schema import AudioQuality

def analyze_acoustic_features(audio_path: str) -> dict:
    y, sr = librosa.load(audio_path, sr=16000)
    duration_seconds = float(len(y) / sr)

    if np.max(np.abs(y)) < 1e-4:
        non_silent_intervals = []
    else:
        non_silent_intervals = librosa.effects.split(y, top_db=30)

    max_silence_duration = 0.0
    
    if len(non_silent_intervals) > 0:
        first_start = non_silent_intervals[0][0] / sr
        max_silence_duration = max(max_silence_duration, float(first_start))
        
        for i in range(len(non_silent_intervals) - 1):
            silence_start = non_silent_intervals[i][1] / sr
            silence_end = non_silent_intervals[i+1][0] / sr
            max_silence_duration = max(max_silence_duration, float(silence_end - silence_start))
            
        last_end = non_silent_intervals[-1][1] / sr
        max_silence_duration = max(max_silence_duration, float(duration_seconds - last_end))
    else:
        max_silence_duration = float(duration_seconds)

    long_silence_present = bool(max_silence_duration >= 3.0)

    non_silent_samples = y[np.abs(y) > 1e-4]
    if len(non_silent_samples) > 0:
        rms = float(np.mean(librosa.feature.rms(y=non_silent_samples)))
        flatness = float(np.mean(librosa.feature.spectral_flatness(y=non_silent_samples)))
    else:
        rms = float(np.mean(librosa.feature.rms(y=y)))
        flatness = float(np.mean(librosa.feature.spectral_flatness(y=y)))
    
    if rms < 0.005 or flatness > 0.4:
        audio_quality = AudioQuality.SEVERELY_IMPAIRED
    elif rms < 0.015 or flatness > 0.2:
        audio_quality = AudioQuality.SLIGHTLY_IMPAIRED
    else:
        audio_quality = AudioQuality.CLEAR

    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    onset_peaks = librosa.util.peak_pick(onset_env, pre_max=3, post_max=3, pre_avg=3, post_avg=5, delta=0.5, wait=5)
    overlap_density = float(len(onset_peaks) / max(duration_seconds, 1.0))
    speaker_overlap_present = bool(overlap_density > 4.5)

    return {
        "long_silence_present": long_silence_present,
        "audio_quality": audio_quality,
        "speaker_overlap_present": speaker_overlap_present,
        "duration_seconds": duration_seconds,
        "rms": rms,
        "flatness": flatness
    }
