"""FastAPI service. POST /predict, GET /health. Pasted text is never stored or logged."""
import os
import time
from collections import defaultdict, deque

import json
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from src.scamshield.common import redact
from src.scamshield.predictor import Predictor

ORIGINS = [o for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o]
LIMIT, WINDOW = int(os.getenv("RATE_LIMIT", "30")), 60

app = FastAPI(title="Scam Shield", docs_url=None, redoc_url=None)
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])
predictor = Predictor()
hits: dict = defaultdict(deque)


class Req(BaseModel):
    text: str = Field(min_length=1, max_length=1000)
    ui_lang: str = Field(default="rur", pattern="^(en|rur|ur)$")


@app.exception_handler(RequestValidationError)
async def bad_request(request, exc):  # do not echo the submitted text back
    return JSONResponse({"error": "invalid_request"}, status_code=422)


@app.middleware("http")
async def rate_limit(request: Request, call_next):
    if request.method == "POST":
        ip = request.headers.get("x-forwarded-for", request.client.host if request.client else "?").split(",")[-1].strip()  # last entry is added by the proxy; earlier ones can be faked
        q, now = hits[ip], time.time()
        while q and now - q[0] > WINDOW:
            q.popleft()
        if len(q) >= LIMIT:
            return JSONResponse({"error": "rate_limited"}, status_code=429, headers={"Retry-After": str(WINDOW)})
        q.append(now)
        if len(hits) > 10000:
            hits.clear()
    return await call_next(request)


@app.post("/predict")
def predict(req: Req):
    text = "".join(c for c in req.text if c.isprintable() or c in "\n\t").strip()
    if not text:
        return JSONResponse({"error": "invalid_request"}, status_code=422)
    return predictor.predict(text, req.ui_lang)


@app.get("/health")
def health():
    return {"status": "ok", "engine": predictor.engine, "reporting": bool(REPORT_FILE)}


# Opt-in reporting (FR-11, FR-18). Off unless REPORT_FILE is set. Only redacted text is written.
REPORT_FILE = os.getenv("REPORT_FILE")
ADMIN_TOKEN = os.getenv("ADMIN_TOKEN")


class Rep(BaseModel):
    text: str = Field(min_length=1, max_length=1000)


@app.post("/report")
def report(rep: Rep):
    if not REPORT_FILE:
        return JSONResponse({"error": "reporting_disabled"}, status_code=503)
    with open(REPORT_FILE, "a", encoding="utf-8") as f:  # no IP, no timestamp, no user id
        f.write(json.dumps({"text": redact(" ".join(rep.text.split()))}, ensure_ascii=False) + "\n")
    return {"status": "thanks"}


@app.get("/admin/export")
def export(x_admin_token: str = Header(default="")):
    import hmac
    if not (ADMIN_TOKEN and REPORT_FILE and hmac.compare_digest(x_admin_token, ADMIN_TOKEN)):
        raise HTTPException(status_code=404)
    rows = [json.loads(l)["text"] for l in Path(REPORT_FILE).read_text(encoding="utf-8").splitlines()] if Path(REPORT_FILE).exists() else []
    import csv, io
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["text"])
    w.writerows([["'" + r if r[:1] in "=+-@" else r] for r in rows])
    return JSONResponse({"csv": buf.getvalue()})
