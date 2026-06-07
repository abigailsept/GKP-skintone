import GkpLogo from './GkpLogo';

interface Props {
  message?: string;
}

export default function LoadingScreen({ message = 'Loading...' }: Props) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gkp-light dark:bg-dark-bg">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-gkp-lavender/30" />
        <GkpLogo size="lg" className="relative animate-pulse" />
      </div>
      <p className="mt-6 font-display text-lg font-semibold text-gkp-deep dark:text-gkp-pale">
        GKP Shade Match AI
      </p>
      <p className="mt-1 text-sm text-gkp-muted dark:text-dark-text/60">{message}</p>
      <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-gkp-pale dark:bg-dark-card">
        <div className="h-full w-1/2 animate-[loading_1.2s_ease-in-out_infinite] rounded-full gradient-gkp" />
      </div>
    </div>
  );
}
