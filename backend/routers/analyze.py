"""
routers/analyze.py

POST /analyze
  - Accepts a multipart file upload (field name: "file")
  - Validates extension (.csv or .json) and size (max 10 MB)
  - Parses the log rows
  - Runs all detection rules
  - Builds graph, timeline, activity, summary
  - Returns a full AnalysisResult JSON object

Error responses follow FastAPI's default 422 shape so the frontend
ApiError handling works without changes.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from pipeline.parser import FileSizeError, parse_logs
from pipeline.rules import run_all_rules
from pipeline.builder import build_graph, build_timeline, build_activity, build_summary

router = APIRouter(tags=["analyze"])

ALLOWED_EXTENSIONS = {".csv", ".json"}
MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


@router.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    """
    Upload a network log file (.csv or .json) and receive a full
    AnalysisResult with findings, graph, timeline and activity data.
    """
    # ---- 1. Extension check ------------------------------------------------
    filename = file.filename or ""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=422,
            detail=(
                f"Unsupported file type '{ext or '(none)'}'. "
                f"Upload a .csv or .json file."
            ),
        )

    # ---- 2. Read & size check ----------------------------------------------
    content = await file.read()
    if len(content) > MAX_SIZE_BYTES:
        raise HTTPException(
            status_code=422,
            detail=f"File is too large ({len(content) // 1024} KB). Maximum is 10 MB.",
        )
    if len(content) == 0:
        raise HTTPException(status_code=422, detail="Uploaded file is empty.")

    # ---- 3. Parse rows ------------------------------------------------------
    try:
        rows = parse_logs(filename, content)
    except FileSizeError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    # ---- 4. Run detection rules --------------------------------------------
    findings = run_all_rules(rows)

    # ---- 5. Build result components ----------------------------------------
    graph    = build_graph(rows, findings)
    timeline = build_timeline(findings)
    activity = build_activity(rows, findings)
    summary  = build_summary(rows, findings)

    # ---- 6. Assemble AnalysisResult ----------------------------------------
    result = {
        "scenario":    "upload",
        "fileName":    filename,
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "summary":     summary,
        "findings":    findings,
        "graph":       graph,
        "timeline":    timeline,
        "activity":    activity,
    }

    return JSONResponse(content=result)
