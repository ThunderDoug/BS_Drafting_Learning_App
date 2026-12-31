import React, { useMemo, useState } from 'react';
import { Search, Info } from 'lucide-react';
import { BRAWLERS } from '../data/brawlers';
import { ROSTER_DATABASE, ROSTER_BY_ID, ROSTER_REFERENCE, isDetailedBrawler } from '../data/roster';
import { GAME_MODE_LIST, GAME_MODES, ROLE_LIST, ROLES } from '../data/taxonomy';
import { GameModeId, RoleId, RosterDatabaseEntry } from '../types/domain';
import { BrawlerPortrait } from '../components/BrawlerPortrait';

function ReferencePortrait({ entry, large = false }: { entry: RosterDatabaseEntry; large?: boolean }) {
  return (
    <div
      className={`${large ? 'w-20 h-20 text-lg' : 'w-12 h-12 text-xs'} rounded-lg bg-[#161F30] border border-dashed border-[#2B3A52] flex items-center justify-center text-[#7D90AB] font-mono shrink-0`}
      title={`${entry.name}: tactical data unverified`}
      aria-label={`${entry.name} portrait unavailable`}
    >
      {entry.initials}
    </div>
  );
}

export const EncyclopediaView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleId | 'all'>('all');
  const [modeFilter, setModeFilter] = useState<GameModeId | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(BRAWLERS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROSTER_DATABASE.filter((entry) => {
      const detailed = isDetailedBrawler(entry);
      if (roleFilter !== 'all' && (!detailed || entry.role !== roleFilter)) return false;
      if (
        modeFilter !== 'all' &&
        (!detailed || (!entry.bestModes.includes(modeFilter) && !entry.viableModes.includes(modeFilter)))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        (detailed && ROLES[entry.role].name.toLowerCase().includes(q)) ||
        (detailed && entry.strengths.some((s) => s.toLowerCase().includes(q))) ||
        (detailed && entry.rangeBand.toLowerCase().includes(q))
      );
    });
  }, [query, roleFilter, modeFilter]);

  const active = ROSTER_BY_ID[selectedId] ?? filtered[0] ?? ROSTER_DATABASE[0];
  const detailedActive = isDetailedBrawler(active) ? active : null;
  const profileBars = detailedActive
    ? [
        { label: 'Range', value: detailedActive.profile.range },
        { label: 'Mobility', value: detailedActive.profile.mobility },
        { label: 'Survivability', value: detailedActive.profile.survivability },
        { label: 'Burst Damage', value: detailedActive.profile.burstDamage },
        { label: 'Sustained DPS', value: detailedActive.profile.sustainedDps },
        { label: 'Control Potential', value: detailedActive.profile.control },
        { label: 'Wall Break', value: detailedActive.profile.wallBreak },
        { label: 'Bush Scouting', value: detailedActive.profile.bushScout },
        { label: 'Anti-Tank', value: detailedActive.profile.antiTank },
        { label: 'Early-Pick Safety', value: detailedActive.profile.flexibility },
      ]
    : [];

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-[#233044] pb-5 space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">Brawler Knowledge Base</h1>
        <p className="text-sm text-[#93A4BD] max-w-[75ch]">
          {ROSTER_DATABASE.length} roster entries · {BRAWLERS.length} detailed tactical profiles · {ROSTER_REFERENCE.length} community references.
          Unverified entries preserve unknown values and are never used to generate draft scores.
        </p>
      </div>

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
          aria-label="Filter by role"
        >
          <option value="all">All Roles</option>
          {ROLE_LIST.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as GameModeId | 'all')}
          className="md:col-span-3 px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none"
          aria-label="Filter by game mode"
        >
          <option value="all">All Modes</option>
          {GAME_MODE_LIST.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 rounded-xl bg-[#111826] border border-[#233044] p-3 space-y-1.5 max-h-[700px] overflow-y-auto">
          {filtered.map((entry) => {
            const detailed = isDetailedBrawler(entry);
            const isSelected = active.id === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedId(entry.id)}
                className={`w-full flex items-center justify-between gap-2.5 p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#E5A93C]/12 border-[#E5A93C]' : 'bg-transparent border-transparent hover:bg-[#172133] hover:border-[#233044]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {detailed ? <BrawlerPortrait brawlerId={entry.id} size="sm" showName /> : <ReferencePortrait entry={entry} />}
                  {!detailed && <span className="text-sm font-semibold text-[#E6ECF5] truncate">{entry.name}</span>}
                </div>
                <span className="text-[11px] text-[#93A4BD] capitalize shrink-0">
                  {detailed ? entry.firstPickSafety : 'Unverified'}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && <div className="py-8 text-center text-xs text-[#93A4BD]">No Brawlers found.</div>}
        </div>

        <div className="lg:col-span-8 rounded-xl bg-[#111826] border border-[#233044] p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#233044] pb-5">
            <div className="flex items-center gap-4">
              {detailedActive ? <BrawlerPortrait brawlerId={active.id} size="lg" /> : <ReferencePortrait entry={active} large />}
              <div className="space-y-1">
                <h2 className="font-display text-3xl font-bold text-[#F8FAFC]">{active.name}</h2>
                <div className="text-xs text-[#93A4BD]">
                  {detailedActive
                    ? `${ROLES[detailedActive.role].name} · ${detailedActive.rangeBand} range · ${detailedActive.damageType} damage · First pick: ${detailedActive.firstPickSafety}`
                    : 'Roster reference only · tactical role and kit unverified'}
                </div>
                <div className="text-xs text-[#C7D2E3]">
                  Best modes: {detailedActive ? detailedActive.bestModes.map((m) => GAME_MODES[m].name).join(', ') : 'Unknown'}
                </div>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-md text-[11px] border ${detailedActive ? 'border-amber-500/35 text-amber-300 bg-amber-950/20' : 'border-[#2B3A52] text-[#93A4BD] bg-[#0D1320]'}`}>
              {detailedActive ? `${active.confidenceLevel} confidence · unverified profile` : 'Unknown · do not score'}
            </span>
          </div>

          {detailedActive ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              {profileBars.map((p) => (
                <div key={p.label} className="space-y-1">
                  <div className="flex justify-between text-xs"><span className="text-[#93A4BD]">{p.label}</span><span className="font-mono tabular-nums text-[#E6ECF5]">{p.value}/5</span></div>
                  <div className="h-1.5 rounded-full bg-[#0B0F17] overflow-hidden"><div className="h-full bg-[#E5A93C]" style={{ width: `${(p.value / 5) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#2B3A52] bg-[#0D1320] p-4 text-sm text-[#93A4BD]">
              Attack range, mobility, damage, survivability, control, modes, map fit, counters, synergies, and lane suitability are unknown for this reference entry.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#0D1320] border border-emerald-500/30 space-y-2">
              <div className="font-semibold text-emerald-300">Core Strengths</div>
              {detailedActive ? detailedActive.strengths.map((s, i) => <div key={i} className="text-[#D5DFEC] leading-relaxed">• {s}</div>) : <div className="text-[#93A4BD]">Unknown — not inferred.</div>}
            </div>
            <div className="p-4 rounded-lg bg-[#0D1320] border border-rose-500/30 space-y-2">
              <div className="font-semibold text-rose-300">Key Weaknesses</div>
              {detailedActive ? detailedActive.weaknesses.map((w, i) => <div key={i} className="text-[#D5DFEC] leading-relaxed">• {w}</div>) : <div className="text-[#93A4BD]">Unknown — not inferred.</div>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <div className="font-semibold text-[#E6ECF5]">Favored map characteristics</div>
              <div className="text-[#C7D2E3] capitalize">{detailedActive ? detailedActive.favoredMapTraits.map((t) => t.replace('-', ' ')).join(' · ') : 'Unknown'}</div>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-[#E6ECF5]">Vulnerable map characteristics</div>
              <div className="text-[#C7D2E3] capitalize">{detailedActive ? detailedActive.vulnerableMapTraits.map((t) => t.replace('-', ' ')).join(' · ') : 'Unknown'}</div>
            </div>
          </div>

          {detailedActive ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="font-semibold text-emerald-300">Strong matchups (and why)</div>
                {detailedActive.strongMatchups.map((m) => (
                  <div key={m.targetId} className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] flex gap-2.5">
                    <BrawlerPortrait brawlerId={m.targetId} size="xs" />
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[#E6ECF5]">vs {ROSTER_BY_ID[m.targetId]?.name ?? m.targetId} <span className="font-normal text-[#93A4BD]">({m.confidence})</span></div>
                      <div className="text-[#C7D2E3]">{m.reason}</div>
                      <div className="text-[#93A4BD]">Condition: {m.condition}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="font-semibold text-rose-300">Weak matchups (and why)</div>
                {detailedActive.weakMatchups.map((m) => (
                  <div key={m.targetId} className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] flex gap-2.5">
                    <BrawlerPortrait brawlerId={m.targetId} size="xs" />
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[#E6ECF5]">vs {ROSTER_BY_ID[m.targetId]?.name ?? m.targetId} <span className="font-normal text-[#93A4BD]">({m.confidence})</span></div>
                      <div className="text-[#C7D2E3]">{m.reason}</div>
                      <div className="text-[#93A4BD]">Condition: {m.condition}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <div className="font-semibold text-[#FCD34D]">Synergies</div>
              {detailedActive ? detailedActive.synergies.map((s) => (
                <div key={s.partnerId} className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] flex gap-2.5">
                  <BrawlerPortrait brawlerId={s.partnerId} size="xs" />
                  <div><div className="font-semibold text-[#E6ECF5]">+ {ROSTER_BY_ID[s.partnerId]?.name ?? s.partnerId}</div><div className="text-[#C7D2E3]">{s.reason}</div><div className="text-[#93A4BD] mt-1">Modes: {s.bestModes.map((m) => GAME_MODES[m].name).join(', ')}</div></div>
                </div>
              )) : <div className="text-[#93A4BD]">Unknown — not inferred.</div>}
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-amber-300">Common drafting mistakes</div>
              <div className="p-3 rounded-lg bg-[#0D1320] border border-[#233044] space-y-1.5">
                {detailedActive ? detailedActive.commonMistakes.map((m, i) => <div key={i} className="text-[#D5DFEC] leading-relaxed">• {m}</div>) : <div className="text-[#93A4BD]">Unknown — not inferred.</div>}
              </div>
              {detailedActive && <div className="p-3 rounded-lg bg-[#E5A93C]/10 border border-[#E5A93C]/30 text-[#F3F6FA]"><strong>Strategic takeaway: </strong>{detailedActive.strategicNotes}</div>}
            </div>
          </div>

          {active.entryType === 'reference' && active.evidence && active.evidence.length > 0 && (
            <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 p-3 space-y-2 text-xs">
              <div className="font-semibold text-sky-300">Scoped official evidence</div>
              {active.evidence.map((evidence, index) => (
                <div key={`${evidence.source}-${index}`} className="text-[#C7D2E3] leading-relaxed">
                  <strong>{evidence.scope.replace('-', ' ')} · {evidence.confidence} · {evidence.status}:</strong> {evidence.note}
                  <div className="text-[#93A4BD] mt-1">Source: {evidence.source} · Date: {evidence.date}. This does not verify unknown tactical fields.</div>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2 items-start text-xs text-[#93A4BD] pt-3 border-t border-[#233044]">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {active.dataNote} Source: {active.dataSource} Last verified: {active.lastVerifiedAt ?? 'not verified'} · Confidence: {active.confidenceLevel}.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
