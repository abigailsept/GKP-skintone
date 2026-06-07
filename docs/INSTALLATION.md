# Installation Guide

## System Requirements

- **OS**: macOS, Linux, or Windows
- **Python**: 3.10 or higher
- **Node.js**: 18 or higher
- **RAM**: 4 GB minimum (8 GB recommended)
- **Webcam**: Optional for in-store capture

## Step-by-Step Installation

### 1. Clone / Extract Project

```bash
cd gkp-shade-match-ai
```

### 2. Backend Installation

```bash
cd backend
python -m venv venv
```

**Activate virtual environment:**

- macOS/Linux: `source venv/bin/activate`
- Windows: `venv\Scripts\activate`

```bash
pip install -r requirements.txt
```

Download the MediaPipe face detection model (if not present):

```bash
mkdir -p ../assets/models
curl -L -o ../assets/models/blaze_face_short_range.tflite \
  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"
```

### 3. Train ML Model

```bash
python scripts/preprocess.py
python scripts/train.py
```

Expected output: Test accuracy ~95%+ on synthetic dataset.

Verify model exists at `models/shade_classifier.pkl`.

### 4. Start Backend

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Verify: http://localhost:8000 returns API info.

### 5. Frontend Installation

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### 6. Production Build

```bash
# Frontend
cd frontend && npm run build

# Backend (production)
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `No face detected` | Ensure face is well-lit, front-facing, no obstructions |
| `ModuleNotFoundError: mediapipe` | Reinstall: `pip install mediapipe` |
| CORS errors | Ensure backend runs on port 8000, frontend on 5173 |
| Webcam not working | Grant browser camera permissions; use HTTPS in production |
| Model not found | Run `python scripts/train.py` first |

## Environment Variables (Optional)

Create `backend/.env` for customization:

```
DATABASE_URL=sqlite:///./shade_match.db
```
