"""
ML prediction module for compression algorithm recommendation.

Loads the trained pipeline (StandardScaler + RandomForestClassifier)
in-process via joblib, caching it for fast repeated inference. Falls back
to an improved heuristic when no model file is available.
"""

from __future__ import annotations

import logging
from pathlib import Path
from threading import Lock

import joblib

from app.services.feature_service import TRAINING_FEATURE_COLUMNS


logger = logging.getLogger(__name__)

MODEL_PATH = Path(__file__).resolve().with_name("compression_model.pkl")

# ── Lazy-loaded model cache ──
_model_cache = None
_model_lock = Lock()


def _load_model():
    """Load the model once and cache it (thread-safe)."""
    global _model_cache

    if _model_cache is not None:
        return _model_cache

    with _model_lock:
        # Double-check after acquiring lock
        if _model_cache is not None:
            return _model_cache

        if not MODEL_PATH.exists():
            logger.warning("Model file not found at %s", MODEL_PATH)
            return None

        try:
            _model_cache = joblib.load(MODEL_PATH)
            logger.info("Loaded compression model from %s", MODEL_PATH)
            return _model_cache
        except Exception:
            logger.exception("Failed to load model")
            return None


def reload_model():
    """Force-reload the model (call after retraining)."""
    global _model_cache
    with _model_lock:
        _model_cache = None
    return _load_model()


def _heuristic_prediction(features: dict) -> tuple[str, float]:
    """Rule-based fallback covering all 5 algorithms."""
    entropy = float(features.get("entropy", 0))
    rep = float(features.get("repetition_score", 0))
    diversity = float(features.get("symbol_diversity", 0))
    avg_tok = float(features.get("avg_token_length", 0))
    ws_ratio = float(features.get("whitespace_ratio", 0))
    unique_ratio = float(features.get("unique_ratio", 0))

    # Very repetitive text → RLE
    if rep >= 0.3 or entropy <= 2.0:
        return "rle", 0.60

    # Low-to-medium entropy with skewed frequencies → entropy coders
    if entropy <= 3.5 and diversity <= 0.15:
        if unique_ratio <= 0.05:
            return "shannon_fano", 0.55
        return "huffman", 0.58

    # Structured text with whitespace → LZ78
    if ws_ratio >= 0.15 and avg_tok >= 4.0:
        return "lz78", 0.55

    # High diversity / high entropy → LZW general purpose
    if diversity >= 0.4 and entropy >= 4.0:
        return "lzw", 0.60

    # Default
    return "lzw", 0.50


def _model_prediction(features: dict) -> tuple[str, float] | None:
    """Run inference through the cached sklearn pipeline."""
    model = _load_model()
    if model is None:
        return None

    try:
        sample = [[features.get(name, 0) for name in TRAINING_FEATURE_COLUMNS]]
        prediction = model.predict(sample)[0]
        probabilities = model.predict_proba(sample)[0]
        confidence = float(max(probabilities))
        return str(prediction).lower(), round(confidence, 4)
    except Exception:
        logger.exception("Model prediction failed")
        return None


def predict_algorithm(features: dict) -> tuple[str, float]:
    """Predict best compression algorithm given extracted features."""
    prediction = _model_prediction(features)
    if prediction:
        return prediction
    return _heuristic_prediction(features)