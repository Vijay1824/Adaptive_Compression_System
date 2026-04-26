"""Training API routes for model retraining and metrics retrieval."""

from fastapi import APIRouter

from app.ml.predictor import reload_model
from app.ml.trainer import train_model
from app.ml.training_metrics import get_training_metrics

router = APIRouter()


@router.get("/training/metrics")
def training_metrics():
    """Return current model training metrics and analytics."""
    return get_training_metrics()


@router.post("/training/retrain")
def retrain_model():
    """Retrain the model and reload it into memory."""
    metrics = train_model()
    reload_model()
    return metrics