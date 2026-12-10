export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="4" className="fill-primary" />
      <rect x="2" y="2" width="28" height="10" rx="4" className="fill-primary-glow" />
      <rect x="8" y="16" width="6" height="6" className="fill-primary-foreground" />
      <rect x="18" y="16" width="6" height="6" className="fill-primary-foreground" opacity="0.55" />
      <rect x="13" y="22" width="6" height="4" className="fill-primary-foreground" opacity="0.8" />
    </svg>
  );
}
