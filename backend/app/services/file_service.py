"""
File processing service.

Handles uploaded files: decodes content, extracts features, runs ML prediction,
and benchmarks all compression algorithms to return a comprehensive analysis.
"""

import time

from fastapi import UploadFile

from app.ml.predictor import predict_algorithm
from app.services.compression_service import benchmark_compression
from app.services.feature_service import extract_features


ALLOWED_TYPES = ["text/plain", "text/csv"]
MAX_ANALYSIS_CHARS = 300_000


async def process_uploaded_file(file: UploadFile):
    """Process an uploaded file and return full analysis results."""
    if file.content_type not in ALLOWED_TYPES:
        raise ValueError(f"Unsupported file type: {file.content_type}")

    content = await file.read()

    if not content:
        raise ValueError("Empty file uploaded")

    try:
        decoded = content.decode("utf-8")
    except UnicodeDecodeError:
        decoded = content.decode("utf-8", errors="ignore")

    analysis_text = decoded
    processing_remark = ""
    if len(decoded) > MAX_ANALYSIS_CHARS:
        analysis_text = decoded[:MAX_ANALYSIS_CHARS]
        processing_remark = (
            f"Large file detected. Analysis was run on the first {MAX_ANALYSIS_CHARS:,} characters "
            "to keep processing responsive."
        )

    start = time.perf_counter()

    features = extract_features(analysis_text)
    recommended_algorithm, confidence = predict_algorithm(features)
    compression_metrics, benchmark_winner = benchmark_compression(analysis_text)

    processing_time_ms = round((time.perf_counter() - start) * 1000, 1)
    prediction_matches = recommended_algorithm.lower() == benchmark_winner.lower()

    return {
        "filename": file.filename,
        "file_type": file.content_type,
        "size_bytes": len(content),
        "content_preview": decoded[:200],
        **features,
        "recommended_algorithm": recommended_algorithm,
        "benchmark_winner": benchmark_winner,
        "prediction_matches_benchmark": prediction_matches,
        "compression_metrics": compression_metrics,
        "confidence": confidence,
        "processing_remark": processing_remark,
        "processing_time_ms": processing_time_ms,
    }