export interface Shade {
  name: string;
  code: string;
  mac_match: string;
  category: string;
  undertone: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface AnalysisResult {
  analysis_id: number;
  skin_tone_category: string;
  undertone: string;
  confidence: number;
  features: {
    rgb: { r: number; g: number; b: number };
    hsv: { h: number; s: number; v: number };
    pixel_count: number;
  };
  undertone_scores: Record<string, number>;
  recommendation: {
    primary: Shade;
    alternatives: Shade[];
    category: string;
    undertone: string;
    blush_palette: ColorSwatch[];
    eyeshadow_palette: ColorSwatch[];
  };
  face_preview: string;
  model_loaded: boolean;
}

export interface DashboardStats {
  total_analyses: number;
  top_shades: { name: string; count: number }[];
  skin_tone_distribution: { category: string; count: number }[];
  undertone_distribution: { undertone: string; count: number }[];
  recent_analyses: {
    id: number;
    created_at: string;
    skin_tone_category: string;
    undertone: string;
    recommended_shade: string;
    confidence: number;
  }[];
  average_confidence: number;
}
