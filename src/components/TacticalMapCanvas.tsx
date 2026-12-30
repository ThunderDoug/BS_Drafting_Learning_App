import React, { useState } from 'react';
import { MAPS_BY_ID } from '../data/maps';
import { GAME_MODES } from '../data/taxonomy';

interface TacticalMapCanvasProps {
  mapId: string;
  compact?: boolean;
  showLaneSelector?: boolean;
}

export const TacticalMapCanvas: React.FC<TacticalMapCanvasProps> = ({
  mapId,
  compact = false,
  showLaneSelector = false,
}) => {
  const map = MAPS_BY_ID[mapId];
  const [viewMode, setViewMode] = useState<'schematic' | 'artwork'>('schematic');
  const [activeLane, setActiveLane] = useState<'left' | 'mid' | 'right' | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  if (!map) return null;
  const mode = GAME_MODES[map.modeId];

  return (
    <div className="rounded-xl bg-[#111826] border border-[#233044] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#233044]">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[#E6ECF5] truncate">{map.name}</div>
          <div className="text-xs text-[#93A4BD] truncate">
            {mode.name} · {map.sightline} sightlines · {map.bushDensity} bushes · {map.wallDensity} walls
          </div>
        </div>
        <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#0B0F17] border border-[#233044] shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('schematic')}
            className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'schematic'
                ? 'bg-[#1D283D] text-[#E6ECF5]'
                : 'text-[#93A4BD] hover:text-[#E6ECF5]'
            }`}
          >
            Schematic
          </button>
          <button
            type="button"
            onClick={() => setViewMode('artwork')}
            className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'artwork'
                ? 'bg-[#1D283D] text-[#E6ECF5]'
                : 'text-[#93A4BD] hover:text-[#E6ECF5]'
            }`}
          >
            Arena Art
          </button>
        </div>
      </div>

      {viewMode === 'artwork' && !imgFailed ? (
        <div className={`relative w-full ${compact ? 'h-44' : 'h-56'} bg-[#0B0F17]`}>
          <img
            src={map.coverImage}
            alt={`${mode.name} arena illustration for ${map.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/85 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-xs text-[#E6ECF5]/90">
            {map.structuralKey}
          </div>
        </div>
      ) : (
        <div className={`relative w-full ${compact ? 'h-44' : 'h-56'} bg-[#0D1320] p-3`}>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full rounded-lg border border-[#1E2A3F]"
            style={{ background: '#0B111E' }}
          >
            {/* Subtle lane guide columns */}
            <line x1="33.3" y1="0" x2="33.3" y2="100" stroke="#1E2B42" strokeWidth="0.4" strokeDasharray="2 2" />
            <line x1="66.6" y1="0" x2="66.6" y2="100" stroke="#1E2B42" strokeWidth="0.4" strokeDasharray="2 2" />

            {/* Highlight active lane */}
            {activeLane === 'left' && <rect x="0" y="0" width="33.3" height="100" fill="#3B82F6" opacity="0.1" />}
            {activeLane === 'mid' && <rect x="33.3" y="0" width="33.3" height="100" fill="#E5A93C" opacity="0.1" />}
            {activeLane === 'right' && <rect x="66.6" y="0" width="33.3" height="100" fill="#3B82F6" opacity="0.1" />}

            {/* Geometry blocks */}
            {map.geometry.map((z, idx) => {
              if (z.kind === 'bush') {
                return (
                  <rect
                    key={idx}
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    rx="1.5"
                    fill="#14532D"
                    stroke="#22C55E"
                    strokeWidth="0.5"
                    opacity="0.72"
                  />
                );
              }
              if (z.kind === 'wall') {
                return (
                  <rect
                    key={idx}
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    rx="1"
                    fill="#334155"
                    stroke="#64748B"
                    strokeWidth="0.6"
                  />
                );
              }
              if (z.kind === 'water') {
                return (
                  <rect
                    key={idx}
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    rx="1.5"
                    fill="#0C4A6E"
                    stroke="#38BDF8"
                    strokeWidth="0.5"
                    opacity="0.75"
                  />
                );
              }
              return (
                <g key={idx}>
                  <rect
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    rx="2"
                    fill="#E5A93C"
                    fillOpacity="0.22"
                    stroke="#E5A93C"
                    strokeWidth="0.8"
                  />
                  {z.label && (
                    <text
                      x={z.x + z.w / 2}
                      y={z.y + z.h / 2 + 1.4}
                      fontSize="3.4"
                      fill="#FCD34D"
                      textAnchor="middle"
                      fontFamily="DM Sans, sans-serif"
                      fontWeight="600"
                    >
                      {z.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Team side markers */}
            <text x="50" y="97.5" fontSize="3.1" fill="#60A5FA" textAnchor="middle" fontFamily="IBM Plex Mono, monospace">
              BLUE SPAWN
            </text>
            <text x="50" y="4" fontSize="3.1" fill="#F87171" textAnchor="middle" fontFamily="IBM Plex Mono, monospace">
              RED SPAWN
            </text>
          </svg>

          {/* Compact legend */}
          <div className="absolute bottom-4 right-5 flex items-center gap-3 text-[10px] text-[#93A4BD] bg-[#0B0F17]/90 px-2.5 py-1 rounded border border-[#233044]">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#475569] border border-[#64748B]" /> Wall
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#14532D] border border-[#22C55E]" /> Bush
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#E5A93C]/30 border border-[#E5A93C]" /> Obj
            </span>
          </div>
        </div>
      )}

      {showLaneSelector && (
        <div className="px-4 py-3 border-t border-[#233044] bg-[#0E1522]">
          <div className="flex items-center gap-1.5 mb-2">
            {(['left', 'mid', 'right'] as const).map((lane) => (
              <button
                key={lane}
                type="button"
                onClick={() => setActiveLane(activeLane === lane ? null : lane)}
                className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                  activeLane === lane
                    ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#FCD34D]'
                    : 'bg-[#111826] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
                }`}
              >
                {lane} lane
              </button>
            ))}
          </div>
          <p className="text-xs text-[#C7D2E3] leading-relaxed">
            {activeLane ? map.laneNotes[activeLane] : map.structuralKey}
          </p>
        </div>
      )}
    </div>
  );
};
