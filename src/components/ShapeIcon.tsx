import type { CrosshairShape } from '../lib/crosshair';

export function ShapeIcon({ shape, size = 26 }: { shape: CrosshairShape; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (shape) {
    case 'cross':
      return (
        <svg {...common}>
          <path d="M12 3v5M12 16v5M3 12h5M16 12h5" />
          <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 't':
      return (
        <svg {...common}>
          <path d="M3.5 8h5.5M15 8h5.5M12 13.5V21" />
          <circle cx="12" cy="8" r="1.15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'x':
      return (
        <svg {...common}>
          <path d="M4.5 4.5 9.2 9.2M14.8 14.8l4.7 4.7M19.5 4.5l-4.7 4.7M9.2 14.8l-4.7 4.7" />
          <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'chevron':
      return (
        <svg {...common}>
          <path d="M5 13.5 12 6l7 7.5" />
          <circle cx="12" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'brackets':
      return (
        <svg {...common}>
          <path d="M8.5 4.5H4.5v4M15.5 4.5h4v4M19.5 15.5v4h-4M4.5 15.5v4h4" />
          <circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'ring':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7.2" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'dot':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}
