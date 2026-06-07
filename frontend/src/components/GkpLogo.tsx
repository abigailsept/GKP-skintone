import gkpLogo from '../assets/gkp-logo.png';

interface Props {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizes = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-28 w-28',
};

export default function GkpLogo({
  className = '',
  size = 'md',
}: Props) {
  return (
    <img
      src={gkpLogo}
      alt="GKP Gudang Kosmetik Purwokerto"
      className={`${sizes[size]} object-contain ${className}`}
    />
  );
}