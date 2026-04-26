"""
Training metrics reader with rich analytics computation.

Reads the persisted training_metrics.json and computes additional
analytics including per-class precision/recall/F1, macro & weighted
averages, cross-validation summaries, and dataset balance ratios.
"""

import json
from pathlib import Path


METRICS_PATH = Path(__file__).resolve().with_name("training_metrics.json")


def _safe_divide(numerator: float, denominator: float) -> float:
    return round(numerator / denominator, 4) if denominator else 0.0


def _build_analytics(metrics: dict) -> dict:
    feature_importance = metrics.get("feature_importance") or {}
    label_distribution = metrics.get("label_distribution") or {}
    confusion = metrics.get("confusion_matrix") or {}
    labels = confusion.get("labels") or []
    matrix = confusion.get("matrix") or []
    cross_val = metrics.get("cross_validation") or {}

    # Top feature by importance
    top_feature = max(feature_importance, key=feature_importance.get) if feature_importance else None

    # Dataset balance
    total_samples = sum(int(c) for c in label_distribution.values())
    majority_label = max(label_distribution, key=label_distribution.get) if label_distribution else None
    minority_label = min(label_distribution, key=label_distribution.get) if label_distribution else None
    imbalance_ratio = 0.0
    if label_distribution and minority_label:
        imbalance_ratio = _safe_divide(
            float(label_distribution[majority_label]),
            float(label_distribution[minority_label]),
        )

    # Per-class metrics from confusion matrix
    diagonal = 0
    total = 0
    row_metrics = []

    for index, row in enumerate(matrix):
        row_total = sum(row)
        total += row_total
        if index < len(row):
            diagonal += row[index]

        if row_total:
            tp = row[index] if index < len(row) else 0
            fn = row_total - tp
            col_total = sum(
                matrix[r][index]
                for r in range(len(matrix))
                if index < len(matrix[r])
            )
            fp = col_total - tp

            precision = _safe_divide(tp, tp + fp)
            recall = _safe_divide(tp, tp + fn)
            f1 = _safe_divide(2 * precision * recall, precision + recall)
            row_metrics.append({
                "label": labels[index] if index < len(labels) else f"class_{index}",
                "precision": precision,
                "recall": recall,
                "f1": f1,
                "support": row_total,
            })

    # Macro averages
    n = len(row_metrics) or 1
    macro_precision = round(sum(m["precision"] for m in row_metrics) / n, 4)
    macro_recall = round(sum(m["recall"] for m in row_metrics) / n, 4)
    macro_f1 = round(sum(m["f1"] for m in row_metrics) / n, 4)

    # Weighted averages
    total_support = sum(m["support"] for m in row_metrics) or 1
    weighted_precision = round(sum(m["precision"] * m["support"] for m in row_metrics) / total_support, 4)
    weighted_recall = round(sum(m["recall"] * m["support"] for m in row_metrics) / total_support, 4)
    weighted_f1 = round(sum(m["f1"] * m["support"] for m in row_metrics) / total_support, 4)

    return {
        "top_feature": top_feature,
        "feature_count": len(feature_importance),
        "feature_importance_total": round(sum(float(v) for v in feature_importance.values()), 4),
        "train_validation_gap": round(
            float(metrics.get("train_accuracy", 0)) - float(metrics.get("validation_accuracy", 0)), 4
        ),
        "dataset_size": total_samples,
        "majority_label": majority_label,
        "minority_label": minority_label,
        "imbalance_ratio": imbalance_ratio,
        "confusion_accuracy": _safe_divide(diagonal, total),
        "macro_precision": macro_precision,
        "macro_recall": macro_recall,
        "macro_f1": macro_f1,
        "weighted_precision": weighted_precision,
        "weighted_recall": weighted_recall,
        "weighted_f1": weighted_f1,
        "per_class_metrics": row_metrics,
        "cross_validation_mean": cross_val.get("mean", 0),
        "cross_validation_std": cross_val.get("std", 0),
        "cross_validation_folds": cross_val.get("folds", 0),
    }


_EMPTY_METRICS = {
    "model": "RandomForest",
    "train_accuracy": 0,
    "validation_accuracy": 0,
    "samples": 0,
    "feature_importance": {},
    "label_distribution": {},
    "confusion_matrix": {"labels": [], "matrix": []},
    "cross_validation": {"folds": 0, "scores": [], "mean": 0, "std": 0},
    "best_params": {},
    "analytics": {
        "top_feature": None,
        "feature_count": 0,
        "feature_importance_total": 0,
        "train_validation_gap": 0,
        "dataset_size": 0,
        "majority_label": None,
        "minority_label": None,
        "imbalance_ratio": 0,
        "confusion_accuracy": 0,
        "macro_precision": 0,
        "macro_recall": 0,
        "macro_f1": 0,
        "weighted_precision": 0,
        "weighted_recall": 0,
        "weighted_f1": 0,
        "per_class_metrics": [],
        "cross_validation_mean": 0,
        "cross_validation_std": 0,
        "cross_validation_folds": 0,
    },
}


def get_training_metrics():
    """Read and enrich training metrics from disk."""
    if not METRICS_PATH.exists():
        return _EMPTY_METRICS.copy()

    with open(METRICS_PATH, "r") as f:
        metrics = json.load(f)

    metrics["analytics"] = _build_analytics(metrics)
    return metrics