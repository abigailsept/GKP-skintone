import { Download } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { downloadPdf } from '../api/client';
import GkpLogo from './GkpLogo';

interface Props {
  result: AnalysisResult;
}

export default function BeautyCard({ result }: Props) {
  const { recommendation, skin_tone_category, undertone, confidence } = result;
  const primary = recommendation.primary;

  const handleDownload = async () => {
    try {
      const blob = await downloadPdf(result);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gkp-beauty-card.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to download PDF. Please try again.');
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-gkp-pale/60 bg-white shadow-[0_8px_32px_rgba(125,107,232,0.15)] dark:border-gkp-deep/30 dark:bg-dark-card">
      <div className="gradient-gkp px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GkpLogo size="sm" className="rounded-lg bg-white/20 p-1" />
            <div>
              <h3 className="font-display text-xl font-bold text-white">Virtual Beauty Card</h3>
              <p className="text-xs text-white/80">Gudang Kosmetik Purwokerto</p>
            </div>
          </div>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/30"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-gkp-pale/40 p-4 dark:bg-gkp-deep/15">
              <p className="text-xs font-semibold uppercase text-gkp-soft">Skin Tone</p>
              <p className="mt-1 font-display text-lg font-bold">{skin_tone_category}</p>
            </div>
            <div className="rounded-xl bg-gkp-pale/40 p-4 dark:bg-gkp-deep/15">
              <p className="text-xs font-semibold uppercase text-gkp-soft">Undertone</p>
              <p className="mt-1 font-display text-lg font-bold">{undertone}</p>
            </div>
          </div>
          <div className="rounded-xl bg-gkp-pale/40 p-4 dark:bg-gkp-deep/15">
            <p className="text-xs font-semibold uppercase text-gkp-soft">Recommended Foundation</p>
            <p className="mt-1 font-display text-2xl font-bold text-gkp-deep dark:text-gkp-lavender">{primary.name}</p>
            <p className="text-sm text-gkp-muted dark:text-dark-text/60">Code {primary.code} • {primary.mac_match}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gkp-muted">Confidence</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-gkp-pale dark:bg-dark-bg">
              <div className="h-full rounded-full gradient-gkp" style={{ width: `${confidence}%` }} />
            </div>
            <span className="text-sm font-bold text-gkp-deep dark:text-gkp-lavender">{confidence}%</span>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase text-gkp-soft">Blush Palette</p>
            <div className="flex flex-wrap gap-3">
              {recommendation.blush_palette.map((c) => (
                <div key={c.name} className="text-center">
                  <div
                    className="h-12 w-12 rounded-full shadow-md ring-2 ring-gkp-pale dark:ring-gkp-deep/30"
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                  <p className="mt-1 max-w-[60px] truncate text-[10px] text-gkp-muted">{c.name}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase text-gkp-soft">Eyeshadow Palette</p>
            <div className="flex flex-wrap gap-3">
              {recommendation.eyeshadow_palette.map((c) => (
                <div key={c.name} className="text-center">
                  <div
                    className="h-12 w-12 rounded-full shadow-md ring-2 ring-gkp-pale dark:ring-gkp-deep/30"
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                  <p className="mt-1 max-w-[60px] truncate text-[10px] text-gkp-muted">{c.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
