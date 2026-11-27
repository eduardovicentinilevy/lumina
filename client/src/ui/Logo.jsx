export function Logo({ size = 28, withText = true }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="9" className="logo-frame" />
        <circle cx="16" cy="16" r="8.5" className="logo-ring" />
        <circle cx="16" cy="16" r="4" className="logo-core" />
      </svg>
      {withText && <span className="logo-text">Lumina</span>}
    </span>
  );
}

export function Kbd({ children }) {
  return <kbd className="kbd">{children}</kbd>;
}
