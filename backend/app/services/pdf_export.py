"""Generate PDF recommendation report with GKP branding."""

import base64
import io
from datetime import datetime
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Image, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

LOGO_PATH = Path(__file__).resolve().parent.parent.parent / "assets" / "gkp-logo.png"

GKP_DEEP = colors.HexColor("#7D6BE8")
GKP_LAVENDER = colors.HexColor("#B8ACEF")
GKP_PALE = colors.HexColor("#D9D2FF")
GKP_TEXT = colors.HexColor("#2D2A3E")
GKP_MUTED = colors.HexColor("#6B6780")


def generate_recommendation_pdf(result: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=1.5 * cm, bottomMargin=2 * cm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "Title",
        parent=styles["Heading1"],
        fontSize=22,
        textColor=GKP_DEEP,
        spaceAfter=4,
        fontName="Helvetica-Bold",
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=10,
        textColor=GKP_MUTED,
        spaceAfter=12,
    )
    heading_style = ParagraphStyle(
        "Heading",
        parent=styles["Heading2"],
        fontSize=13,
        textColor=GKP_DEEP,
        spaceBefore=12,
        spaceAfter=6,
        fontName="Helvetica-Bold",
    )

    elements = []

    if LOGO_PATH.exists():
        logo = Image(str(LOGO_PATH), width=2.5 * cm, height=2.5 * cm)
        elements.append(logo)
        elements.append(Spacer(1, 0.3 * cm))

    elements.extend([
        Paragraph("GKP Shade Match AI", title_style),
        Paragraph("Gudang Kosmetik Purwokerto — Virtual Beauty Card", subtitle_style),
        Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}", styles["Normal"]),
        Spacer(1, 0.5 * cm),
        Paragraph("Skin Analysis Results", heading_style),
    ])

    primary = result["recommendation"]["primary"]
    data = [
        ["Skin Tone Category", result["skin_tone_category"]],
        ["Undertone", result["undertone"]],
        ["Confidence", f"{result['confidence']}%"],
        ["Recommended Shade", f"{primary['name']} ({primary['code']})"],
        ["MAC Match", primary["mac_match"]],
        ["Shade Undertone", primary["undertone"]],
    ]
    table = Table(data, colWidths=[6 * cm, 10 * cm])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), GKP_PALE),
                ("TEXTCOLOR", (0, 0), (-1, -1), GKP_TEXT),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("GRID", (0, 0), (-1, -1), 0.5, GKP_LAVENDER),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    elements.append(table)

    if result.get("face_preview"):
        elements.append(Spacer(1, 0.5 * cm))
        elements.append(Paragraph("Face Analysis Preview", heading_style))
        img_data = base64.b64decode(result["face_preview"])
        img = Image(io.BytesIO(img_data), width=8 * cm, height=8 * cm)
        elements.append(img)

    elements.append(Paragraph("Alternative Shades", heading_style))
    alt_text = ", ".join(
        f"{a['name']} ({a['code']})" for a in result["recommendation"]["alternatives"]
    )
    elements.append(Paragraph(alt_text or "N/A", styles["Normal"]))

    elements.append(Paragraph("Blush Recommendations", heading_style))
    blush_text = ", ".join(c["name"] for c in result["recommendation"]["blush_palette"])
    elements.append(Paragraph(blush_text, styles["Normal"]))

    elements.append(Paragraph("Eyeshadow Recommendations", heading_style))
    eye_text = ", ".join(c["name"] for c in result["recommendation"]["eyeshadow_palette"])
    elements.append(Paragraph(eye_text, styles["Normal"]))

    doc.build(elements)
    buffer.seek(0)
    return buffer.read()
