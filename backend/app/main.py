"""
FastAPI application entry point.

Configures CORS, registers API routers, and provides
a health endpoint with system information.
"""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import compression, training, upload

# ── Logging ──
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)

app = FastAPI(
    title="Adaptive Compression System",
    description="AI-assisted compression benchmark and recommendation engine",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(compression.router)
app.include_router(training.router)


@app.get("/")
def root():
    return {
        "service": "Adaptive Compression API",
        "version": "1.0.0",
        "status": "running",
    }
