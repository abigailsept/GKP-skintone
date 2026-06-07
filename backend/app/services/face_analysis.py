"""Face detection and skin region extraction using MediaPipe Tasks API."""

import base64
from dataclasses import dataclass
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

MODEL_PATH = (
    Path(__file__).resolve().parent.parent.parent.parent
    / "assets"
    / "models"
    / "blaze_face_short_range.tflite"
)


@dataclass
class SkinFeatures:
    avg_r: float
    avg_g: float
    avg_b: float
    avg_h: float
    avg_s: float
    avg_v: float
    pixel_count: int

    def to_vector(self) -> np.ndarray:
        return np.array(
            [self.avg_r, self.avg_g, self.avg_b, self.avg_h, self.avg_s, self.avg_v],
            dtype=np.float32,
        )


class FaceAnalyzer:
    def __init__(self):
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Face detection model not found at {MODEL_PATH}. "
                "Download blaze_face_short_range.tflite to assets/models/"
            )
        options = vision.FaceDetectorOptions(
            base_options=python.BaseOptions(model_asset_path=str(MODEL_PATH)),
            min_detection_confidence=0.5,
        )
        self.detector = vision.FaceDetector.create_from_options(options)

    def decode_image(self, image_bytes: bytes) -> np.ndarray:
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Unable to decode image. Please upload a valid image file.")
        return image

    def detect_face_bbox(self, image: np.ndarray) -> tuple[int, int, int, int]:
        rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        results = self.detector.detect(mp_image)

        if not results.detections:
            raise ValueError("No face detected. Please ensure your face is clearly visible.")

        h, w = image.shape[:2]
        detection = results.detections[0]
        bbox = detection.bounding_box
        x = max(0, bbox.origin_x)
        y = max(0, bbox.origin_y)
        bw = min(bbox.width, w - x)
        bh = min(bbox.height, h - y)
        return x, y, bw, bh

    def _skin_mask(self, region: np.ndarray) -> np.ndarray:
        ycrcb = cv2.cvtColor(region, cv2.COLOR_BGR2YCrCb)
        lower = np.array([0, 133, 77], dtype=np.uint8)
        upper = np.array([255, 173, 127], dtype=np.uint8)
        return cv2.inRange(ycrcb, lower, upper)

    def extract_skin_regions(
        self, image: np.ndarray, x: int, y: int, bw: int, bh: int
    ) -> tuple[np.ndarray, list[tuple[int, int, int, int]]]:
        regions_coords = [
            (x + int(bw * 0.25), y + int(bh * 0.08), int(bw * 0.5), int(bh * 0.18)),
            (x + int(bw * 0.08), y + int(bh * 0.42), int(bw * 0.28), int(bh * 0.22)),
            (x + int(bw * 0.64), y + int(bh * 0.42), int(bw * 0.28), int(bh * 0.22)),
        ]

        skin_pixels: list[np.ndarray] = []
        drawn_regions: list[tuple[int, int, int, int]] = []

        for rx, ry, rw, rh in regions_coords:
            rx = max(0, min(rx, image.shape[1] - 1))
            ry = max(0, min(ry, image.shape[0] - 1))
            rw = min(rw, image.shape[1] - rx)
            rh = min(rh, image.shape[0] - ry)
            if rw <= 0 or rh <= 0:
                continue

            region = image[ry : ry + rh, rx : rx + rw]
            mask = self._skin_mask(region)
            pixels = region[mask > 0]
            if len(pixels) > 10:
                skin_pixels.append(pixels)
                drawn_regions.append((rx, ry, rw, rh))

        if not skin_pixels:
            raise ValueError("Could not extract sufficient skin pixels from facial regions.")

        all_pixels = np.vstack(skin_pixels)
        return all_pixels, drawn_regions

    def compute_features(self, skin_pixels: np.ndarray) -> SkinFeatures:
        bgr_mean = skin_pixels.mean(axis=0)
        b, g, r = bgr_mean
        hsv_pixel = cv2.cvtColor(
            np.uint8([[skin_pixels.mean(axis=0)]]), cv2.COLOR_BGR2HSV
        )[0][0]
        h, s, v = hsv_pixel

        return SkinFeatures(
            avg_r=float(r),
            avg_g=float(g),
            avg_b=float(b),
            avg_h=float(h),
            avg_s=float(s),
            avg_v=float(v),
            pixel_count=len(skin_pixels),
        )

    def annotate_image(
        self,
        image: np.ndarray,
        bbox: tuple[int, int, int, int],
        regions: list[tuple[int, int, int, int]],
    ) -> str:
        annotated = image.copy()
        x, y, bw, bh = bbox
        cv2.rectangle(annotated, (x, y), (x + bw, y + bh), (180, 140, 120), 2)
        for rx, ry, rw, rh in regions:
            cv2.rectangle(annotated, (rx, ry), (rx + rw, ry + rh), (200, 160, 140), 2)
            cv2.putText(
                annotated,
                "skin",
                (rx, ry - 5),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.4,
                (200, 160, 140),
                1,
            )

        _, buffer = cv2.imencode(".jpg", annotated)
        return base64.b64encode(buffer).decode("utf-8")

    def analyze(self, image_bytes: bytes) -> tuple[SkinFeatures, str]:
        image = self.decode_image(image_bytes)
        bbox = self.detect_face_bbox(image)
        skin_pixels, regions = self.extract_skin_regions(image, *bbox)
        features = self.compute_features(skin_pixels)
        preview = self.annotate_image(image, bbox, regions)
        return features, preview

    def close(self):
        self.detector.close()
