import React, { useMemo, useState } from 'react';
import { Search, Info } from 'lucide-react';
import { BRAWLERS, BRAWLERS_BY_ID } from '../data/brawlers';
import { GAME_MODE_LIST, GAME_MODES, ROLE_LIST, ROLES } from '../data/taxonomy';
import { GameModeId, RoleId } from '../types/domain';
import { BrawlerPortrait } from '../components/BrawlerPortrait';

export const EncyclopediaView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleId | 'all'>('all');
  const [modeFilter, setModeFilter] = useState<GameModeId | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(BRAWLERS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BRAWLERS.filter((b) => {
      if (roleFilter !== 'all' && b.role !== roleFilter) return false;
      if (modeFilter !== 'all' && !b.bestModes.includes(modeFilter) && !b.viableModes.includes(modeFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        ROLES[b.role].name.toLowerCase().includes(q) ||
        b.strengths.some((s) => s.toLowerCase().includes(q)) ||
        b.rangeBand.toLowerCase().includes(q)
      );
    });
  }, [query, roleFilter, modeFilter]);

  const active = BRAWLERS_BY_ID[selectedId] ?? filtered[0] ?? BRAWLERS[0];

  const profileBars = [
    { label: 'Range', value: active.profile.range },
    { label: 'Mobility', value: active.profile.mobility },
    { label: 'Survivability', value: active.profile.survivability },
    { label: 'Burst Damage', value: active.profile.burstDamage },
    { label: 'Sustained DPS', value: active.profile.sustainedDps },
    { label: 'Control Potential', value: active.profile.control },
    { label: 'Wall Break', value: active.profile.wallBreak },
    { label: 'Bush Scouting', value: active.profile.bushScout },
    { label: 'Anti-Tank', value: active.profile.antiTank },
    { label: 'Early-Pick Safety', value: active.profile.flexibility },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-[#233044] pb-5 space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
          Brawler Knowledge Base
        </h1>
        <p className="text-sm text-[#93A4BD] max-w-[65ch]">
          Understand *why* each Brawler works, which map geometry helps or hurts them, and how to draft around their matchup conditions.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#7588A3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Brawler, role, range, or tactical trait..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] placeholder-[#6B7D99] focus:border-[#E5A93C] focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as RoleId | 'all')}
          className="md:col-span-3 px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none"
        >
          <option value="all">All Roles</option>
          {ROLE_LIST.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as GameModeId | 'all')}
          className="md:col-span-3 px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none"
        >
          <option value="all">All Modes</option>
          {GAME_MODE_LIST.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Roster List */}
        <div className="lg:col-span-4 rounded-xl bg-[#111826] border border-[#233044] p-3 space-y-1.5 max-h-[700px] overflow-y-auto">
          {filtered.map((b) => {
            const isSelected = active.id === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={`w-full flex items-center justify-between gap-2.5 p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#E5A93C]/12 border-[#E5A93C]'
                    : 'bg-transparent border-transparent hover:bg-[#172133] hover:border-[#233044]'
                }`}
              >
                <BrawlerPortrait brawlerId={b.id} size="sm" showName />
                <span className="text-[11px] text-[#93A4BD] capitalize shrink-0">
                  {b.firstPickSafety}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-xs text-[#93A4BD]">No Brawlers found.</div>
          )}
        </div>

        {/* Detail Sheet */}
        <div className="lg:col-span-8 rounded-xl bg-[#111826] border border-[#233044] p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#233044] pb-5">
            <div className="flex items-center gap-4">
              <BrawlerPortrait brawlerId={active.id} size="lg" />
              <div className="space-y-1">
                <h2 className="font-display text-3xl font-bold text-[#F8FAFC]">{active.name}</h2>
                <div className="text-xs text-[#93A4BD]">
                  {ROLES[active.role].name} · {active.rangeBand} range · {active.damageType} damage ·{' '}
                  <span className="capitalize">
                    First pick: <strong className="text-[#E6ECF5]">{active.firstPickSafety}</strong>
                  </span>
                </div>
                <div className="text-xs text-[#C7D2E3]">
                  Best modes: {active.bestModes.map((m) => GAME_MODES[m].name).join(', ')}
                </div>
              </div>
            </div>
          </div>

          {/* Qualitative Tactical Profile Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
            {profileBars.map((p) => (
              <div key={p.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#93A4BD]">{p.label}</span>
                  <span className="font-mono tabular-nums text-[#E6ECF5]">{p.value}/5</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#0B0F17] overflow-hidden">
                  <div
                    className="h-full bg-[#E5A93C]"
                    style={{ width: `${(p.value / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#0D1320] border border-emerald-500/30 space-y-2">
              <div className="font-semibold text-emerald-300">Core Strengths</div>
              {active.strengths.map((s, i) => (
                <div key={i} className="text-[#D5DFEC] leading-relaxed">• {s}</div>
              ))}
            </div>
            <div className="p-4 rounded-lg bg-[#0D1320] border border-rose-500/30 space-y-2">
              <div className="font-semibold text-rose-300">Key Weaknesses</div>
              {active.weaknesses.map((w, i) => (
                <div key={i} className="text-[#D5DFEC] leading-relaxed">• {w}</div>
              ))}
            </div>
          </div>

          {/* Map Traits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <div className="font-semibold text-[#E6ECF5]">Favored map characteristics</div>
              <div className="text-[#C7D2E3] capitalize">
                {active.favoredMapTraits.map((t) => t.replace('-', ' ')).join(' · ')}
              </div>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-[#E6ECF5]">Vulnerable map characteristics</div>
              <div className="text-[#C7D2E3] capitalize">
                {active.vulnerableMapTraits.map((t) => t.replace('-', ' ')).join(' · ')}
              </div>
            </div>
          </div>

          {/* Matchups */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <div className="font-semibold text-emerald-300">Strong matchups (and why)</div>
              {active.strongMatchups.map((m) => (
                <div key={m.targetId} className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] flex gap-2.5">
                  <BrawlerPortrait brawlerId={m.targetId} size="xs" />
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[#E6ECF5]">
                      vs {BRAWLERS_BY_ID[m.targetId]?.name ?? m.targetId}{' '}
                      <span className="font-normal text-[#93A4BD]">({m.confidence})</span>
                    </div>
                    <div className="text-[#C7D2E3]">{m.reason}</div>
                    <div className="text-[#93A4BD]">Condition: {m.condition}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-rose-300">Weak matchups (and why)</div>
              {active.weakMatchups.map((m) => (
                <div key={m.targetId} className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] flex gap-2.5">
                  <BrawlerPortrait brawlerId={m.targetId} size="xs" />
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[#E6ECF5]">
                      vs {BRAWLERS_BY_ID[m.targetId]?.name ?? m.targetId}{' '}
                      <span className="font-normal text-[#93A4BD]">({m.confidence})</span>
                    </div>
                    <div className="text-[#C7D2E3]">{m.reason}</div>
                    <div className="text-[#93A4BD]">Condition: {m.condition}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Synergies & Mistakes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <div className="font-semibold text-[#FCD34D]">Synergies</div>
              {active.synergies.map((s) => (
                <div key={s.partnerId} className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] flex gap-2.5">
                  <BrawlerPortrait brawlerId={s.partnerId} size="xs" />
                  <div>
                    <div className="font-semibold text-[#E6ECF5]">
                      + {BRAWLERS_BY_ID[s.partnerId]?.name ?? s.partnerId}
                    </div>
                    <div className="text-[#C7D2E3]">{s.reason}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-amber-300">Common drafting mistakes</div>
              <div className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] space-y-1.5">
                {active.commonMistakes.map((m, i) => (
                  <div key={i} className="text-[#C7D2E3] leading-relaxed">• {m}</div>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-[#E5A93C]/10 border border-[#E5A93C]/30 text-[#F3F6FA]">
                <strong>Strategic takeaway: </strong>{active.strategicNotes}
              </div>
            </div>
          </div>

          {/* Transparency */}
          <div className="flex gap-2 items-start text-xs text-[#93A4BD] pt-3 border-t border-[#233044]">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{active.dataNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
