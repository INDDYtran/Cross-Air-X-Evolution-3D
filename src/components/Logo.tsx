export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ca-logo-bg" x1="6" y1="4" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#151d38" />
          <stop offset="1" stopColor="#060912" />
        </linearGradient>
        <linearGradient id="ca-logo-stroke" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3ff3ff" />
          <stop offset="0.52" stopColor="#5f8dff" />
          <stop offset="1" stopColor="#ff3fd8" />
        </linearGradient>
        <linearGradient id="ca-logo-core" x1="24" y1="24" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b9fbff" />
          <stop offset="1" stopColor="#ff8bea" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="17" fill="url(#ca-logo-bg)" />
      <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="16.25" stroke="url(#ca-logo-stroke)" strokeOpacity="0.65" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="17.5" stroke="url(#ca-logo-stroke)" strokeWidth="2.4" strokeDasharray="19 9.5" strokeLinecap="round" />
      <path d="M32 7.5V20M32 44v12.5M7.5 32H20M44 32h12.5" stroke="url(#ca-logo-stroke)" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M19.5 19.5 26.5 26.5M37.5 37.5l7 7M44.5 19.5l-7 7M26.5 37.5l-7 7" stroke="#7df4ff" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
      <circle cx="32" cy="32" r="5.1" fill="url(#ca-logo-core)" />
      <circle cx="32" cy="32" r="9.6" stroke="url(#ca-logo-stroke)" strokeOpacity="0.45" strokeWidth="1.2" />
    </svg>
  );
}
