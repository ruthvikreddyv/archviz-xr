"""
ArchViz-XR FastAPI backend.

Run from the project root:
    uvicorn backend.server:app --reload --port 8000
"""
import os
import json
import logging
import math
import sys
import tempfile
from pathlib import Path

import fitz
from PIL import Image
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

# ==============================
# OPTIONAL IMPORTS
# ==============================

try:
    from pipeline.voice import answer_question
except Exception:
    answer_question = None

try:
    from pipeline.graph_cleaner import clean_graph
except Exception:

    def clean_graph(contract: dict) -> dict:
        replacements = {
            "multi-head_add": "Multi-Head Attention",
            "norm": "Normalization",
            "self-attention": "Self Attention",
        }

        for node in contract.get("nodes", []):
            label = node.get("label", "")
            replacement = replacements.get(label.lower())
            if replacement:
                node["label"] = replacement

        return contract


try:
    from backend.service.tutor_engine import generate_tutor_response
except Exception:

    def generate_tutor_response(question: str, level: str, **kwargs) -> dict:
        return {
            "answer": f"Adaptive tutor response for: {question}",
            "difficulty": level,
            "next_topic": "Self Attention",
        }


# ==============================
# FASTAPI APP
# ==============================

app = FastAPI(title="ArchViz-XR API", version="2.0")

# ==============================
# PATHS / CONFIG
# ==============================

CONTRACT_PATH = PROJECT_ROOT / "output" / "contract.json"
AR_VIEWER_DIR = PROJECT_ROOT / "archviz-ro"
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
}
ALLOWED_EXTENSIONS = {".jpeg", ".jpg", ".png", ".pdf"}
MAX_UPLOAD_BYTES = 4 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000
MAX_PDF_PAGES = 30
LOGGER = logging.getLogger(__name__)


@app.middleware("http")
async def protect_api_responses(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    if request.method == "POST" or request.url.path.removeprefix("/api") in {"/contract", "/graph-summary"}:
        response.headers["Cache-Control"] = "private, no-store"
    return response

# ==============================
# CORS
# ==============================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1):517\d$",
    allow_methods=["*"],
    allow_headers=["*"],
)





# ==============================
# MOUNT FRONTEND
# ==============================

if AR_VIEWER_DIR.is_dir():
    app.mount(
        "/ar",
        StaticFiles(directory=str(AR_VIEWER_DIR), html=True),
        name="ar-viewer",
    )

# ==============================
# HELPER FUNCTIONS
# ==============================


def shared_local_contract_enabled() -> bool:
    return not os.getenv("VERCEL") and os.getenv("ARCHVIZ_SHARED_LOCAL_CONTRACT") == "1"


def save_latest_contract(contract: dict) -> None:
    if not shared_local_contract_enabled():
        return
    CONTRACT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(CONTRACT_PATH, "w", encoding="utf-8") as f:
        json.dump(contract, f, indent=2, ensure_ascii=False)


def read_latest_contract() -> dict[str, Any]:
    if not shared_local_contract_enabled():
        return json.loads((AR_VIEWER_DIR / "contract.json").read_text(encoding="utf-8"))
    if not CONTRACT_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="No contract found yet. Run /demo or POST /analyze first.",
        )

    with open(CONTRACT_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def validate_upload(file: UploadFile) -> str:
    filename = file.filename or ""
    suffix = Path(filename).suffix.lower()

    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}",
        )

    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file extension: {suffix or 'missing'}",
        )

    return suffix


def validate_document(path: str, suffix: str) -> None:
    try:
        if suffix == ".pdf":
            with fitz.open(path) as document:
                if not document.is_pdf or document.needs_pass or not 0 < len(document) <= MAX_PDF_PAGES:
                    raise ValueError
                first_page = document[0].rect
                if math.ceil(first_page.width * 200 / 72) * math.ceil(first_page.height * 200 / 72) > MAX_IMAGE_PIXELS:
                    raise ValueError
        else:
            with Image.open(path) as image:
                expected_format = "PNG" if suffix == ".png" else "JPEG"
                if image.format != expected_format or image.width * image.height > MAX_IMAGE_PIXELS:
                    raise ValueError
                image.verify()
    except (OSError, RuntimeError, ValueError, Image.DecompressionBombError) as error:
        raise HTTPException(422, "Unsupported, malformed, or oversized diagram") from error


def load_demo_cache() -> dict[str, Any]:
    if os.getenv("VERCEL"):
        return json.loads((AR_VIEWER_DIR / "contract.json").read_text(encoding="utf-8"))
    try:
        from precache_demo import load_cache
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not load demo cache helper: {exc}",
        ) from exc

    try:
        return load_cache()
    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail="Demo cache not found. Run: python precache_demo.py transformer.jpeg",
        ) from exc


