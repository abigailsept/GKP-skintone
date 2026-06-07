import type { AnalysisResult } from '../types';

interface Props {
  current: AnalysisResult;
  previous: AnalysisResult;
}

export default function CompareView({ current, previous }: Props) {
  return (
    <div className="glass-card p-6">
      <h3 className="font-display mb-4 text-lg font-bold text-gkp-deep dark:text-gkp-lavender">Before & After Comparison</h3>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium text-gkp-muted">Previous Analysis</p>
          <div className="rounded-xl bg-gkp-pale/30 p-4 dark:bg-dark-bg">
            <p className="font-semibold">{previous.recommendation.primary.name} ({previous.recommendation.primary.code})</p>
            <p className="text-sm">{previous.skin_tone_category} • {previous.undertone}</p>
            <p className="text-sm text-gkp-muted">{previous.confidence}% confidence</p>
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-gkp-deep dark:text-gkp-lavender">Current Analysis</p>
          <div className="rounded-xl bg-gkp-pale/50 p-4 ring-2 ring-gkp-lavender/40 dark:bg-gkp-deep/15">
            <p className="font-semibold">{current.recommendation.primary.name} ({current.recommendation.primary.code})</p>
            <p className="text-sm">{current.skin_tone_category} • {current.undertone}</p>
            <p className="text-sm font-semibold text-gkp-deep dark:text-gkp-lavender">{current.confidence}% confidence</p>
          </div>
        </div>
      </div>
    </div>
  );
}
