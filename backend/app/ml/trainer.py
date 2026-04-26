"""
Model training module with cross-validation and hyperparameter tuning.

Trains a RandomForestClassifier inside a sklearn Pipeline that includes
StandardScaler for feature normalization. Uses stratified k-fold cross-validation
and grid search for hyperparameter selection.
"""

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import confusion_matrix, classification_report
from sklearn.model_selection import (
    GridSearchCV,
    StratifiedKFold,
    cross_val_score,
    train_test_split,
)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from app.services.feature_service import TRAINING_FEATURE_COLUMNS


MODEL_PATH = Path(__file__).resolve().with_name("compression_model.pkl")
METRICS_PATH = Path(__file__).resolve().with_name("training_metrics.json")
DATASET_PATH = Path("training_data/generated_dataset.csv")

CV_FOLDS = 5


def train_model():
    """Train the compression recommendation model with cross-validation."""
    df = pd.read_csv(DATASET_PATH)

    available_features = [
        f for f in TRAINING_FEATURE_COLUMNS if f in df.columns
    ]

    X = df[available_features]
    y = df["best_algorithm"]

    # ── Stratified train/validation split ──
    X_train, X_val, y_train, y_val = train_test_split(
        X, y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    # ── Pipeline: scaler → classifier ──
    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", RandomForestClassifier(random_state=42, n_jobs=-1)),
    ])

    # ── Hyperparameter grid search ──
    param_grid = {
        "clf__n_estimators": [200, 400],
        "clf__max_depth": [None, 20],
        "clf__min_samples_split": [2, 5],
        "clf__min_samples_leaf": [1, 2],
        "clf__max_features": ["sqrt", "log2"],
    }

    cv = StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=42)

    grid_search = GridSearchCV(
        pipeline,
        param_grid,
        cv=cv,
        scoring="accuracy",
        n_jobs=-1,
        refit=True,
    )

    grid_search.fit(X_train, y_train)
    best_model = grid_search.best_estimator_

    # ── Cross-validation on full training set with best model ──
    cv_scores = cross_val_score(
        best_model, X_train, y_train,
        cv=cv, scoring="accuracy",
    )

    # ── Persist the full pipeline ──
    joblib.dump(best_model, MODEL_PATH)

    # ── Evaluation metrics ──
    train_accuracy = best_model.score(X_train, y_train)
    val_accuracy = best_model.score(X_val, y_val)

    clf_step = best_model.named_steps["clf"]
    feature_importance = dict(
        zip(available_features, clf_step.feature_importances_)
    )

    label_distribution = y.value_counts().to_dict()

    y_pred = best_model.predict(X_val)
    labels = sorted(y.unique())

    cm = confusion_matrix(y_val, y_pred, labels=labels).tolist()

    report = classification_report(
        y_val, y_pred, labels=labels, output_dict=True, zero_division=0,
    )

    metrics = {
        "model": "RandomForest (Pipeline + GridSearchCV)",
        "train_accuracy": round(float(train_accuracy), 4),
        "validation_accuracy": round(float(val_accuracy), 4),
        "samples": len(df),
        "feature_importance": {
            k: round(float(v), 4) for k, v in feature_importance.items()
        },
        "label_distribution": {str(k): int(v) for k, v in label_distribution.items()},
        "confusion_matrix": {
            "labels": labels,
            "matrix": cm,
        },
        "training_features": available_features,
        "class_count": int(y.nunique()),
        "feature_count": len(available_features),
        "validation_samples": len(X_val),
        "train_samples": len(X_train),
        "best_params": {
            k.replace("clf__", ""): v
            for k, v in grid_search.best_params_.items()
        },
        "cross_validation": {
            "folds": CV_FOLDS,
            "scores": [round(float(s), 4) for s in cv_scores],
            "mean": round(float(np.mean(cv_scores)), 4),
            "std": round(float(np.std(cv_scores)), 4),
        },
        "classification_report": {
            label: {
                "precision": round(report[label]["precision"], 4),
                "recall": round(report[label]["recall"], 4),
                "f1-score": round(report[label]["f1-score"], 4),
                "support": int(report[label]["support"]),
            }
            for label in labels
            if label in report
        },
    }

    with open(METRICS_PATH, "w") as f:
        json.dump(metrics, f, indent=2)

    return metrics

if __name__ == "__main__":
    train_model()
