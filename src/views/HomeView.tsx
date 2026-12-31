import React, { useState } from 'react';
import { ArrowRight, BookOpen, GitBranch, Target, BarChart3 } from 'lucide-react';
import { AppView, PlayerProgress } from '../types/domain';
import { LEARNING_MODULES } from '../data/modules';
import { TRAINING_CHALLENGES } from '../data/challenges';
import { BRAWLERS } from '../data/brawlers';
import { CLEAN_MAPS } from '../data/maps';
import heroTacticalArena from '../assets/images/hero_tactical_arena_1798647459025.jpg';
import { computeDecisionQuality, isLessonCompleted } from '../engine/storage';

interface HomeViewProps {
  progress: PlayerProgress;
  onNavigate: (view: AppView, opts?: { moduleId?: string }) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ progress, onNavigate }) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const completedCount = LEARNING_MODULES.filter((module) => isLessonCompleted(progress, module.id)).length;
  const decisionQuality = computeDecisionQuality(progress);
  const accuracy = decisionQuality.weightedAccuracy;

  const pillars = [
    {
      view: 'academy' as AppView,
      icon: BookOpen,
      title: '10-Module Academy',
      meta: `${completedCount} of ${LEARNING_MODULES.length} complete`,
      desc: 'Progressive lessons covering terrain, lanes, roles, counters, synergies, draft order, and bans.',
    },
    {
      view: 'simulator' as AppView,
      icon: GitBranch,
      title: 'Draft Simulator',
      meta: `${CLEAN_MAPS.length} maps · 3 formats`,
      desc: 'Run realistic ban and pick sequences with live debriefs on threats, trade-offs, and punishers.',
    },
    {
      view: 'challenges' as AppView,
      icon: Target,
      title: 'Training Challenges',
      meta: `${TRAINING_CHALLENGES.length} scenarios · 6 formats`,
      desc: 'Practice picks, mistake spotting, counters, team building, strategy pivots, and outcome reads.',
    },
    {
      view: 'analysis' as AppView,
      icon: BarChart3,
      title: 'Draft Analysis',
      meta: `${BRAWLERS.length} Brawlers indexed`,
      desc: 'Evaluate completed 3v3 drafts across 11 tactical dimensions with conditional win conditions.',
    },
  ];

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Banner with measured contrast scrim */}
      <section className="relative rounded-2xl overflow-hidden border border-[#233044] bg-[#0D1320]">
        {!heroImgFailed ? (
          <img
            src={heroTacticalArena}
            alt="Overhead tactical competitive arena schematic"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#111A2B] via-[#0B0F17] to-[#171219]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F17] via-[#0B0F17]/88 to-[#0B0F17]/50" />

        <div className="relative px-6 py-14 sm:px-10 sm:py-20 max-w-3xl">
          <div className="text-xs font-medium text-[#E5A93C] mb-3 tracking-wide">
            Competitive Strategy Training · Transferable Drafting Knowledge
          </div>
          <h1 className="font-display font-bold text-[#F8FAFC] leading-[1.03] tracking-tight text-[clamp(2.5rem,5vw,4.25rem)]">
            Learn How to Read Any Draft, Not Just What to Pick
          </h1>
          <p className="mt-5 text-[15px] sm:text-base text-[#C7D2E3] max-w-[60ch] leading-relaxed">
            Brawl Stars Drafting Academy trains decision-making principles—map interpretation, lane matchups,
            counter-counters, synergy patterns, and snake-draft order—so you stay sharp on unfamiliar maps,
            opponents, and balance updates.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Start Academy</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#161F31]/90 hover:bg-[#1E2A40] border border-[#2E3F5A] text-[#E6ECF5] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Open Draft Simulator</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-column core pillars strip */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.title}
                type="button"
                onClick={() => onNavigate(p.view)}
                className="group text-left p-5 rounded-xl bg-[#111826] border border-[#233044] hover:border-[#E5A93C]/55 transition-colors cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[#93A4BD]">
                    <Icon className="w-5 h-5 text-[#E5A93C]" />
                    <ArrowRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#E6ECF5] tracking-wide">
                      {p.title}
                    </h2>
                    <div className="text-xs text-[#93A4BD] mt-0.5 tabular-nums">{p.meta}</div>
                  </div>
                  <p className="text-xs text-[#B6C3D6] leading-relaxed">{p.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Philosophy & Player Snapshot split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl bg-[#111826] border border-[#233044] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#E6ECF5] tracking-wide">
            Explain Before Recommending
          </h2>
          <p className="text-sm text-[#C7D2E3] leading-relaxed max-w-[65ch]">
            Every exercise in this platform uses a consistent six-part debrief: your decision, what you
            identified correctly, what you overlooked, why it matters, viable alternatives, and a
            transferable lesson. Multiple strategic choices are recognized whenever the trade-offs make sense.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3.5 rounded-lg bg-[#0D1320] border border-[#233044]">
              <div className="font-semibold text-[#E6ECF5] mb-1">No Fake Guarantees</div>
              <div className="text-[#93A4BD] leading-relaxed">
                Analysis focuses on win conditions and terrain leverage—never claiming 100% draft winners.
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#0D1320] border border-[#233044]">
              <div className="font-semibold text-[#E6ECF5] mb-1">Transparent Data</div>
              <div className="text-[#93A4BD] leading-relaxed">
                Qualitative kit profiles are separated from balance-sensitive numbers and clearly labeled.
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#0D1320] border border-[#233044]">
              <div className="font-semibold text-[#E6ECF5] mb-1">Saved Locally</div>
              <div className="text-[#93A4BD] leading-relaxed">
                Completed modules, drills, recurring mistakes, and saved drafts persist across sessions.
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#111826] border border-[#233044] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#E6ECF5] tracking-wide">
                Your Progress Snapshot
              </h2>
              <span className="text-xs text-[#93A4BD] capitalize">{progress.preferredDifficulty} track</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-[#0D1320] border border-[#233044]">
                <div className="font-mono text-2xl font-semibold text-[#E6ECF5] tabular-nums">
                  {completedCount}/{LEARNING_MODULES.length}
                </div>
                <div className="text-[11px] text-[#93A4BD] mt-0.5">Modules done</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0D1320] border border-[#233044]">
                <div className="font-mono text-2xl font-semibold text-[#E6ECF5] tabular-nums">
                  {decisionQuality.attempts}
                </div>
                <div className="text-[11px] text-[#93A4BD] mt-0.5">Drills logged</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0D1320] border border-[#233044]">
                <div className="font-mono text-2xl font-semibold text-[#E5A93C] tabular-nums">
                  {accuracy !== null ? `${accuracy}%` : '--'}
                </div>
                <div className="text-[11px] text-[#93A4BD] mt-0.5">Quality rate</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#192438] hover:bg-[#223049] border border-[#2B3D5B] text-sm font-medium text-[#E6ECF5] transition-colors cursor-pointer whitespace-nowrap"
            >
              Run a Challenge
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2.5 rounded-lg bg-transparent hover:bg-[#192438] border border-[#233044] text-sm font-medium text-[#C7D2E3] transition-colors cursor-pointer whitespace-nowrap"
            >
              Full Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
