import io
import os
import zipfile
import tempfile
import numpy as np
import soundfile as sf
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
AUTH_HEADERS = {"Authorization": "Bearer test_auth_token"}

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_unauthenticated_request_rejected():
    response = client.post("/api/evaluations/batch")
    assert response.status_code == 401

def test_batch_upload_with_mode():
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w") as zf:
        zf.writestr("labels.csv", "name,result_json\ncall_001.wav,\"\"\n")
        zf.writestr("call_001.wav", b"dummy_audio_bytes")
    zip_buffer.seek(0)

    response = client.post(
        "/api/evaluations/batch?mode=hybrid_gpt4o_mini",
        files={"file": ("test_batch.zip", zip_buffer, "application/zip")},
        headers=AUTH_HEADERS
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["mode"] == "hybrid_gpt4o_mini"

def test_get_batch_status_not_found():
    response = client.get("/api/evaluations/batch/non-existent-batch-id-9999", headers=AUTH_HEADERS)
    assert response.status_code == 404
    assert response.json()["detail"] == "Batch not found"

def test_upload_batch_non_zip():
    response = client.post(
        "/api/evaluations/batch",
        files={"file": ("test_file.txt", b"hello world", "text/plain")},
        headers=AUTH_HEADERS
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "File must be a ZIP archive"

def test_full_batch_job_execution_and_cleanup(tmp_path):
    wav_path = os.path.join(tmp_path, "sample.wav")
    sr = 16000
    audio = 0.5 * np.sin(2 * np.pi * 440 * np.linspace(0, 1, sr, dtype=np.float32))
    sf.write(wav_path, audio, sr)

    with open(wav_path, "rb") as f:
        audio_bytes = f.read()

    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w") as zf:
        zf.writestr("sample.wav", audio_bytes)
    zip_buffer.seek(0)

    response = client.post(
        "/api/evaluations/batch?mode=direct_gemini_flash",
        files={"file": ("valid_batch.zip", zip_buffer, "application/zip")},
        headers=AUTH_HEADERS
    )
    assert response.status_code == 200
    batch_info = response.json()
    batch_id = batch_info["batch_id"]
    assert batch_info["status"] == "queued"
    assert batch_info["total_files"] == 1

    status_resp = client.get(f"/api/evaluations/batch/{batch_id}", headers=AUTH_HEADERS)
    assert status_resp.status_code == 200
    status_data = status_resp.json()
    assert status_data["status"] == "completed"
    assert len(status_data["results"]) == 1
    assert status_data["results"][0]["status"] == "success"

    expected_temp_dir = os.path.join(tempfile.gettempdir(), "batches", batch_id)
    assert not os.path.exists(expected_temp_dir)
