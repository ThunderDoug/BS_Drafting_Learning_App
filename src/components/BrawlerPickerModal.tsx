import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { BRAWLERS } from '../data/brawlers';
import { ROLE_LIST, ROLES } from '../data/taxonomy';
import { RoleId } from '../types/domain';
import { BrawlerPortrait } from './BrawlerPortrait';

interface BrawlerPickerProps {
  disabledIds: string[];
  onSelect: (brawlerId: string) => void;
  title?: string;
  modeFilter?: string;
  compact?: boolean;
  onClose?: () => void;
}

export const BrawlerPicker: React.FC<BrawlerPickerProps> = ({
  disabledIds,
  onSelect,
  title = 'Select a Brawler',
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleId | 'all'>('all');

  const disabledSet = useMemo(() => new Set(disabledIds), [disabledIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BRAWLERS.filter((b) => {
      if (roleFilter !== 'all' && b.role !== roleFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        ROLES[b.role].name.toLowerCase().includes(q) ||
        b.rangeBand.toLowerCase().includes(q)
      );
    });
  }, [query, roleFilter]);

  return (
    <div className="rounded-xl bg-[#111826] border border-[#233044] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-lg font-semibold text-[#E6ECF5] tracking-wide">{title}</h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#93A4BD] hover:text-[#E6ECF5] hover:bg-[#1B2538] cursor-pointer"
            aria-label="Close picker"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#7588A3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, role, or range..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-[#0B0F17] border border-[#233044] rounded-lg text-[#E6ECF5] placeholder-[#6B7D99] focus:border-[#E5A93C] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setRoleFilter('all')}
          className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            roleFilter === 'all'
              ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#FCD34D]'
              : 'bg-[#0B0F17] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
          }`}
        >
          All ({BRAWLERS.length})
        </button>
        {ROLE_LIST.map((role) => (
          <button
            key={role.id}
            type="button"
            onClick={() => setRoleFilter(role.id)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              roleFilter === role.id
                ? 'bg-[#1D283D] border-[#60A5FA] text-[#E6ECF5]'
                : 'bg-[#0B0F17] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
            }`}
          >
            {role.shortLabel}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[340px] overflow-y-auto pr-1">
        {filtered.map((b) => {
          const disabled = disabledSet.has(b.id);
          return (
            <button
              key={b.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(b.id)}
              className={`flex items-center gap-2.5 p-2 rounded-lg border text-left transition-colors ${
                disabled
                  ? 'bg-[#0B0F17]/50 border-[#1A2436] opacity-40 cursor-not-allowed'
                  : 'bg-[#0D1320] border-[#233044] hover:border-[#E5A93C]/70 hover:bg-[#161F31] cursor-pointer'
              }`}
            >
              <BrawlerPortrait brawlerId={b.id} size="sm" banned={disabled} />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#E6ECF5] truncate">{b.name}</div>
                <div className="text-[11px] text-[#93A4BD] truncate">
                  {ROLES[b.role].shortLabel} · {b.rangeBand}
                </div>
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full py-6 text-center text-xs text-[#93A4BD]">
            No Brawlers match that filter. Try clearing your search.
          </div>
        )}
      </div>
      <p className="text-[11px] text-[#7588A3] leading-relaxed">
        Draft scoring uses detailed profiles only. Additional roster references remain available in the Encyclopedia with unknown tactical fields.
      </p>
    </div>
  );
};
