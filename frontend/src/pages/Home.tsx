import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Palette, Scan, Sparkles } from 'lucide-react';
import GkpLogo from '../components/GkpLogo';

const features = [
  {
    icon: Scan,
    title: 'AI Face Analysis',
    description: 'MediaPipe detects your face and extracts skin tone from forehead and cheek regions.',
  },
  {
    icon: Palette,
    title: 'Shade Matching',
    description: 'Random Forest classifier recommends your perfect foundation shade from 23 GKP shades.',
  },
  {
    icon: Camera,
    title: 'Upload or Capture',
    description: 'Use your webcam in-store or upload a photo for instant shade analysis.',
  },
  {
    icon: Sparkles,
    title: 'Complete Look',
    description: 'Get blush and eyeshadow palette recommendations that complement your skin tone.',
  },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="gradient-hero relative overflow-hidden rounded-3xl px-6 py-16 text-center sm:px-12 sm:py-24">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gkp-lavender/40 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-gkp-deep/20 blur-3xl" />
        </div>

        <div className="relative">
          <GkpLogo size="lg" className="mx-auto mb-6" />
          <span className="inline-block rounded-full bg-white/80 px-4 py-1.5 text-sm font-medium text-gkp-deep shadow-sm dark:bg-dark-card/80 dark:text-gkp-lavender">
            Gudang Kosmetik Purwokerto
          </span>
          <h1 className="font-display mt-6 text-4xl font-bold text-gkp-text dark:text-dark-text sm:text-5xl md:text-6xl">
            Find Your
            <span className="block text-gradient-gkp">Perfect Shade</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gkp-muted dark:text-dark-text/70">
            Stop guessing. Our AI-powered shade matcher analyzes your skin tone and recommends
            the ideal foundation, blush, and eyeshadow — in seconds.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/analyzer" className="btn-primary px-8 py-4 text-base">
              Start Analysis
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/dashboard" className="btn-secondary px-8 py-4 text-base">
              View Analytics
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display mb-8 text-center text-3xl font-bold text-gkp-deep dark:text-gkp-lavender">
          How It Works
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="glass-card p-6 text-center transition-transform hover:-translate-y-1">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gkp-pale/50 dark:bg-gkp-deep/20">
                <Icon className="h-7 w-7 text-gkp-deep dark:text-gkp-lavender" />
              </div>
              <h3 className="font-display mb-2 text-lg font-semibold">{title}</h3>
              <p className="text-sm text-gkp-muted dark:text-dark-text/60">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-gkp-deep dark:text-gkp-lavender">23 Foundation Shades</h2>
        <p className="mx-auto mt-3 max-w-xl text-gkp-muted dark:text-dark-text/60">
          From Porcelain (110) to Espresso (360) — covering Fair to Light, Light to Medium,
          Medium, Tan, and Deep skin tones with precise undertone matching.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {['Fair to Light', 'Light to Medium', 'Medium', 'Tan', 'Deep'].map((cat) => (
            <span
              key={cat}
              className="rounded-full bg-gkp-pale/60 px-4 py-1.5 text-sm font-medium text-gkp-deep dark:bg-gkp-deep/20 dark:text-gkp-pale"
            >
              {cat}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
