from app.models.schema import EvaluationOutput, EvaluationMode
from app.services import acoustic_analyzer, gemini_classifier, gpt4o_mini_classifier

def process_audio_clip(audio_path: str, mode: EvaluationMode = EvaluationMode.DIRECT_GEMINI_FLASH) -> tuple[EvaluationOutput, float, float]:
    acoustic = acoustic_analyzer.analyze_acoustic_features(audio_path)
    duration_minutes = acoustic["duration_seconds"] / 60.0

    if mode == EvaluationMode.DIRECT_GEMINI_FLASH:
        raw_output = gemini_classifier.classify_direct_audio(audio_path)
        estimated_cost = duration_minutes * 0.0012
        evaluation = EvaluationOutput(**raw_output)
    else:
        llm_output = gpt4o_mini_classifier.classify_hybrid_text(acoustic)
        combined_data = {
            "emotional_tone": llm_output["emotional_tone"],
            "emotional_intensity": llm_output["emotional_intensity"],
            "background_noise_present": llm_output["background_noise_present"],
            "background_noise_type": llm_output["background_noise_type"],
            "background_noise_severity": llm_output["background_noise_severity"],
            "audio_quality": acoustic["audio_quality"],
            "speaker_overlap_present": acoustic["speaker_overlap_present"],
            "long_silence_present": acoustic["long_silence_present"],
            "confidence": llm_output.get("confidence", 0.85)
        }
        estimated_cost = duration_minutes * 0.0002
        evaluation = EvaluationOutput(**combined_data)

    return evaluation, estimated_cost, acoustic["duration_seconds"]
