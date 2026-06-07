import type { Shade } from '../types';

interface Props {
  shade: Shade;
  variant?: 'primary' | 'alternative';
}

export default function ShadeCard({ shade, variant = 'alternative' }: Props) {
  const isPrimary = variant === 'primary';

  return (
    <div
      className={`rounded-xl p-5 transition-all ${
        isPrimary
          ? 'gradient-gkp text-white shadow-[0_6px_20px_rgba(125,107,232,0.35)]'
          : 'glass-card hover:shadow-[0_6px_20px_rgba(125,107,232,0.12)]'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-wider ${isPrimary ? 'text-white/80' : 'text-gkp-soft'}`}>
            {isPrimary ? 'Recommended' : 'Alternative'}
          </p>
          <h4 className={`font-display mt-1 text-lg font-bold ${isPrimary ? 'text-white' : 'text-gkp-text dark:text-dark-text'}`}>
            {shade.name}
          </h4>
          <p className={`mt-1 text-sm ${isPrimary ? 'text-white/90' : 'text-gkp-muted dark:text-dark-text/60'}`}>
            Code: {shade.code}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            isPrimary ? 'bg-white/20 text-white' : 'bg-gkp-pale/60 text-gkp-deep dark:bg-gkp-deep/20 dark:text-gkp-pale'
          }`}
        >
          {shade.category}
        </span>
      </div>
      <div className={`mt-3 flex flex-wrap gap-2 text-xs ${isPrimary ? 'text-white/85' : 'text-gkp-muted dark:text-dark-text/50'}`}>
        <span>MAC: {shade.mac_match}</span>
        <span>•</span>
        <span>{shade.undertone}</span>
      </div>
    </div>
  );
}
