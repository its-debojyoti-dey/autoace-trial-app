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


import logging

logger = logging.getLogger("autoace")
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")

async def run_batch_job(batch_id: str, extract_dir: str, audio_files: list[str], mode: EvaluationMode):
    logger.info(f"[BATCH START] Batch ID: {batch_id} | Mode: {mode} | Files Count: {len(audio_files)}")
    db = get_database()
    try:
        results = []
        total_cost = 0.0
        
        for idx, filename in enumerate(audio_files, 1):
            file_path = os.path.join(extract_dir, filename)
            logger.info(f"[PROCESSING FILE {idx}/{len(audio_files)}] Input Path: '{filename}' | Mode: {mode}")
            try:
                eval_output, cost, duration = process_audio_clip(file_path, mode=mode)
                output_dict = eval_output.model_dump()
                logger.info(
                    f"[SUCCESS FILE {idx}/{len(audio_files)}] '{filename}' -> "
                    f"Tone: {output_dict.get('emotional_tone')}, Quality: {output_dict.get('audio_quality')}, "
                    f"Cost: ${cost:.5f}, Duration: {duration:.2f}s"
                )
                results.append({
                    "name": filename,
                    "result": output_dict,
                    "status": "success",
                    "error": None
                })
                total_cost += cost
            except Exception as e:
                logger.error(f"[ERROR FILE {idx}/{len(audio_files)}] '{filename}' -> Exception: {e}", exc_info=True)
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
        logger.info(f"[BATCH COMPLETED] Batch ID: {batch_id} | Total Cost: ${total_cost:.5f} | Processed: {len(results)}")
    except Exception as exc:
        logger.error(f"[BATCH FAILED] Batch ID: {batch_id} | Error: {exc}", exc_info=True)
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

    from pathlib import Path
    extract_path = Path(extract_dir)
    audio_extensions = ('.wav', '.mp3', '.ogg', '.flac', '.m4a')
    audio_files = []
    for p in extract_path.rglob('*'):
        if p.is_file() and p.suffix.lower() in audio_extensions and not p.name.startswith('._'):
            rel_path = str(p.relative_to(extract_path))
            audio_files.append(rel_path)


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

    logger.info(f"[POST /api/evaluations/batch] Created Batch ID: {batch_id} | Mode: {mode} | Audio Files Found: {len(audio_files)}")

    return {"batch_id": batch_id, "mode": mode, "status": "queued", "total_files": len(audio_files)}


@app.get("/api/evaluations/batch/{batch_id}")
async def get_batch_status(
    batch_id: str,
    user: dict = Depends(verify_token)
):
    db = get_database()
    try:
        batch_record = await db["batches"].find_one({"batch_id": batch_id})
    except Exception as err:
        logger.warning(f"Database query failed ({err}). Falling back to in-memory store.")
        from app.database import InMemoryDatabase
        global_inmemory = InMemoryDatabase()
        batch_record = await global_inmemory["batches"].find_one({"batch_id": batch_id})

    if not batch_record:
        logger.warning(f"[GET /api/evaluations/batch/{batch_id}] Batch Not Found (404)")
        raise HTTPException(status_code=404, detail="Batch not found")
    
    record = dict(batch_record)
    record.pop("_id", None)
    logger.info(f"[GET /api/evaluations/batch/{batch_id}] Status: {record.get('status')} | Processed Results: {len(record.get('results', []))}/{record.get('total_files', 0)}")
    return record


