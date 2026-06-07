"""Train Random Forest shade classifier."""

import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.preprocessing import LabelEncoder

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.config import MODELS_DIR

FEATURES = ["avg_r", "avg_g", "avg_b", "avg_h", "avg_s", "avg_v"]


def train_model():
    datasets_dir = Path(__file__).resolve().parent.parent.parent / "datasets"
    data_path = datasets_dir / "shade_training_data.csv"

    if not data_path.exists():
        print("Dataset not found. Running preprocessing first...")
        from preprocess import main as preprocess_main
        preprocess_main()

    df = pd.read_csv(data_path, dtype={"shade_code": str})
    X = df[FEATURES].values
    y = df["shade_code"].astype(str).values

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    cv_scores = cross_val_score(model, X, y_encoded, cv=5)

    print(f"\n{'='*50}")
    print("GKP Shade Match AI - Model Training Results")
    print(f"{'='*50}")
    print(f"Test Accuracy: {accuracy:.4f} ({accuracy*100:.1f}%)")
    print(f"Cross-Validation: {cv_scores.mean():.4f} (+/- {cv_scores.std()*2:.4f})")
    print(f"\nClassification Report:\n")
    print(classification_report(
        y_test, y_pred,
        target_names=[str(c) for c in label_encoder.classes_],
        zero_division=0,
    ))

    MODELS_DIR.mkdir(exist_ok=True)
    model_path = MODELS_DIR / "shade_classifier.pkl"
    joblib.dump({"model": model, "label_encoder": label_encoder, "features": FEATURES}, model_path)

    metrics = {
        "test_accuracy": round(accuracy, 4),
        "cv_mean": round(float(cv_scores.mean()), 4),
        "cv_std": round(float(cv_scores.std()), 4),
        "n_samples": len(df),
        "n_classes": len(label_encoder.classes_),
        "features": FEATURES,
    }
    with open(MODELS_DIR / "training_metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)

    print(f"\nModel saved to {model_path}")
    return metrics


if __name__ == "__main__":
    train_model()
