import React from 'react';

interface CountryFlagProps {
  iso: string;
  className?: string;
}

/**
 * Crisp inline SVG flags so country codes render with real colors on Windows Chrome
 * (where native <select> / emoji flags fall back to two-letter codes).
 */
export function CountryFlag({ iso, className = 'w-4 h-3 rounded-[2px] shrink-0' }: CountryFlagProps) {
  switch (iso.toUpperCase()) {
    case 'CO':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="8" fill="#FCD116" />
          <rect y="8" width="24" height="4" fill="#003893" />
          <rect y="12" width="24" height="4" fill="#CE1126" />
        </svg>
      );
    case 'US':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#B22234" />
          <path d="M0 2.5h24M0 5.5h24M0 8.5h24M0 11.5h24M0 14.5h24" stroke="#FFFFFF" strokeWidth="1.2" />
          <rect width="10.5" height="8.5" fill="#3C3B6E" />
        </svg>
      );
    case 'MX':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="8" height="16" fill="#006847" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#CE1126" />
          <circle cx="12" cy="8" r="2" fill="#8B5A2B" />
        </svg>
      );
    case 'ES':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#AA151B" />
          <rect y="4" width="24" height="8" fill="#F1BF00" />
        </svg>
      );
    case 'AR':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.3" fill="#74ACDF" />
          <rect y="5.3" width="24" height="5.4" fill="#FFFFFF" />
          <rect y="10.7" width="24" height="5.3" fill="#74ACDF" />
          <circle cx="12" cy="8" r="1.7" fill="#F6B40E" />
        </svg>
      );
    case 'CL':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="8" fill="#FFFFFF" />
          <rect y="8" width="24" height="8" fill="#D52B1E" />
          <rect width="9" height="8" fill="#0039A6" />
          <circle cx="4.5" cy="4" r="1.5" fill="#FFFFFF" />
        </svg>
      );
    case 'PE':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="8" height="16" fill="#D91023" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#D91023" />
        </svg>
      );
    case 'EC':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="8" fill="#FFD100" />
          <rect y="8" width="24" height="4" fill="#0072CE" />
          <rect y="12" width="24" height="4" fill="#EF3340" />
          <circle cx="12" cy="8" r="1.6" fill="#8B5A2B" />
        </svg>
      );
    case 'PA':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="12" height="8" fill="#FFFFFF" />
          <rect x="12" width="12" height="8" fill="#D21034" />
          <rect y="8" width="12" height="8" fill="#005293" />
          <rect x="12" y="8" width="12" height="8" fill="#FFFFFF" />
          <circle cx="6" cy="4" r="1.5" fill="#005293" />
          <circle cx="18" cy="12" r="1.5" fill="#D21034" />
        </svg>
      );
    case 'CR':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#002B7F" />
          <rect y="3" width="24" height="10" fill="#FFFFFF" />
          <rect y="5.3" width="24" height="5.4" fill="#CE1126" />
        </svg>
      );
    case 'GT':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="8" height="16" fill="#4997D0" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#4997D0" />
          <circle cx="12" cy="8" r="1.6" fill="#6B8E23" />
        </svg>
      );
    case 'BO':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.3" fill="#D52B1E" />
          <rect y="5.3" width="24" height="5.4" fill="#F9E300" />
          <rect y="10.7" width="24" height="5.3" fill="#007934" />
        </svg>
      );
    case 'UY':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <path d="M0 3h24M0 7h24M0 11h24M0 14.5h24" stroke="#0038A8" strokeWidth="1.6" />
          <rect width="9" height="8" fill="#FFFFFF" />
          <circle cx="4.5" cy="4" r="2.2" fill="#FCD116" />
        </svg>
      );
    case 'VE':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.3" fill="#FFCC00" />
          <rect y="5.3" width="24" height="5.4" fill="#00247D" />
          <rect y="10.7" width="24" height="5.3" fill="#CF142B" />
          <path d="M8.5 8.6a4.5 4.5 0 0 1 7 0" stroke="#FFFFFF" strokeWidth="0.9" fill="none" strokeDasharray="0.9 1.1" />
        </svg>
      );
    case 'CU':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#002A8F" />
          <rect y="3.2" width="24" height="3.2" fill="#FFFFFF" />
          <rect y="9.6" width="24" height="3.2" fill="#FFFFFF" />
          <polygon points="0,0 11,8 0,16" fill="#CF142B" />
          <circle cx="3.8" cy="8" r="1.5" fill="#FFFFFF" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#334155" />
          <circle cx="12" cy="8" r="4" fill="#94A3B8" />
        </svg>
      );
  }
}
