"""Shade and palette recommendation engine."""

import json
from pathlib import Path

from app.core.config import PALETTES_FILE, SHADES_FILE


def load_shades() -> list[dict]:
    with open(SHADES_FILE) as f:
        return json.load(f)


def load_palettes() -> dict:
    with open(PALETTES_FILE) as f:
        return json.load(f)


def get_shade_by_code(code: str) -> dict | None:
    return next((s for s in load_shades() if s["code"] == code), None)


def get_adjacent_shades(code: str, count: int = 2) -> list[dict]:
    shades = load_shades()
    codes = [s["code"] for s in shades]
    if code not in codes:
        return []
    idx = codes.index(code)
    adjacent = []
    for offset in [-1, 1, -2, 2]:
        i = idx + offset
        if 0 <= i < len(shades) and shades[i]["code"] != code:
            adjacent.append(shades[i])
        if len(adjacent) >= count:
            break
    return adjacent[:count]


def get_palettes_for_category(category: str) -> dict:
    palettes = load_palettes()
    return {
        "blush": palettes["blush"].get(category, []),
        "eyeshadow": palettes["eyeshadow"].get(category, []),
    }


def build_recommendation(predicted_code: str, undertone: str) -> dict:
    primary = get_shade_by_code(predicted_code)
    if not primary:
        shades = load_shades()
        primary = shades[len(shades) // 2]

    category = primary["category"]
    alternatives = get_adjacent_shades(primary["code"])
    palettes = get_palettes_for_category(category)

    return {
        "primary": primary,
        "alternatives": alternatives,
        "category": category,
        "undertone": undertone,
        "blush_palette": palettes["blush"],
        "eyeshadow_palette": palettes["eyeshadow"],
    }
