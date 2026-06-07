# Diagrams — ERD, Flowcharts, Use Cases, Sequence

## Entity Relationship Diagram (ERD)

```
┌─────────────────────────┐
│      analyses           │
├─────────────────────────┤
│ PK  id            INT   │
│     created_at    DATETIME │
│     skin_tone_category VARCHAR │
│     undertone     VARCHAR │
│     confidence    FLOAT │
│     recommended_shade VARCHAR │
│     recommended_code VARCHAR │
│     avg_r, avg_g, avg_b FLOAT │
│     avg_h, avg_s, avg_v FLOAT │
└─────────────────────────┘

┌─────────────────────────┐       ┌─────────────────────────┐
│   shades (JSON)         │       │   palettes (JSON)       │
├─────────────────────────┤       ├─────────────────────────┤
│     name          VARCHAR│       │  category        VARCHAR│
│     code          VARCHAR│       │  blush[]         ARRAY │
│     mac_match     VARCHAR│       │  eyeshadow[]     ARRAY │
│     category      VARCHAR│       └─────────────────────────┘
│     undertone     VARCHAR│
└─────────────────────────┘
```

Shades and palettes are static JSON files. Analysis records are persisted in SQLite.

---

## Use Case Diagram

```
                    ┌──────────────────────┐
                    │   GKP Store Customer │
                    └──────────┬───────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
         ▼                     ▼                     ▼
  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
  │ Upload Photo │    │Use Webcam    │    │View Results  │
  └──────────────┘    └──────────────┘    └──────────────┘
         │                     │                     │
         └─────────────────────┼─────────────────────┘
                               ▼
                    ┌──────────────────────┐
                    │   Analyze Skin Tone  │
                    └──────────┬───────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         ▼                     ▼                     ▼
  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
  │Get Foundation│    │Get Blush     │    │Download PDF  │
  │Recommendation│    │& Eyeshadow   │    │Beauty Card   │
  └──────────────┘    └──────────────┘    └──────────────┘

                    ┌──────────────────────┐
                    │    Store Staff       │
                    └──────────┬───────────┘
                               ▼
                    ┌──────────────────────┐
                    │  View Dashboard      │
                    │  Analytics           │
                    └──────────────────────┘
```

---

## Flowchart — Shade Analysis

```
        START
          │
          ▼
    ┌───────────┐
    │Get Image  │◄── Upload or Webcam
    └─────┬─────┘
          ▼
    ┌───────────┐     NO    ┌────────────┐
    │Face Found?├──────────►│Show Error  │
    └─────┬─────┘           └────────────┘
          │ YES
          ▼
    ┌───────────┐
    │Extract    │
    │Skin Pixels│
    └─────┬─────┘
          ▼
    ┌───────────┐
    │Compute    │
    │RGB + HSV  │
    └─────┬─────┘
          ▼
    ┌───────────┐
    │Random     │
    │Forest     │
    │Predict    │
    └─────┬─────┘
          ▼
    ┌───────────┐
    │Detect     │
    │Undertone  │
    └─────┬─────┘
          ▼
    ┌───────────┐
    │Build      │
    │Recommend- │
    │ations     │
    └─────┬─────┘
          ▼
    ┌───────────┐
    │Save to DB │
    │& Return   │
    └─────┬─────┘
          ▼
         END
```

---

## Sequence Diagram — Analyze Request

```
Customer    Frontend       Backend API     FaceAnalyzer    Classifier    Database
   │            │               │               │              │            │
   │──Upload───►│               │               │              │            │
   │            │──POST /analyze►│               │              │            │
   │            │               │──analyze()───►│              │            │
   │            │               │◄──features────│              │            │
   │            │               │──predict()──────────────────►│            │
   │            │               │◄──shade_code─────────────────│            │
   │            │               │──detect undertone──►          │            │
   │            │               │──build recommendation──►    │            │
   │            │               │──INSERT──────────────────────────────────►│
   │            │◄──JSON result─│               │              │            │
   │◄──Display──│               │               │              │            │
```

---

## Component Interaction

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│  Analyzer   │────►│  Classifier │────►│ Recommendation  │
│  (OpenCV +  │     │  (sklearn   │     │ Engine (JSON    │
│  MediaPipe) │     │  Random     │     │ lookup)         │
└─────────────┘     │  Forest)    │     └─────────────────┘
       │            └─────────────┘              │
       │                   │                      │
       └───────────────────┼──────────────────────┘
                           ▼
                    ┌─────────────┐
                    │  Undertone  │
                    │  Detector   │
                    └─────────────┘
```
