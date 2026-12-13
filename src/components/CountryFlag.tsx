import React, { useState, useRef, useEffect } from 'react';
import type { CountryDialInfo } from '@/lib/countries';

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
    case 'DO':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="10" height="6.5" fill="#002D62" />
          <rect x="14" width="10" height="6.5" fill="#CE1126" />
          <rect y="9.5" width="10" height="6.5" fill="#CE1126" />
          <rect x="14" y="9.5" width="10" height="6.5" fill="#002D62" />
        </svg>
      );
    case 'BR':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#009B3A" />
          <polygon points="12,2 21,8 12,14 3,8" fill="#FFDF00" />
          <circle cx="12" cy="8" r="3" fill="#002776" />
        </svg>
      );
    case 'PY':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.3" fill="#D52B1E" />
          <rect y="5.3" width="24" height="5.4" fill="#FFFFFF" />
          <rect y="10.7" width="24" height="5.3" fill="#0038A8" />
          <circle cx="12" cy="8" r="1.5" fill="#FCD116" />
        </svg>
      );
    case 'CA':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="6" height="16" fill="#FF0000" />
          <rect x="6" width="12" height="16" fill="#FFFFFF" />
          <rect x="18" width="6" height="16" fill="#FF0000" />
          <circle cx="12" cy="8" r="2.6" fill="#FF0000" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="8" height="16" fill="#0055A4" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#EF4135" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.3" fill="#000000" />
          <rect y="5.3" width="24" height="5.4" fill="#DD0000" />
          <rect y="10.7" width="24" height="5.3" fill="#FFCE00" />
        </svg>
      );
    case 'IT':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="8" height="16" fill="#009246" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#CE2B37" />
        </svg>
      );
    case 'GB':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.8" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.2" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.4" />
        </svg>
      );
    case 'PT':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="9.5" height="16" fill="#006600" />
          <rect x="9.5" width="14.5" height="16" fill="#FF0000" />
          <circle cx="9.5" cy="8" r="2.6" fill="#FFCC00" />
        </svg>
      );
    case 'CH':
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FF0000" />
          <rect x="10.5" y="3.5" width="3" height="9" fill="#FFFFFF" />
          <rect x="7.5" y="6.5" width="9" height="3" fill="#FFFFFF" />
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

interface CountryDialSelectProps {
  countries: CountryDialInfo[];
  value: CountryDialInfo;
  onChange: (country: CountryDialInfo) => void;
  isEn?: boolean;
  buttonClassName?: string;
}

/**
 * Custom country dial selector showing crisp SVG flags + dial code without truncated text.
 */
export function CountryDialSelect({
  countries,
  value,
  onChange,
  isEn = false,
  buttonClassName = 'h-[40px] px-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold',
}: CountryDialSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={isEn ? 'Select country code' : 'Seleccionar código de país'}
        className={`${buttonClassName} flex items-center gap-1.5 cursor-pointer whitespace-nowrap`}
      >
        <CountryFlag iso={value.code} />
        <span className="font-mono font-bold">{value.dialCode}</span>
        <span className="text-[10px] text-slate-400">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 w-60 max-h-60 overflow-y-auto rounded-xl bg-slate-900 border border-slate-700 shadow-2xl z-50 py-1 text-left">
          {countries.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => {
                onChange(c);
                setOpen(false);
              }}
              className={`w-full px-3 py-2 text-xs flex items-center justify-between gap-2 hover:bg-slate-800 transition cursor-pointer ${
                value.code === c.code ? 'bg-amber-500/15 text-amber-300 font-bold' : 'text-slate-200'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <CountryFlag iso={c.code} />
                <span className="truncate">{isEn ? c.nameEn : c.name}</span>
              </span>
              <span className="font-mono text-[11px] text-slate-400 shrink-0">{c.dialCode}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
