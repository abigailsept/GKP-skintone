# System Architecture

## Overview

GKP Shade Match AI follows a **client-server architecture** with a React SPA frontend and Python FastAPI backend. The AI pipeline runs server-side for consistent results and model security.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────────┐  │
│  │   Home   │ │ Analyzer │ │ Results  │ │     Dashboard      │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └─────────┬──────────┘  │
│       │            │            │                  │              │
│       └────────────┴────────────┴──────────────────┘              │
│                         React + TypeScript                         │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/REST
┌────────────────────────────▼────────────────────────────────────┐
│                     BACKEND (FastAPI)                            │
│  ┌─────────────┐  ┌──────────────────────────────────────────┐  │
│  │  API Routes │──│  Services Layer                          │  │
│  └─────────────┘  │  • FaceAnalyzer (MediaPipe + OpenCV)     │  │
│                   │  • ShadeClassifier (Random Forest)       │  │
│                   │  • UndertoneDetector                     │  │
│                   │  • RecommendationEngine                  │  │
│                   │  • PDFExporter                           │  │
│                   └──────────────┬───────────────────────────┘  │
│                                  │                               │
│  ┌──────────────┐  ┌─────────────▼──────┐  ┌─────────────────┐  │
│  │ shades.json  │  │  SQLite Database   │  │ shade_classifier│  │
│  │ palettes.json│  │  (analysis history)│  │     .pkl        │  │
│  └──────────────┘  └────────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

### Frontend
- User interaction (upload, webcam, navigation)
- Results visualization with color swatches
- Dashboard charts (Recharts)
- Dark mode, responsive layout
- PDF download trigger

### Backend API
- Image upload handling
- Orchestration of AI pipeline
- Database persistence
- PDF generation

### Face Analyzer
- MediaPipe face detection
- Skin region extraction (forehead, cheeks)
- YCrCb skin filtering
- RGB/HSV feature computation

### Shade Classifier
- Random Forest inference on 6 features
- 23-class shade prediction
- Confidence from predict_proba

### Recommendation Engine
- Primary shade from classifier
- Adjacent shade alternatives
- Category-based blush/eyeshadow palettes

### Database
- SQLite stores analysis records for dashboard analytics

## Data Flow

1. User uploads image → Frontend sends POST `/api/analyze`
2. Backend decodes image → FaceAnalyzer detects face
3. Skin pixels extracted → Features computed (RGB, HSV)
4. Classifier predicts shade code → Undertone detected
5. Recommendation built → Record saved to SQLite
6. JSON response → Frontend displays results

## Security Considerations

- Images processed in-memory, not permanently stored
- File size limit (10MB)
- CORS restricted to dev origins
- No PII stored beyond analysis metrics
