"""
GET /demo/{name}

Returns the pre-built AnalysisResult fixture for one of the three demo
scenarios: port_scan | brute_force | data_exfiltration.

The JSON files live in backend/echoes/ and match the shapes in
app/contract.ts exactly.
"""

import json
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

router = APIRouter(tags=["demo"])

# Resolve the echoes directory relative to this file so the router works
# regardless of the working directory uvicorn is started from.
ECHOES_DIR = Path(__file__).parent.parent / "echoes"

VALID_SCENARIOS = {"port_scan", "brute_force", "data_exfiltration"}


@router.get("/demo/{name}")
def get_demo(name: str):
    """
    Return a canned AnalysisResult for the named scenario.

    - **name**: one of `port_scan`, `brute_force`, `data_exfiltration`
    """
    if name not in VALID_SCENARIOS:
        raise HTTPException(
            status_code=404,
            detail=f"Unknown scenario '{name}'. Valid options: {sorted(VALID_SCENARIOS)}",
        )

    fixture_path = ECHOES_DIR / f"{name}.json"
    if not fixture_path.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Fixture file for '{name}' is missing on the server.",
        )

    with fixture_path.open("r", encoding="utf-8") as fh:
        data = json.load(fh)

    return JSONResponse(content=data)
