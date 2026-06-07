from collections import Counter

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import Response
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import AnalysisRecord, get_db
from app.services.classifier import ShadeClassifier
from app.services.face_analysis import FaceAnalyzer
from app.services.pdf_export import generate_recommendation_pdf
from app.services.recommendation import build_recommendation, load_shades
from app.services.undertone import detect_undertone

router = APIRouter()
face_analyzer = FaceAnalyzer()
classifier = ShadeClassifier()


@router.get("/health")
def health_check():
    return {"status": "ok", "analyze_endpoint": "/api/analyze"}


@router.post("/analyze")
async def analyze_face(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image.")

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image too large (max 10MB).")

    try:
        features, preview = face_analyzer.analyze(image_bytes)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    undertone_result = detect_undertone(
        features.avg_r, features.avg_g, features.avg_b,
        features.avg_h, features.avg_s, features.avg_v,
    )
    code, ml_confidence, category = classifier.predict(features)
    recommendation = build_recommendation(code, undertone_result.undertone)

    confidence = round((ml_confidence + undertone_result.confidence) / 2, 1)

    result = {
        "skin_tone_category": category,
        "undertone": undertone_result.undertone,
        "confidence": confidence,
        "features": {
            "rgb": {"r": round(features.avg_r, 1), "g": round(features.avg_g, 1), "b": round(features.avg_b, 1)},
            "hsv": {"h": round(features.avg_h, 1), "s": round(features.avg_s, 1), "v": round(features.avg_v, 1)},
            "pixel_count": features.pixel_count,
        },
        "undertone_scores": undertone_result.scores,
        "recommendation": recommendation,
        "face_preview": preview,
        "model_loaded": classifier.is_loaded,
    }

    record = AnalysisRecord(
        skin_tone_category=category,
        undertone=undertone_result.undertone,
        confidence=confidence,
        recommended_shade=recommendation["primary"]["name"],
        recommended_code=recommendation["primary"]["code"],
        avg_r=features.avg_r,
        avg_g=features.avg_g,
        avg_b=features.avg_b,
        avg_h=features.avg_h,
        avg_s=features.avg_s,
        avg_v=features.avg_v,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    result["analysis_id"] = record.id

    return result


@router.post("/export-pdf")
async def export_pdf(payload: dict):
    try:
        pdf_bytes = generate_recommendation_pdf(payload)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=gkp-beauty-card.pdf"},
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {e}")


@router.get("/shades")
def get_all_shades():
    return load_shades()


@router.get("/dashboard/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    total = db.query(func.count(AnalysisRecord.id)).scalar() or 0

    shade_counts = (
        db.query(AnalysisRecord.recommended_shade, func.count(AnalysisRecord.id))
        .group_by(AnalysisRecord.recommended_shade)
        .order_by(func.count(AnalysisRecord.id).desc())
        .limit(10)
        .all()
    )

    category_counts = (
        db.query(AnalysisRecord.skin_tone_category, func.count(AnalysisRecord.id))
        .group_by(AnalysisRecord.skin_tone_category)
        .all()
    )

    undertone_counts = (
        db.query(AnalysisRecord.undertone, func.count(AnalysisRecord.id))
        .group_by(AnalysisRecord.undertone)
        .all()
    )

    recent = (
        db.query(AnalysisRecord)
        .order_by(AnalysisRecord.created_at.desc())
        .limit(10)
        .all()
    )

    return {
        "total_analyses": total,
        "top_shades": [{"name": s, "count": c} for s, c in shade_counts],
        "skin_tone_distribution": [{"category": cat, "count": c} for cat, c in category_counts],
        "undertone_distribution": [{"undertone": u, "count": c} for u, c in undertone_counts],
        "recent_analyses": [
            {
                "id": r.id,
                "created_at": r.created_at.isoformat(),
                "skin_tone_category": r.skin_tone_category,
                "undertone": r.undertone,
                "recommended_shade": r.recommended_shade,
                "confidence": r.confidence,
            }
            for r in recent
        ],
        "average_confidence": round(
            db.query(func.avg(AnalysisRecord.confidence)).scalar() or 0, 1
        ),
    }


@router.get("/analyses")
def get_analyses(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    records = (
        db.query(AnalysisRecord)
        .order_by(AnalysisRecord.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [
        {
            "id": r.id,
            "created_at": r.created_at.isoformat(),
            "skin_tone_category": r.skin_tone_category,
            "undertone": r.undertone,
            "confidence": r.confidence,
            "recommended_shade": r.recommended_shade,
            "recommended_code": r.recommended_code,
        }
        for r in records
    ]