def analyze_file(file_path: str) -> dict[str, Any]:
    if os.getenv("VERCEL") and not os.getenv("GROQ_API_KEY"):
        from pipeline.ocr import pdf_has_text_layer
        if not (file_path.endswith(".pdf") and pdf_has_text_layer(file_path)):
            from io import BytesIO
            from PIL import Image
            from tesserocr import PyTessBaseAPI, PSM
            from pipeline.ocr import rasterize_pdf_page
            from main import graph_from_text
            source = BytesIO(rasterize_pdf_page(file_path)) if file_path.endswith(".pdf") else file_path
            with Image.open(source) as image, PyTessBaseAPI(path=str(PROJECT_ROOT / "backend" / "tessdata"), lang="eng", psm=PSM.SPARSE_TEXT) as reader:
                reader.SetImage(image.convert("RGB"))
                text = reader.GetUTF8Text().strip()
            if not text:
                raise ValueError("No readable labels found. Try a higher-resolution diagram.")
            return graph_from_text(text, [])
    try:
        from main import run_pipeline
    except Exception as exc:
        LOGGER.error("Analysis pipeline import failed (%s)", type(exc).__name__)
        raise HTTPException(500, "Analysis pipeline unavailable") from exc

    return run_pipeline(file_path)


# ==============================
# ROOT / HEALTH
# ==============================


@app.get("/")
def root() -> dict:
    return {
        "name": "ArchViz-XR API",
        "version": "2.0",
        "status": "running",
        "docs": "http://localhost:8000/docs",
        "endpoints": [
            "/demo",
            "/analyze",
            "/contract",
            "/voice-query",
            "/health",
            "/graph-summary",
            "/ar",
        ],
    }


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "version": "2.0",
    }


# ==============================
# CONTRACT ENDPOINTS
# ==============================


@app.get("/demo")
def get_demo() -> dict:
    contract = load_demo_cache()
    contract = clean_graph(contract)
    save_latest_contract(contract)

    return {
        "status": "success",
        "source": "demo_cache",
        "contract": contract,
    }


@app.get("/contract")
def get_contract() -> dict[str, Any]:
    return read_latest_contract()


@app.get("/graph-summary")
def graph_summary() -> dict:
    contract = read_latest_contract()
    return {
        "nodes": len(contract.get("nodes", [])),
        "edges": len(contract.get("edges", [])),
        "quiz_questions": len(contract.get("quiz", [])),
        "has_explanation": bool(contract.get("explanation")),
    }


# ==============================
# ANALYZE ENDPOINT
# ==============================


@app.post("/analyze")
def analyze(file: UploadFile = File(...)) -> dict:
    suffix = validate_upload(file)
    if file.size is not None and file.size > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Diagram must be at most 4 MB")
    payload = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(payload) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Diagram must be at most 4 MB")
    if not payload:
        raise HTTPException(422, "Diagram file is empty")

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp_path = tmp.name
            tmp.write(payload)
        validate_document(tmp_path, suffix)
        contract = clean_graph(analyze_file(tmp_path))
        save_latest_contract(contract)
        return {"status": "success", "filename": file.filename, "contract": contract}
    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(422, "A readable diagram could not be extracted") from exc
    except Exception as exc:
        LOGGER.error("Diagram analysis failed (%s)", type(exc).__name__)
        raise HTTPException(500, "Diagram analysis failed") from exc
    finally:
        if tmp_path:
            Path(tmp_path).unlink(missing_ok=True)


# ==============================
# VOICE QUERY
# ==============================


class VoiceQuery(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    active_node_id: str = Field(min_length=1, max_length=160)
    contract: dict


@app.post("/voice-query")
def voice_query(body: VoiceQuery) -> dict:
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    try:
        level = "beginner"
        tutor_response = generate_tutor_response(
            question=body.question,
            level=level,
            node_label=next((n.get("label") for n in body.contract.get("nodes", []) if n.get("id") == body.active_node_id), body.active_node_id),
            contract=body.contract,
        )

        ai_response = None
        if answer_question:
            try:
                ai_response = answer_question(
                    question=body.question,
                    active_node_id=body.active_node_id,
                    contract=body.contract,
                )
            except Exception:
                ai_response = None

        answer = None
        highlight_node = body.active_node_id

        if isinstance(ai_response, dict):
            answer = ai_response.get("answer")
            highlight_node = ai_response.get("highlight_node") or highlight_node

        if not answer:
            answer = tutor_response.get("answer", "I could not generate an answer.")

        return {
            "status": "success",
            "question": body.question,
            "active_node": body.active_node_id,
            "answer": answer,
            "highlight_node": highlight_node,
            "adaptive_response": tutor_response,
            "ai_response": ai_response,
        }
    except Exception as exc:
        LOGGER.error("Voice query failed (%s)", type(exc).__name__)
        raise HTTPException(500, "Could not answer the question") from exc
