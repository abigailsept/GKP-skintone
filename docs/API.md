# API Documentation

Base URL: `http://localhost:8000`

Interactive docs: http://localhost:8000/docs

## POST /api/analyze

Analyze a face image and return shade recommendations.

**Request:** `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| file | File | Yes | JPEG/PNG face image (max 10MB) |

**Response:** `200 OK`

```json
{
  "analysis_id": 1,
  "skin_tone_category": "Medium",
  "undertone": "Warm",
  "confidence": 91.5,
  "features": {
    "rgb": { "r": 195.2, "g": 168.4, "b": 142.1 },
    "hsv": { "h": 18.5, "s": 52.3, "v": 195.2 },
    "pixel_count": 4521
  },
  "undertone_scores": { "Warm": 0.45, "Cool": 0.15, "Neutral": 0.25, "Olive": 0.15 },
  "recommendation": {
    "primary": {
      "name": "Natural Beige",
      "code": "220",
      "mac_match": "NC30, NC35",
      "category": "Medium",
      "undertone": "Warm"
    },
    "alternatives": [...],
    "blush_palette": [{ "name": "Terracotta Rose", "hex": "#C87868" }],
    "eyeshadow_palette": [{ "name": "Chocolate Brown", "hex": "#684830" }]
  },
  "face_preview": "<base64-encoded annotated JPEG>",
  "model_loaded": true
}
```

**Errors:**

- `400` — Invalid file type or size
- `422` — No face detected or insufficient skin pixels

---

## POST /api/export-pdf

Generate a PDF beauty card from analysis results.

**Request:** `application/json` — Full analysis result object from `/api/analyze`

**Response:** `application/pdf` file download

---

## GET /api/shades

Returns all 23 foundation shades.

**Response:**

```json
[
  {
    "name": "Porcelain",
    "code": "110",
    "mac_match": "NC10, NC15",
    "category": "Fair to Light",
    "undertone": "Neutral Warm"
  }
]
```

---

## GET /api/dashboard/stats

Analytics for the dashboard.

**Response:**

```json
{
  "total_analyses": 42,
  "top_shades": [{ "name": "Natural Beige", "count": 8 }],
  "skin_tone_distribution": [{ "category": "Medium", "count": 15 }],
  "undertone_distribution": [{ "undertone": "Warm", "count": 20 }],
  "recent_analyses": [...],
  "average_confidence": 88.5
}
```

---

## GET /api/analyses

Paginated analysis history.

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| skip | int | 0 | Offset |
| limit | int | 50 | Max records |
