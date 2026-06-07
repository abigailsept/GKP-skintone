import type { ColorSwatch } from '../types';

interface Props {
  colors: ColorSwatch[];
  title: string;
}

export default function ColorSwatches({ colors, title }: Props) {
  return (
    <div className="glass-card p-6">
      <h3 className="font-display mb-4 text-lg font-bold text-gkp-deep dark:text-gkp-lavender">{title}</h3>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
        {colors.map((color) => (
          <div key={color.name} className="group text-center">
            <div
              className="mx-auto mb-2 h-14 w-14 rounded-full shadow-md ring-2 ring-gkp-pale transition-transform group-hover:scale-110 dark:ring-gkp-deep/30"
              style={{ backgroundColor: color.hex }}
            />
            <p className="text-xs font-medium text-gkp-muted dark:text-dark-text/80">{color.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
