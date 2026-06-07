from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR.parent / "models"
DATABASE_URL = f"sqlite:///{BASE_DIR / 'shade_match.db'}"

SHADES_FILE = DATA_DIR / "shades.json"
PALETTES_FILE = DATA_DIR / "palettes.json"
CLASSIFIER_PATH = MODELS_DIR / "shade_classifier.pkl"
