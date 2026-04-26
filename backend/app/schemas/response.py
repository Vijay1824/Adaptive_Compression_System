"""Pydantic response schemas."""

from pydantic import BaseModel
from typing import Dict


class FileUploadResponse(BaseModel):
    filename: str
    file_type: str
    size_bytes: int
    content_preview: str

    # Core features
    entropy: float
    repetition_score: float
    symbol_diversity: float
    avg_token_length: float

    # Extended features
    text_length: int = 0
    unique_char_count: int = 0
    unique_ratio: float = 0.0
    whitespace_ratio: float = 0.0
    digit_ratio: float = 0.0
    alpha_ratio: float = 0.0
    punctuation_ratio: float = 0.0
    line_count: int = 0

    # ML results
    recommended_algorithm: str
    benchmark_winner: str
    prediction_matches_benchmark: bool
    compression_metrics: Dict
    confidence: float

    # Meta
    processing_remark: str = ""
    processing_time_ms: float = 0.0