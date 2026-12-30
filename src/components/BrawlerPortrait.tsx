import React, { useEffect, useState } from 'react';
import { BRAWLERS_BY_ID } from '../data/brawlers';
import { ROLES } from '../data/taxonomy';

interface BrawlerPortraitProps {
  brawlerId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showName?: boolean;
  banned?: boolean;
  muted?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: { box: 'w-9 h-9', text: 'text-[10px]' },
  sm: { box: 'w-12 h-12', text: 'text-xs' },
  md: { box: 'w-14 h-14', text: 'text-sm' },
  lg: { box: 'w-20 h-20', text: 'text-lg' },
};

function renderSymbol(symbol: string, color: string) {
  switch (symbol) {
    case 'crosshair':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" opacity="0.55">
          <circle cx="32" cy="32" r="18" />
          <line x1="32" y1="8" x2="32" y2="19" />
          <line x1="32" y1="45" x2="32" y2="56" />
          <line x1="8" y1="32" x2="19" y2="32" />
          <line x1="45" y1="32" x2="56" y2="32" />
        </g>
      );
    case 'shield':
      return (
        <path
          d="M32 10 L50 18 V33 C50 44 42 52 32 56 C22 52 14 44 14 33 V18 Z"
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          opacity="0.55"
        />
      );
    case 'flame':
      return (
        <path
          d="M32 12 C42 22 48 30 46 41 C44 49 38 54 32 54 C26 54 20 49 18 41 C16 32 23 24 32 12 Z"
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          opacity="0.55"
        />
      );
    case 'bomb':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" opacity="0.55">
          <circle cx="32" cy="36" r="14" />
          <path d="M36 22 L42 14 L48 16" />
        </g>
      );
    case 'bolt':
      return (
        <path
          d="M36 10 L18 35 H31 L27 54 L46 28 H33 Z"
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinejoin="round"
          opacity="0.55"
        />
      );
    case 'wave':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" opacity="0.55">
          <path d="M12 24 Q22 14 32 24 T52 24" />
          <path d="M12 36 Q22 26 32 36 T52 36" />
          <path d="M12 48 Q22 38 32 48 T52 48" />
        </g>
      );
    case 'cross':
      return (
        <path
          d="M26 14 H38 V26 H50 V38 H38 V50 H26 V38 H14 V26 H26 Z"
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          opacity="0.55"
        />
      );
    case 'blade':
      return (
        <g stroke={color} strokeWidth="2.3" fill="none" opacity="0.55">
          <line x1="16" y1="48" x2="48" y2="16" />
          <line x1="18" y1="18" x2="46" y2="46" opacity="0.5" />
        </g>
      );
    case 'hexagon':
      return (
        <polygon
          points="32,10 51,21 51,43 32,54 13,43 13,21"
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          opacity="0.55"
        />
      );
    default:
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" opacity="0.55">
          <circle cx="32" cy="32" r="19" />
          <circle cx="32" cy="32" r="10" />
        </g>
      );
  }
}

export const BrawlerPortrait: React.FC<BrawlerPortraitProps> = ({
  brawlerId,
  size = 'md',
  showName = false,
  banned = false,
  muted = false,
  className = '',
}) => {
  const brawler = BRAWLERS_BY_ID[brawlerId];
  const [imgError, setImgError] = useState(false);
  useEffect(() => {
    setImgError(false);
  }, [brawlerId]);
  const dim = SIZE_MAP[size];

  if (!brawler) {
    return (
      <div
        className={`${dim.box} rounded-lg bg-[#161F30] border border-dashed border-[#2B3A52] flex items-center justify-center text-[#5B6D88] text-xs font-mono shrink-0 ${className}`}
      >
        --
      </div>
    );
  }

  const roleColor = ROLES[brawler.role].color;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`relative ${dim.box} rounded-lg overflow-hidden shrink-0 border transition-transform duration-150 ${
          banned
            ? 'border-red-500/70 grayscale opacity-75'
            : muted
            ? 'border-[#233044] opacity-55'
            : 'border-[#2E3F5A]'
        }`}
        style={{
          background: `radial-gradient(circle at 30% 25%, ${brawler.crest.primary}38, ${brawler.crest.secondary} 80%)`,
        }}
        title={`${brawler.name} (${ROLES[brawler.role].name})`}
      >
        {!imgError ? (
          <img
            key={brawler.id}
            src={`/brawlers/${brawler.id}.png`}
            alt={brawler.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <>
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <rect x="0" y="0" width="64" height="64" fill="transparent" />
              {renderSymbol(brawler.crest.symbol, brawler.crest.primary)}
            </svg>
            <span
              className={`absolute inset-0 flex items-center justify-center font-display font-bold tracking-wider text-[#F8FAFC] drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] ${dim.text}`}
            >
              {brawler.initials}
            </span>
          </>
        )}

        {/* Role accent bar at bottom */}
        <span
          className="absolute bottom-0 left-0 right-0 h-[3px] pointer-events-none"
          style={{ backgroundColor: banned ? '#EF4444' : roleColor }}
          aria-hidden="true"
        />

        {banned && (
          <svg
            viewBox="0 0 64 64"
            className="absolute inset-0 w-full h-full pointer-events-none bg-[#0B0F17]/35"
            aria-label="Banned"
          >
            <line x1="10" y1="54" x2="54" y2="10" stroke="#EF4444" strokeWidth="5.5" strokeLinecap="round" />
          </svg>
        )}
      </div>

      {showName && (
        <div className="min-w-0">
          <div className={`text-sm font-semibold text-[#E6ECF5] truncate ${banned ? 'line-through text-[#93A4BD]' : ''}`}>
            {brawler.name}
          </div>
          <div className="text-[11px] text-[#93A4BD] truncate">
            {ROLES[brawler.role].shortLabel}
          </div>
        </div>
      )}
    </div>
  );
};
