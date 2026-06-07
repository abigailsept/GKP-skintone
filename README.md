# GKP Shade Match AI

AI-powered makeup shade matching web application for **GKP Store**. Helps customers find their ideal foundation shade using facial skin tone analysis, undertone detection, and personalized blush/eyeshadow recommendations.

## Features

- **Face Analysis** — MediaPipe face detection with skin extraction from forehead and cheeks
- **Skin Tone Classification** — Random Forest classifier across 23 foundation shades
- **Undertone Detection** — Warm, Cool, Neutral, Olive with confidence scores
- **Recommendation Engine** — Primary + alternative foundation shades, blush & eyeshadow palettes
- **Analytics Dashboard** — Recharts visualizations of store-wide analysis trends
- **Virtual Beauty Card** — Downloadable PDF summary of recommendations
- **Dark Mode** — Elegant beauty-tech UI with responsive mobile layout

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Tailwind CSS, Vite, Recharts |
| Backend | Python FastAPI |
| AI/CV | OpenCV, MediaPipe, NumPy, scikit-learn |
| ML | Random Forest Classifier |
| Database | SQLite |

## Project Structure

```
gkp-shade-match-ai/
├── frontend/          # React + Vite web application
├── backend/           # FastAPI server & AI services
│   ├── app/           # Application code
│   ├── data/          # Shade & palette JSON databases
│   └── scripts/       # ML training & inference scripts
├── models/            # Trained shade_classifier.pkl
├── datasets/          # Training data (generated)
├── assets/            # Static assets
├── docs/              # Architecture & diagram documentation
└── README.md
```

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- Webcam (optional, for in-store capture)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Generate dataset and train model
python scripts/preprocess.py
python scripts/train.py
python scripts/evaluate.py

# Start API server
uvicorn app.main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### 3. Usage

1. Navigate to **Shade Analyzer**
2. Upload a face photo or capture via webcam
3. Click **Analyze My Shade**
4. View results: skin tone, undertone, foundation, blush & eyeshadow recommendations
5. Download your **Virtual Beauty Card** as PDF
6. Check **Dashboard** for analytics

## ML Pipeline

```
Image → Face Detection (MediaPipe)
      → Skin Region Extraction (forehead, cheeks)
      → RGB + HSV Feature Extraction
      → Random Forest Classifier
      → Skin Tone Prediction
      → Undertone Detection
      → Recommendation Engine
```

### Training Scripts

| Script | Purpose |
|--------|---------|
| `scripts/preprocess.py` | Generate synthetic training dataset |
| `scripts/train.py` | Train Random Forest, save `shade_classifier.pkl` |
| `scripts/evaluate.py` | Evaluate model accuracy |
| `scripts/inference.py` | CLI inference on a single image |

```bash
python scripts/inference.py path/to/face.jpg
```

### Model Accuracy

| Metric | Value |
|--------|-------|
| Test Accuracy | 94.9% |
| Cross-Validation | 94.1% (±1.2%) |
| Full Dataset Accuracy | 98.5% |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Analyze face image |
| POST | `/api/export-pdf` | Export beauty card PDF |
| GET | `/api/shades` | List all foundation shades |
| GET | `/api/dashboard/stats` | Analytics dashboard data |
| GET | `/api/analyses` | Analysis history |

## Documentation

See the `docs/` folder for:

- [Installation Guide](docs/INSTALLATION.md)
- [API Documentation](docs/API.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [AI Pipeline Explanation](docs/AI_PIPELINE.md)
- [ERD, Flowcharts & Diagrams](docs/DIAGRAMS.md)

## License

Academic project — AI Implementation Course, Semester 6.
