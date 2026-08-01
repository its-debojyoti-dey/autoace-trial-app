import os
import io
import zipfile
import uuid
import tempfile
import shutil
from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.models.schema import EvaluationMode
from app.services.hybrid_pipeline import process_audio_clip
from app.database import get_database
from app.auth import verify_token

app = FastAPI(title="AutoAce Audio Evaluation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


async def run_batch_job(batch_id: str, extract_dir: str, audio_files: list[str], mode: EvaluationMode):
    db = get_database()
    try:
        results = []
        total_cost = 0.0
        
        for filename in audio_files:
            file_path = os.path.join(extract_dir, filename)
            try:
                eval_output, cost, duration = process_audio_clip(file_path, mode=mode)
                results.append({
                    "name": filename,
                    "result": eval_output.model_dump(),
                    "status": "success",
                    "error": None
                })
                total_cost += cost
            except Exception as e:
                results.append({
                    "name": filename,
                    "result": None,
                    "status": "failed",
                    "error": str(e)
                })

        await db["batches"].update_one(
            {"batch_id": batch_id},
            {"$set": {
                "status": "completed",
                "results": results,
                "total_cost": total_cost
            }}
        )
    except Exception as exc:
        await db["batches"].update_one(
            {"batch_id": batch_id},
            {"$set": {"status": "failed", "error": str(exc)}}
        )
    finally:
        shutil.rmtree(extract_dir, ignore_errors=True)


@app.post("/api/evaluations/batch")
async def upload_batch(
    background_tasks: BackgroundTasks,
    mode: EvaluationMode = EvaluationMode.DIRECT_GEMINI_FLASH,
    file: UploadFile = File(...),
    user: dict = Depends(verify_token)
):
    if not file.filename or not file.filename.endswith(".zip"):
        raise HTTPException(status_code=400, detail="File must be a ZIP archive")

    batch_id = str(uuid.uuid4())
    contents = await file.read()
    
    extract_dir = os.path.join(tempfile.gettempdir(), "batches", batch_id)
    os.makedirs(extract_dir, exist_ok=True)
    
    with zipfile.ZipFile(io.BytesIO(contents)) as zf:
        zf.extractall(extract_dir)

    extracted_files = os.listdir(extract_dir)
    audio_files = [f for f in extracted_files if f.endswith((".wav", ".mp3", ".ogg"))]

    batch_record = {
        "batch_id": batch_id,
        "mode": mode.value if hasattr(mode, "value") else mode,
        "status": "queued",
        "results": [],
        "total_files": len(audio_files),
        "total_cost": 0.0
    }

    db = get_database()
    await db["batches"].insert_one(batch_record)

    background_tasks.add_task(run_batch_job, batch_id, extract_dir, audio_files, mode)

    return {"batch_id": batch_id, "mode": mode, "status": "queued", "total_files": len(audio_files)}


@app.get("/api/evaluations/batch/{batch_id}")
async def get_batch_status(
    batch_id: str,
    user: dict = Depends(verify_token)
):
    db = get_database()
    batch_record = await db["batches"].find_one({"batch_id": batch_id})
    if not batch_record:
        raise HTTPException(status_code=404, detail="Batch not found")
    record = dict(batch_record)
    record.pop("_id", None)
    return record
