"""Random Forest shade classifier inference."""

import json
from pathlib import Path

import joblib
import numpy as np

from app.core.config import CLASSIFIER_PATH, SHADES_FILE
from app.services.face_analysis import SkinFeatures


class ShadeClassifier:
    def __init__(self):
        self.model = None
        self.label_encoder = None
        self._load_model()

    def _load_model(self):
        if CLASSIFIER_PATH.exists():
            data = joblib.load(CLASSIFIER_PATH)
            self.model = data["model"]
            self.label_encoder = data["label_encoder"]
        else:
            self.model = None

    @property
    def is_loaded(self) -> bool:
        return self.model is not None

    def predict(self, features: SkinFeatures) -> tuple[str, float, str]:
        """
        Returns (shade_code, confidence, category).
        Falls back to rule-based prediction if model not trained.
        """
        if self.model is not None:
            X = features.to_vector().reshape(1, -1)
            proba = self.model.predict_proba(X)[0]
            idx = int(np.argmax(proba))
            code = str(self.label_encoder.inverse_transform([idx])[0])
            confidence = float(proba[idx]) * 100
            shade = self._get_shade(code)
            return code, round(confidence, 1), shade["category"]

        return self._rule_based_predict(features)

    def _get_shade(self, code: str) -> dict:
        code = str(code)
        with open(SHADES_FILE) as f:
            shades = json.load(f)
        match = next((s for s in shades if s["code"] == code), None)
        if match is None:
            raise ValueError(f"Unknown shade code: {code}")
        return match

    def _rule_based_predict(self, features: SkinFeatures) -> tuple[str, float, str]:
        """Fallback using brightness (V) and hue for shade mapping."""
        v = features.avg_v
        h = features.avg_h

        if v > 200:
            codes = ["110", "112", "115", "118"]
        elif v > 175:
            codes = ["120", "122", "125", "128"]
        elif v > 145:
            codes = ["220", "222", "225", "230", "235"]
        elif v > 110:
            codes = ["310", "312", "320", "322", "330", "332"]
        else:
            codes = ["340", "350", "355", "360"]

        with open(SHADES_FILE) as f:
            shades = json.load(f)
        shade_map = {s["code"]: s for s in shades}

        idx = min(len(codes) - 1, int((h / 180) * len(codes)))
        code = codes[idx]
        return code, 75.0, shade_map[code]["category"]
