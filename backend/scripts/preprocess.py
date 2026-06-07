"""
Dataset preprocessing script.
Generates synthetic training data from shade color profiles for Random Forest training.
In production, replace with real labeled skin tone images.
"""

import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.config import DATA_DIR, MODELS_DIR

SHADE_PROFILES = {
    "110": {"r": 245, "g": 220, "b": 205, "h": 15, "s": 40, "v": 245},
    "112": {"r": 240, "g": 215, "b": 210, "h": 5, "s": 35, "v": 240},
    "115": {"r": 238, "g": 218, "b": 200, "h": 18, "s": 38, "v": 238},
    "118": {"r": 235, "g": 210, "b": 185, "h": 22, "s": 50, "v": 235},
    "120": {"r": 230, "g": 205, "b": 190, "h": 8, "s": 42, "v": 230},
    "122": {"r": 225, "g": 200, "b": 180, "h": 18, "s": 48, "v": 225},
    "125": {"r": 220, "g": 195, "b": 170, "h": 24, "s": 52, "v": 220},
    "128": {"r": 215, "g": 188, "b": 160, "h": 26, "s": 55, "v": 215},
    "220": {"r": 200, "g": 170, "b": 140, "h": 20, "s": 58, "v": 200},
    "222": {"r": 195, "g": 168, "b": 145, "h": 10, "s": 50, "v": 195},
    "225": {"r": 190, "g": 162, "b": 135, "h": 30, "s": 55, "v": 190},
    "230": {"r": 185, "g": 158, "b": 130, "h": 18, "s": 52, "v": 185},
    "235": {"r": 180, "g": 152, "b": 125, "h": 22, "s": 58, "v": 180},
    "310": {"r": 170, "g": 140, "b": 110, "h": 24, "s": 62, "v": 170},
    "312": {"r": 165, "g": 135, "b": 100, "h": 26, "s": 65, "v": 165},
    "320": {"r": 160, "g": 130, "b": 105, "h": 16, "s": 58, "v": 160},
    "322": {"r": 155, "g": 125, "b": 95, "h": 22, "s": 62, "v": 155},
    "330": {"r": 148, "g": 118, "b": 88, "h": 24, "s": 68, "v": 148},
    "332": {"r": 142, "g": 112, "b": 82, "h": 26, "s": 70, "v": 142},
    "340": {"r": 130, "g": 100, "b": 72, "h": 22, "s": 72, "v": 130},
    "350": {"r": 120, "g": 92, "b": 75, "h": 8, "s": 65, "v": 120},
    "355": {"r": 110, "g": 85, "b": 60, "h": 24, "s": 75, "v": 110},
    "360": {"r": 95, "g": 72, "b": 55, "h": 14, "s": 70, "v": 95},
}


def generate_synthetic_dataset(samples_per_class: int = 200) -> pd.DataFrame:
    rows = []
    for code, profile in SHADE_PROFILES.items():
        for _ in range(samples_per_class):
            noise = np.random.normal(0, 4, 6)
            row = {
                "shade_code": code,
                "avg_r": profile["r"] + noise[0],
                "avg_g": profile["g"] + noise[1],
                "avg_b": profile["b"] + noise[2],
                "avg_h": np.clip(profile["h"] + noise[3], 0, 180),
                "avg_s": np.clip(profile["s"] + noise[4], 0, 255),
                "avg_v": np.clip(profile["v"] + noise[5], 0, 255),
            }
            rows.append(row)
    return pd.DataFrame(rows)


def main():
    np.random.seed(42)
    datasets_dir = Path(__file__).resolve().parent.parent.parent / "datasets"
    datasets_dir.mkdir(exist_ok=True)

    df = generate_synthetic_dataset(samples_per_class=200)
    output_path = datasets_dir / "shade_training_data.csv"
    df.to_csv(output_path, index=False)

    with open(DATA_DIR / "shades.json") as f:
        shades = json.load(f)

    metadata = {
        "total_samples": len(df),
        "classes": len(SHADE_PROFILES),
        "features": ["avg_r", "avg_g", "avg_b", "avg_h", "avg_s", "avg_v"],
        "shade_codes": list(SHADE_PROFILES.keys()),
    }
    with open(datasets_dir / "dataset_metadata.json", "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"Generated {len(df)} samples across {len(SHADE_PROFILES)} shade classes.")
    print(f"Saved to {output_path}")


if __name__ == "__main__":
    main()
