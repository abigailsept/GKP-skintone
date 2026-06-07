"""Evaluate trained shade classifier."""

import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.config import MODELS_DIR


def evaluate():
    model_path = MODELS_DIR / "shade_classifier.pkl"
    data_path = Path(__file__).resolve().parent.parent.parent / "datasets" / "shade_training_data.csv"

    if not model_path.exists():
        print("Model not found. Run train.py first.")
        return

    data = joblib.load(model_path)
    model = data["model"]
    label_encoder = data["label_encoder"]
    features = data["features"]

    df = pd.read_csv(data_path)
    X = df[features].values
    y = label_encoder.transform(df["shade_code"].values)

    y_pred = model.predict(X)
    accuracy = accuracy_score(y, y_pred)

    print(f"\n{'='*50}")
    print("Model Evaluation on Full Dataset")
    print(f"{'='*50}")
    print(f"Overall Accuracy: {accuracy:.4f} ({accuracy*100:.1f}%)")
    print(f"\n{classification_report(y, y_pred, target_names=[str(c) for c in label_encoder.classes_], zero_division=0)}")

    cm = confusion_matrix(y, y_pred)
    print(f"Confusion Matrix Shape: {cm.shape}")

    metrics_path = MODELS_DIR / "evaluation_metrics.json"
    with open(metrics_path, "w") as f:
        json.dump({"full_dataset_accuracy": round(accuracy, 4)}, f, indent=2)
    print(f"\nMetrics saved to {metrics_path}")


if __name__ == "__main__":
    evaluate()
