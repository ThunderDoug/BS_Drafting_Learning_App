import React from 'react';
import { Trash2, ArrowRight, RotateCcw } from 'lucide-react';
import { LEARNING_MODULES } from '../data/modules';
import { DIFFICULTY_META, GAME_MODES } from '../data/taxonomy';
import { MAPS_BY_ID } from '../data/maps';
import {
  computeTopicDiagnostics,
  getRecommendedModuleIds,
  getRecurringMistakes,
} from '../engine/storage';
import { AppView, DifficultyLevel, PlayerProgress, SavedDraft } from '../types/domain';
import { BrawlerPortrait } from '../components/BrawlerPortrait';

interface DashboardViewProps {
  progress: PlayerProgress;
  onChangeDifficulty: (d: DifficultyLevel) => void;
  onOpenModule: (moduleId: string) => void;
  onLoadDraftToAnalysis: (draft: SavedDraft) => void;
  onDeleteDraft: (draftId: string) => void;
  onResetProgress: () => void;
  onNavigate: (view: AppView) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onChangeDifficulty,
  onOpenModule,
  onLoadDraftToAnalysis,
  onDeleteDraft,
  onResetProgress,
  onNavigate,
}) => {
  const diagnostics = computeTopicDiagnostics(progress);
  const mistakes = getRecurringMistakes(progress);
  const recommended = getRecommendedModuleIds(progress);

  const totalAttempts = progress.attempts.length;
  const strongCount = progress.attempts.filter((a) => a.outcome === 'strong').length;
  const viableCount = progress.attempts.filter((a) => a.outcome === 'viable').length;
  const weightedAccuracy = totalAttempts
    ? Math.round(((strongCount + viableCount * 0.8) / totalAttempts) * 100)
    : null;

  const strengths = diagnostics.filter((d) => d.attempts > 0 && d.weightedAccuracy >= 75);
  const chronological = [...progress.attempts].reverse().slice(-14);

  const [confirmingReset, setConfirmingReset] = React.useState(false);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#233044] pb-5">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Player Dashboard
          </h1>
          <p className="text-sm text-[#93A4BD]">
            Track module completion, topic-level reasoning quality, recurring mistakes, and saved drafts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={progress.preferredDifficulty}
            onChange={(e) => onChangeDifficulty(e.target.value as DifficultyLevel)}
            className="px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-xs font-medium text-[#E6ECF5]"
            aria-label="Preferred difficulty"
          >
            {(Object.keys(DIFFICULTY_META) as DifficultyLevel[]).map((lvl) => (
              <option key={lvl} value={lvl}>
                Target: {DIFFICULTY_META[lvl].label}
              </option>
            ))}
          </select>
          {confirmingReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmingReset(false);
                }}
                className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-xs text-[#C7D2E3] cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-xs text-[#93A4BD] hover:text-rose-300 hover:border-rose-500/40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Data
            </button>
          )}
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#111826] border border-[#233044]">
          <div className="text-xs text-[#93A4BD]">Module completion</div>
          <div className="font-mono text-3xl font-semibold text-[#F8FAFC] tabular-nums mt-1">
            {progress.completedModuleIds.length}/{LEARNING_MODULES.length}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[#111826] border border-[#233044]">
          <div className="text-xs text-[#93A4BD]">Training attempts</div>
          <div className="font-mono text-3xl font-semibold text-[#F8FAFC] tabular-nums mt-1">
            {totalAttempts}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[#111826] border border-[#233044]">
          <div className="text-xs text-[#93A4BD]">Reasoning quality</div>
          <div className="font-mono text-3xl font-semibold text-[#E5A93C] tabular-nums mt-1">
            {weightedAccuracy !== null ? `${weightedAccuracy}%` : '--'}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[#111826] border border-[#233044]">
          <div className="text-xs text-[#93A4BD]">Saved drafts</div>
          <div className="font-mono text-3xl font-semibold text-[#F8FAFC] tabular-nums mt-1">
            {progress.savedDrafts.length}
          </div>
        </div>
      </div>

      {/* Topic Diagnostics & Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">Performance by Topic</h2>
          <div className="space-y-3.5">
            {diagnostics.map((d) => (
              <div key={d.topic} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[#E6ECF5]">{d.label}</span>
                  <span className="font-mono tabular-nums text-[#93A4BD]">
                    {d.attempts > 0 ? `${d.weightedAccuracy}% (${d.attempts} drills)` : 'No drills yet'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#0B0F17] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      d.attempts === 0
                        ? 'bg-[#233044]'
                        : d.weightedAccuracy >= 75
                        ? 'bg-emerald-500'
                        : d.weightedAccuracy >= 50
                        ? 'bg-[#E5A93C]'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: d.attempts > 0 ? `${d.weightedAccuracy}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Improvement over time */}
          <div className="rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#E6ECF5]">Recent Decision Trend</h2>
            {chronological.length ? (
              <div className="flex items-end gap-1.5 h-20 pt-2">
                {chronological.map((att) => {
                  const h = att.outcome === 'strong' ? '100%' : att.outcome === 'viable' ? '75%' : '26%';
                  const col =
                    att.outcome === 'strong'
                      ? 'bg-emerald-500'
                      : att.outcome === 'viable'
                      ? 'bg-sky-400'
                      : 'bg-rose-500';
                  return (
                    <div
                      key={att.id}
                      className={`flex-1 rounded-t ${col}`}
                      style={{ height: h }}
                      title={`${att.summary} (${att.outcome})`}
                    />
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#93A4BD] leading-relaxed">
                Complete a few Training Challenges to chart decision quality across sessions.
              </p>
            )}
            <div className="flex gap-4 text-[11px] text-[#93A4BD]">
              <span>Green: Strong</span>
              <span>Blue: Viable</span>
              <span>Red: Vulnerable</span>
            </div>
          </div>

          {/* Strengths & Recurring Mistakes */}
          <div className="rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-4 text-xs">
            <div>
              <div className="font-semibold text-emerald-300 mb-1.5">Demonstrated strengths</div>
              {strengths.length ? (
                <div className="text-[#D5DFEC]">{strengths.map((s) => s.label).join(' · ')}</div>
              ) : (
                <div className="text-[#93A4BD]">Log more drills to surface consistent topic strengths.</div>
              )}
            </div>
            <div className="pt-3 border-t border-[#233044]">
              <div className="font-semibold text-rose-300 mb-1.5">Recurring mistakes</div>
              {mistakes.length ? (
                <ul className="space-y-1 text-[#D5DFEC]">
                  {mistakes.map((m) => (
                    <li key={m.tag} className="flex justify-between">
                      <span>{m.tag}</span>
                      <span className="font-mono tabular-nums text-[#93A4BD]">×{m.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-[#93A4BD]">No recurring mistake patterns flagged yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Next Modules */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">
          Recommended Learning Focus
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommended.map((rec) => {
            const mod = LEARNING_MODULES.find((m) => m.id === rec.moduleId);
            if (!mod) return null;
            return (
              <button
                key={rec.moduleId}
                type="button"
                onClick={() => onOpenModule(mod.id)}
                className="text-left p-4 rounded-xl bg-[#111826] border border-[#233044] hover:border-[#E5A93C]/60 transition-colors cursor-pointer space-y-2"
              >
                <div className="text-xs text-[#E5A93C]">Module {mod.number} · {mod.difficulty}</div>
                <div className="font-display text-lg font-semibold text-[#E6ECF5]">{mod.title}</div>
                <div className="text-xs text-[#93A4BD] leading-relaxed">{rec.reason}</div>
                <div className="inline-flex items-center gap-1 text-xs font-medium text-[#60A5FA] pt-1">
                  Open module <ArrowRight className="w-3 h-3" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Saved Drafts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">Saved Drafts</h2>
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="text-xs text-[#E5A93C] hover:underline cursor-pointer"
          >
            Create in Simulator
          </button>
        </div>

        {progress.savedDrafts.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {progress.savedDrafts.map((d) => {
              const map = MAPS_BY_ID[d.mapId];
              return (
                <div key={d.id} className="p-4 rounded-xl bg-[#111826] border border-[#233044] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[#E6ECF5]">{d.name}</div>
                      <div className="text-xs text-[#93A4BD]">
                        {map ? GAME_MODES[map.modeId].name : d.modeId} ·{' '}
                        {new Date(d.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(d.id)}
                      className="p-1.5 rounded text-[#93A4BD] hover:text-rose-300 cursor-pointer"
                      aria-label="Delete saved draft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex gap-1">
                      {d.bluePicks.map((id) => (
                        <BrawlerPortrait key={id} brawlerId={id} size="xs" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#6B7D99]">vs</span>
                    <div className="flex gap-1">
                      {d.redPicks.map((id) => (
                        <BrawlerPortrait key={id} brawlerId={id} size="xs" />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLoadDraftToAnalysis(d)}
                    className="w-full py-2 rounded-lg bg-[#161F31] hover:bg-[#1F2C44] border border-[#2A3B58] text-xs font-medium text-[#E6ECF5] cursor-pointer"
                  >
                    Open in Draft Analysis
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-[#111826] border border-[#233044] text-sm text-[#93A4BD]">
            No saved drafts yet. Complete a sequence in the Draft Simulator and click Save Draft to revisit it later.
          </div>
        )}
      </section>
    </div>
  );
};
