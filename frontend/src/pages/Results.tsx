import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import BeautyCard from '../components/BeautyCard';
import ColorSwatches from '../components/ColorSwatches';
import CompareView from '../components/CompareView';
import ShadeCard from '../components/ShadeCard';
import { useAnalysis } from '../context/AnalysisContext';

export default function Results() {
  const { result, previousResult } = useAnalysis();

  if (!result) {
    return (
      <div className="py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-gkp-deep dark:text-gkp-lavender">No Results Yet</h2>
        <p className="mt-3 text-gkp-muted dark:text-dark-text/60">
          Complete a shade analysis to see your personalized recommendations.
        </p>
        <Link to="/analyzer" className="btn-primary mt-6">
          Go to Analyzer
        </Link>
      </div>
    );
  }

  const { recommendation, skin_tone_category, undertone, confidence, face_preview, features } = result;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-gkp-deep dark:text-gkp-lavender">Your Shade Results</h1>
          <p className="mt-1 text-gkp-muted dark:text-dark-text/60">Personalized recommendations based on AI analysis</p>
        </div>
        <Link to="/analyzer" className="btn-secondary px-5 py-2.5 text-sm">
          <RefreshCw className="h-4 w-4" />
          New Analysis
        </Link>
      </div>

      <BeautyCard result={result} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass-card overflow-hidden lg:col-span-1">
          <div className="gradient-gkp px-4 py-2 text-center text-xs font-medium uppercase tracking-wider text-white">
            Face Analysis
          </div>
          <img
            src={`data:image/jpeg;base64,${face_preview}`}
            alt="Face analysis"
            className="w-full object-cover"
          />
          <div className="p-4">
            <p className="text-xs text-gkp-muted dark:text-dark-text/40">
              Skin regions: forehead, left cheek, right cheek
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass-card p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-gkp-soft">Skin Tone</p>
              <p className="font-display mt-2 text-xl font-bold">{skin_tone_category}</p>
            </div>
            <div className="glass-card p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-gkp-soft">Undertone</p>
              <p className="font-display mt-2 text-xl font-bold">{undertone}</p>
            </div>
            <div className="glass-card p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-gkp-soft">Confidence</p>
              <p className="font-display mt-2 text-xl font-bold text-gkp-deep dark:text-gkp-lavender">{confidence}%</p>
              <div className="mx-auto mt-2 h-1.5 w-full max-w-[120px] overflow-hidden rounded-full bg-gkp-pale dark:bg-dark-bg">
                <div className="h-full rounded-full gradient-gkp" style={{ width: `${confidence}%` }} />
              </div>
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="mb-3 text-sm font-semibold uppercase text-gkp-soft">Extracted Features</h3>
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-gkp-muted dark:text-dark-text/50">RGB</p>
                <p className="font-medium">R: {features.rgb.r} G: {features.rgb.g} B: {features.rgb.b}</p>
              </div>
              <div>
                <p className="text-gkp-muted dark:text-dark-text/50">HSV</p>
                <p className="font-medium">H: {features.hsv.h} S: {features.hsv.s} V: {features.hsv.v}</p>
              </div>
              <div>
                <p className="text-gkp-muted dark:text-dark-text/50">Pixels</p>
                <p className="font-medium">{features.pixel_count.toLocaleString()} skin pixels</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-gkp-deep dark:text-gkp-lavender">Foundation Recommendations</h2>
        <ShadeCard shade={recommendation.primary} variant="primary" />
        <div className="grid gap-4 sm:grid-cols-2">
          {recommendation.alternatives.map((shade) => (
            <ShadeCard key={shade.code} shade={shade} />
          ))}
        </div>
      </div>

      <ColorSwatches colors={recommendation.blush_palette} title="Recommended Blush Palette" />
      <ColorSwatches colors={recommendation.eyeshadow_palette} title="Recommended Eyeshadow Palette" />

      {previousResult && <CompareView current={result} previous={previousResult} />}

      <div className="text-center">
        <Link to="/" className="inline-flex items-center gap-2 font-medium text-gkp-deep hover:underline dark:text-gkp-lavender">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
