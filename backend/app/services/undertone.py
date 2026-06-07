"""Undertone detection from RGB and HSV features."""

from dataclasses import dataclass


@dataclass
class UndertoneResult:
    undertone: str
    confidence: float
    scores: dict[str, float]


def detect_undertone(avg_r: float, avg_g: float, avg_b: float, avg_h: float, avg_s: float, avg_v: float) -> UndertoneResult:
    """
    Classify undertone using heuristics on RGB and HSV values.
    Warm: yellow/golden bias. Cool: pink/red bias. Olive: green bias. Neutral: balanced.
    """
    scores = {"Warm": 0.0, "Cool": 0.0, "Neutral": 0.0, "Olive": 0.0}

    # RGB ratios
    if avg_r > 0 and avg_g > 0:
        rg_ratio = avg_r / avg_g
        rb_ratio = avg_r / avg_b if avg_b > 0 else 1.0
        gb_ratio = avg_g / avg_b if avg_b > 0 else 1.0

        if rg_ratio > 1.05:
            scores["Warm"] += 0.3
        elif rg_ratio < 0.95:
            scores["Cool"] += 0.3
        else:
            scores["Neutral"] += 0.25

        if rb_ratio > 1.08:
            scores["Warm"] += 0.2
        elif rb_ratio < 0.92:
            scores["Cool"] += 0.2

        if gb_ratio > 1.05 and avg_g > avg_r * 0.95:
            scores["Olive"] += 0.35

    # HSV hue analysis (OpenCV H: 0-180)
    if 5 <= avg_h <= 25:
        scores["Warm"] += 0.35
    elif avg_h <= 5 or avg_h >= 170:
        scores["Cool"] += 0.25
    elif 25 < avg_h <= 40:
        scores["Olive"] += 0.3
        scores["Warm"] += 0.1
    elif 40 < avg_h <= 80:
        scores["Olive"] += 0.25
    else:
        scores["Neutral"] += 0.2

    if avg_s < 40:
        scores["Neutral"] += 0.15
    elif avg_s > 80:
        scores["Warm"] += 0.1

    total = sum(scores.values()) or 1.0
    normalized = {k: v / total for k, v in scores.items()}
    best = max(normalized, key=normalized.get)
    confidence = min(0.99, normalized[best] + 0.35)

    return UndertoneResult(undertone=best, confidence=round(confidence * 100, 1), scores=normalized)
