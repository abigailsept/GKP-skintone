# AI Pipeline Explanation

## Pipeline Overview

```
Image
  ↓
Face Detection (MediaPipe)
  ↓
Skin Region Extraction
  ↓
RGB + HSV Extraction
  ↓
Random Forest Classifier
  ↓
Skin Tone Prediction
  ↓
Undertone Detection
  ↓
Recommendation Engine
```

## 1. Face Detection

**Library:** MediaPipe Face Detection (model_selection=1, full-range)

- Detects the primary face bounding box
- Minimum confidence threshold: 0.5
- Returns relative coordinates converted to pixel values

## 2. Skin Region Extraction

Three facial regions are sampled to avoid eyes, lips, eyebrows, and hair:

| Region | Position (relative to face bbox) |
|--------|----------------------------------|
| Forehead | x: 25%-75%, y: 8%-26% |
| Left Cheek | x: 8%-36%, y: 42%-64% |
| Right Cheek | x: 64%-92%, y: 42%-64% |

**Skin filtering:** YCrCb color space with bounds `[0,133,77]` to `[255,173,127]` removes non-skin pixels.

## 3. Feature Extraction

From all valid skin pixels across regions:

| Feature | Description |
|---------|-------------|
| avg_r, avg_g, avg_b | Mean BGR channel values |
| avg_h, avg_s, avg_v | Mean HSV values (OpenCV scale) |

**Feature vector:** 6-dimensional float array

## 4. Random Forest Classifier

**Model:** scikit-learn `RandomForestClassifier`

| Hyperparameter | Value |
|----------------|-------|
| n_estimators | 200 |
| max_depth | 15 |
| min_samples_split | 5 |
| min_samples_leaf | 2 |

**Classes:** 23 foundation shade codes (110–360)

**Training data:** Synthetic samples generated from shade color profiles with Gaussian noise (σ=8). In production, replace with real labeled images.

**Output:** Predicted shade code + probability confidence

## 5. Undertone Detection

Rule-based classifier using RGB ratios and HSV hue:

| Undertone | Indicators |
|-----------|-----------|
| Warm | High R/G ratio, hue 5°–25°, high saturation |
| Cool | Low R/G ratio, hue near 0° or 170°+ |
| Olive | High G/B ratio, hue 25°–80° |
| Neutral | Balanced ratios, low saturation |

Confidence derived from normalized score distribution.

## 6. Recommendation Engine

1. **Primary:** Classifier output shade
2. **Alternatives:** Adjacent shades in ordered shade list
3. **Blush/Eyeshadow:** Lookup from `palettes.json` by skin tone category

## Model Files

| File | Location |
|------|----------|
| shade_classifier.pkl | models/ |
| training_metrics.json | models/ |
| shade_training_data.csv | datasets/ |

## Accuracy Metrics

After training on synthetic data, typical results:

- **Test Accuracy:** ~95%+
- **Cross-Validation:** ~94%+ (5-fold)

Run `python scripts/evaluate.py` for current metrics.

## Fallback Mode

If `shade_classifier.pkl` is missing, the system uses rule-based prediction from HSV brightness (V) and hue (H) values.
