import React, { useState } from 'react';
import { ModuleDiagramKind } from '../types/domain';

interface ModuleDiagramProps {
  kind: ModuleDiagramKind;
  caption: string;
}

export const ModuleDiagram: React.FC<ModuleDiagramProps> = ({ kind, caption }) => {
  const [selected, setSelected] = useState(0);

  const renderContent = () => {
    switch (kind) {
      case 'draft-loop': {
        const steps = [
          { title: '1. Objective', detail: 'What ends the match? Gems require mid stability; Heist demands safe access; Bounty rewards safe star leads.' },
          { title: '2. Terrain', detail: 'Check sightlines, grass corridors, walls, and breakable cover before looking at role names.' },
          { title: '3. Team Job', detail: 'Identify what your roster still lacks: range, DPS, bush scouting, crowd control, or frontline durability.' },
          { title: '4. Response', detail: 'Pause before locking in: if the opponent still picks after you, who immediately ruins your choice?' },
        ];
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {steps.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setSelected(idx)}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    selected === idx
                      ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#F8FAFC]'
                      : 'bg-[#0D1320] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
                  }`}
                >
                  <div className="text-xs font-semibold">{s.title}</div>
                </button>
              ))}
            </div>
            <div className="p-4 rounded-lg bg-[#0D1320] border border-[#233044] text-sm text-[#D5DFEC]">
              {steps[selected].detail}
            </div>
          </div>
        );
      }

      case 'map-geometry': {
        const profiles = [
          {
            name: 'Long Sightlines',
            up: ['Marksmen (Belle, Piper, Nani)', 'Long-range Supports (Byron)', 'Wall-breakers (Brock)'],
            down: ['Short-range Tanks (Bull, Rosa)', 'Low-reach Damage (Nita, Shelly)'],
          },
          {
            name: 'Dense Bushes',
            up: ['Vision Scouts (Gene, Sandy, Crow)', 'Close Burst (Shelly, Bull, Rosa)', 'Flankers (Leon)'],
            down: ['Immobile low-scout Snipers (Piper, Nani without team vision)'],
          },
          {
            name: 'Heavy Walls',
            up: ['Artillery (Barley, Tick, Sprout)', 'Ricochet & Pierce (Rico, Sandy, Nita)', 'Dives (Mortis)'],
            down: ['Pure straight-line Snipers unless paired with wall-break'],
          },
          {
            name: 'Breakable Cover',
            up: ['Wall-breakers (Brock, Colt, Frank, Shelly)', 'Follow-up Marksmen (Belle)'],
            down: ['Throwers and bounce specialists once key cover disappears'],
          },
        ];
        const p = profiles[selected % profiles.length];
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {profiles.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSelected(idx)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selected === idx
                      ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#FCD34D]'
                      : 'bg-[#0D1320] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30">
                <div className="font-semibold text-emerald-300 mb-1.5">Value rises for</div>
                {p.up.map((u) => (
                  <div key={u} className="text-[#D5DFEC] py-0.5">+ {u}</div>
                ))}
              </div>
              <div className="p-3.5 rounded-lg bg-rose-950/20 border border-rose-500/30">
                <div className="font-semibold text-rose-300 mb-1.5">Risk rises for</div>
                {p.down.map((d) => (
                  <div key={d} className="text-[#D5DFEC] py-0.5">− {d}</div>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'lane-matchup': {
        const lanes = [
          { name: 'Left Flank', desc: 'Duel-heavy side corridor. Winning Left lets you pinch Enemy Mid from a 2v1 cross-angle.' },
          { name: 'Mid Lane', desc: 'Anchor zone holding gems, blue star, or central sightlines. Prefers range, scouting, and low death risk.' },
          { name: 'Right Flank', desc: 'Mirrors Left flank; ideal for stealth pressure, bush control, or lane-swapping into a favorable 1v1.' },
        ];
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {lanes.map((lane, idx) => (
                <button
                  key={lane.name}
                  type="button"
                  onClick={() => setSelected(idx)}
                  className={`py-5 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                    selected === idx
                      ? idx === 1
                        ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#FCD34D]'
                        : 'bg-[#3B82F6]/20 border-[#3B82F6] text-[#93C5FD]'
                      : 'bg-[#0D1320] border-[#233044] text-[#93A4BD]'
                  }`}
                >
                  <div className="text-xs font-semibold">{lane.name}</div>
                </button>
              ))}
            </div>
            <div className="p-3.5 rounded-lg bg-[#0D1320] border border-[#233044] text-xs text-[#D5DFEC]">
              {lanes[selected % 3].desc}
            </div>
          </div>
        );
      }

      case 'comp-triangle': {
        const pillars = [
          { title: 'Pressure & Presence', note: 'Who stands forward to claim gems, capture Hot Zone ticks, or force ammo usage? (Tanks, resilient mids, Bruisers)' },
          { title: 'Control & Vision', note: 'Who denies bushes, chokes, and regrouping routes so enemies cannot walk freely? (Controllers, Artillery, Scouts)' },
          { title: 'Damage & Finisher', note: 'Who actually eliminates high-HP threats or destroys the Heist safe? (Damage Dealers, Marksmen, Assassins)' },
        ];
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {pillars.map((p, idx) => (
              <button
                key={p.title}
                type="button"
                onClick={() => setSelected(idx)}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  selected === idx
                    ? 'bg-[#E5A93C]/12 border-[#E5A93C] text-[#F8FAFC]'
                    : 'bg-[#0D1320] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
                }`}
              >
                <div className="text-xs font-semibold mb-1.5 text-[#E6ECF5]">{p.title}</div>
                <div className="text-xs leading-relaxed text-[#C7D2E3]">{p.note}</div>
              </button>
            ))}
          </div>
        );
      }

      case 'counter-cycle': {
        const nodes = [
          { name: 'Marksmen', beats: 'Outranges Tanks & Controllers on open lanes', losesTo: 'Assassins & wall-protected Throwers' },
          { name: 'Artillery', beats: 'Controls slow Mids & Tanks behind intact walls', losesTo: 'Wall-breakers & agile Assassins' },
          { name: 'Assassins', beats: 'Eliminates isolated Throwers & Marksmen', losesTo: 'Tanks, Shotguns & instant peel' },
          { name: 'Tanks', beats: 'Absorbs Assassin burst & bullies low-DPS utility', losesTo: 'Anti-Tank DPS & sustained kiting' },
          { name: 'Anti-Tank DPS', beats: 'Shreds Tanks & shield pushes', losesTo: 'Outranged by Marksmen or poked by Artillery' },
        ];
        const n = nodes[selected % nodes.length];
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {nodes.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSelected(idx)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                    selected === idx
                      ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#FCD34D]'
                      : 'bg-[#0D1320] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#0D1320] border border-emerald-500/30">
                <div className="text-emerald-300 font-semibold mb-1">Punishes</div>
                <div className="text-[#D5DFEC]">{n.beats}</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0D1320] border border-rose-500/30">
                <div className="text-rose-300 font-semibold mb-1">Punished back by</div>
                <div className="text-[#D5DFEC]">{n.losesTo}</div>
              </div>
            </div>
          </div>
        );
      }

      case 'synergy-web': {
        const combos = [
          { label: 'Enabler + Payoff', ex: 'Gene + Spike / Piper', why: 'Utility pull guarantees clean burst eliminations.' },
          { label: 'Sustain + Frontline', ex: 'Poco + Rosa / Frank', why: 'Healing multiplies shield and raw health uptime.' },
          { label: 'Terrain Match', ex: 'Brock + Belle · Sprout + Rico', why: 'Both partners want the exact same wall state.' },
          { label: 'Anti-Synergy Warning', ex: 'Colt / Brock + Barley / Rico', why: 'Wall destruction ruins cover-dependent teammates.' },
        ];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {combos.map((c, idx) => (
              <div
                key={c.label}
                className={`p-3.5 rounded-lg border text-xs ${
                  idx === 3 ? 'bg-rose-950/20 border-rose-500/35' : 'bg-[#0D1320] border-[#233044]'
                }`}
              >
                <div className={`font-semibold mb-1 ${idx === 3 ? 'text-rose-300' : 'text-[#FCD34D]'}`}>
                  {c.label}
                </div>
                <div className="text-[#E6ECF5] font-medium mb-0.5">{c.ex}</div>
                <div className="text-[#93A4BD]">{c.why}</div>
              </div>
            ))}
          </div>
        );
      }

      case 'snake-order': {
        const turns = [
          { label: '1st (Blue)', risk: 'Low-risk anchor', note: 'Choose a flexible, map-strong pick that stays useful into almost any answer (Belle, Gene, Stu, Max).' },
          { label: '2nd (Red)', risk: 'Safe response', note: 'Contest Blue’s lane or lock a versatile map power pick.' },
          { label: '3rd (Red)', risk: 'Core completion', note: 'Pair synergistically with Pick 2 without creating an obvious shared weakness.' },
          { label: '4th (Blue)', risk: 'Counter + core', note: 'Address Red’s emerging duo while setting up Pick 5.' },
          { label: '5th (Blue)', risk: 'Last-pick guard', note: 'Before locking, ask: what single 6th pick ruins our trio? Close that hole.' },
          { label: '6th (Red)', risk: 'Punish window', note: 'No enemy picks remain—unleash specialists like Mortis, Edgar, Frank, Tick, or Shelly if unpunished.' },
        ];
        const t = turns[selected % turns.length];
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {turns.map((turn, idx) => {
                const isBlue = turn.label.includes('Blue');
                return (
                  <button
                    key={turn.label}
                    type="button"
                    onClick={() => setSelected(idx)}
                    className={`py-2.5 px-2 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                      selected === idx
                        ? isBlue
                          ? 'bg-[#3B82F6]/25 border-[#3B82F6] text-[#BFDBFE]'
                          : 'bg-[#EF4444]/25 border-[#EF4444] text-[#FECACA]'
                        : 'bg-[#0D1320] border-[#233044] text-[#93A4BD]'
                    }`}
                  >
                    {turn.label}
                  </button>
                );
              })}
            </div>
            <div className="p-3.5 rounded-lg bg-[#0D1320] border border-[#233044] text-xs">
              <div className="text-[#FCD34D] font-semibold mb-1">Strategic goal: {t.risk}</div>
              <div className="text-[#D5DFEC]">{t.note}</div>
            </div>
          </div>
        );
      }

      case 'ban-funnel': {
        const categories = [
          { title: 'Map-Warping Threat', ex: 'Banning the #1 sniper on Shooting Star when Red lacks 1st pick.' },
          { title: 'Counter Removal', ex: 'Banning Crow before playing Poco + Tank, or Brock before Artillery.' },
          { title: 'Low-Impact Mistake', ex: 'Banning a weak, off-map annoyance instead of a real counter.' },
        ];
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {categories.map((c, idx) => (
              <div
                key={c.title}
                className={`p-3.5 rounded-lg border ${
                  idx === 2 ? 'bg-rose-950/20 border-rose-500/30' : 'bg-[#0D1320] border-[#233044]'
                }`}
              >
                <div className={`font-semibold mb-1 ${idx === 2 ? 'text-rose-300' : 'text-[#E6ECF5]'}`}>{c.title}</div>
                <div className="text-[#C7D2E3]">{c.ex}</div>
              </div>
            ))}
          </div>
        );
      }

      case 'enemy-read': {
        const reads = [
          { clue: 'Enemy locks Poco + Rosa', plan: 'Pivot to anti-heal (Crow) or AoE tank shred (Emz / Spike / Colette).' },
          { clue: 'Enemy locks Brock + Belle', plan: 'Prepare mobility/dodge (Max / Stu) or shield advance (Buster).' },
          { clue: 'Enemy locks Sprout + Barley', plan: 'Break their walls (Brock / Colt) or dive over cover (Mortis / Edgar).' },
        ];
        return (
          <div className="space-y-2.5 text-xs">
            {reads.map((r) => (
              <div key={r.clue} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-lg bg-[#0D1320] border border-[#233044]">
                <span className="font-semibold text-[#F87171]">{r.clue}</span>
                <span className="text-[#93A4BD] hidden sm:inline">→</span>
                <span className="text-[#D5DFEC]">{r.plan}</span>
              </div>
            ))}
          </div>
        );
      }

      default: {
        const checks = [
          { q: 'Map check', a: 'Are we drafting for the map *after* wall-breakers act?' },
          { q: 'Trade-off check', a: 'What small weakness did we accept, and what larger edge did we buy?' },
          { q: 'Win-condition sentence', a: 'Can every player finish: "We win if we ___ and avoid ___"?' },
        ];
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {checks.map((c) => (
              <div key={c.q} className="p-3.5 rounded-lg bg-[#0D1320] border border-[#233044]">
                <div className="font-semibold text-[#FCD34D] mb-1">{c.q}</div>
                <div className="text-[#D5DFEC]">{c.a}</div>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div className="rounded-xl bg-[#111826] border border-[#233044] p-4 sm:p-5">
      <div className="text-xs font-medium text-[#93A4BD] mb-3">{caption}</div>
      {renderContent()}
    </div>
  );
};
