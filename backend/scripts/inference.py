"""CLI inference script for shade classification."""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.services.classifier import ShadeClassifier
from app.services.face_analysis import FaceAnalyzer
from app.services.recommendation import build_recommendation
from app.services.undertone import detect_undertone


def run_inference(image_path: str):
    analyzer = FaceAnalyzer()
    classifier = ShadeClassifier()

    with open(image_path, "rb") as f:
        image_bytes = f.read()

    features, _ = analyzer.analyze(image_bytes)
    undertone = detect_undertone(
        features.avg_r, features.avg_g, features.avg_b,
        features.avg_h, features.avg_s, features.avg_v,
    )
    code, confidence, category = classifier.predict(features)
    rec = build_recommendation(code, undertone.undertone)

    print(f"\n{'='*50}")
    print("GKP Shade Match AI - Inference Result")
    print(f"{'='*50}")
    print(f"Skin Tone Category: {category}")
    print(f"Undertone: {undertone.undertone} ({undertone.confidence}%)")
    print(f"ML Confidence: {confidence}%")
    print(f"\nRGB: R={features.avg_r:.1f} G={features.avg_g:.1f} B={features.avg_b:.1f}")
    print(f"HSV: H={features.avg_h:.1f} S={features.avg_s:.1f} V={features.avg_v:.1f}")
    print(f"\nRecommended: {rec['primary']['name']} ({rec['primary']['code']})")
    for alt in rec["alternatives"]:
        print(f"  Alternative: {alt['name']} ({alt['code']})")

    analyzer.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run shade inference on an image")
    parser.add_argument("image", help="Path to face image")
    args = parser.parse_args()
    run_inference(args.image)
