import io
import zipfile
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_batch_upload_with_mode():
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w") as zf:
        zf.writestr("labels.csv", "name,result_json\ncall_001.wav,\"\"\n")
        zf.writestr("call_001.wav", b"dummy_audio_bytes")
    zip_buffer.seek(0)

    response = client.post(
        "/api/evaluations/batch?mode=hybrid_gpt4o_mini",
        files={"file": ("test_batch.zip", zip_buffer, "application/zip")}
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["mode"] == "hybrid_gpt4o_mini"
