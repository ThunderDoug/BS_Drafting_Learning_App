import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import {
  AppView,
  DifficultyLevel,
  TopicId,
  LaneAssignments,
  PlayerProgress,
  SavedDraft,
} from './types/domain';
import {
  deleteSavedDraft,
  loadProgress,
  recordChallengeAttempt,
  recordKnowledgeCheck,
  recordLessonCompleted,
  recordLessonOpened,
  recordReview,
  recordUnderstanding,
  resetAllProgress,
  saveDraftRecord,
  setPreferredDifficulty,
  ChallengeAttemptInput,
  KnowledgeCheckInput,
} from './engine/storage';
import { HomeView } from './views/HomeView';
import { AcademyView } from './views/AcademyView';
import { SimulatorView } from './views/SimulatorView';
import { ChallengesView } from './views/ChallengesView';
import { AnalysisView } from './views/AnalysisView';
import { EncyclopediaView } from './views/EncyclopediaView';
import { DashboardView } from './views/DashboardView';
import { ReasoningLabView } from './views/ReasoningLabView';

interface AnalysisSeed {
  mapId: string;
  bluePicks: string[];
  redPicks: string[];
  bansBlue?: string[];
  bansRed?: string[];
  laneAssignments?: LaneAssignments;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'academy', label: 'Academy' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'encyclopedia', label: 'Encyclopedia' },
  { id: 'reasoning', label: 'Reasoning Lab' },
];

export function App() {
  const [view, setView] = useState<AppView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [academyModuleId, setAcademyModuleId] = useState<string | null>(null);
  const [analysisSeed, setAnalysisSeed] = useState<AnalysisSeed | null>(null);
  const [reasoningContext, setReasoningContext] = useState<{ moduleId?: string; review: boolean }>({ review: false });

  const navigate = (nextView: AppView, opts?: { moduleId?: string; review?: boolean }) => {
    setView(nextView);
    setAcademyModuleId(nextView === 'academy' ? opts?.moduleId ?? null : null);
    if (nextView === 'reasoning') setReasoningContext({ moduleId: opts?.moduleId, review: opts?.review ?? false });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteModule = (moduleId: string) => {
    setProgress((prev) => recordLessonCompleted(prev, moduleId));
  };

  const handleOpenModule = (moduleId: string) => {
    setProgress((prev) => recordLessonOpened(prev, moduleId));
  };

  const handleRecordKnowledgeCheck = (input: KnowledgeCheckInput) => {
    setProgress((prev) => recordKnowledgeCheck(prev, input));
  };

  const handleRecordAttempt = (attempt: ChallengeAttemptInput) => {
    setProgress((prev) => recordChallengeAttempt(prev, attempt));
  };

  const handleRecordUnderstanding = (input: { moduleId: string; topicId: TopicId; score: number; timestamp?: string }) => {
    setProgress((prev) => recordUnderstanding(prev, input));
  };

  const handleRecordReview = (input: { moduleId: string; topicId: TopicId; score: number; outcome: 'strong' | 'viable' | 'weak'; attemptedAt?: string }) => {
    setProgress((prev) => recordReview(prev, input));
  };

  const handleSaveDraft = (draft: Omit<SavedDraft, 'id' | 'createdAt'>) => {
    setProgress((prev) => saveDraftRecord(prev, draft));
  };

  const handleDeleteDraft = (draftId: string) => {
    setProgress((prev) => deleteSavedDraft(prev, draftId));
  };

  const handleAnalyzeDraft = (seed: AnalysisSeed) => {
    setAnalysisSeed(seed);
    setView('analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeDifficulty = (difficulty: DifficultyLevel) => {
    setProgress((prev) => setPreferredDifficulty(prev, difficulty));
  };

  const handleReset = () => {
    setProgress(resetAllProgress());
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-[#E6ECF5] flex flex-col">
      {/* Top Bar Contract: 1-line brand wordmark — 5 nav links — 1 primary action */}
      <header className="sticky top-0 z-40 h-14 bg-[#0B0F17]/95 backdrop-blur-sm border-b border-[#233044]">
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-xl font-bold tracking-wide text-[#F8FAFC] hover:text-[#FCD34D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Drafting Academy
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#E5A93C] text-[#F8FAFC]'
                      : 'border-transparent text-[#93A4BD] hover:text-[#E6ECF5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Dashboard) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className={`hidden md:inline-flex px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'dashboard'
                  ? 'bg-[#E5A93C] text-[#0B0F17]'
                  : 'bg-[#161F31] hover:bg-[#1E2A40] border border-[#2C3E5C] text-[#E6ECF5]'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-[#C7D2E3] hover:bg-[#161F31] cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0E1522] border-b border-[#233044] px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  view === item.id
                    ? 'bg-[#E5A93C]/15 text-[#FCD34D]'
                    : 'text-[#C7D2E3] hover:bg-[#161F31]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                view === 'dashboard'
                  ? 'bg-[#E5A93C] text-[#0B0F17]'
                  : 'text-[#E6ECF5] bg-[#161F31]'
              }`}
            >
              Dashboard
            </button>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {view === 'home' && <HomeView progress={progress} onNavigate={navigate} />}
        {view === 'academy' && (
          <AcademyView
            key={academyModuleId ?? 'list'}
            progress={progress}
            initialModuleId={academyModuleId}
            onOpenModule={handleOpenModule}
            onCompleteModule={handleCompleteModule}
            onRecordKnowledgeCheck={handleRecordKnowledgeCheck}
            onOpenReasoningLab={(moduleId) => navigate('reasoning', { moduleId })}
          />
        )}
        {view === 'simulator' && (
          <SimulatorView onSaveDraft={handleSaveDraft} onAnalyzeDraft={handleAnalyzeDraft} />
        )}
        {view === 'challenges' && <ChallengesView onRecordAttempt={handleRecordAttempt} />}
        {view === 'analysis' && (
          <AnalysisView
            key={analysisSeed ? `${analysisSeed.mapId}-${analysisSeed.bluePicks.join(',')}-${analysisSeed.redPicks.join(',')}-${JSON.stringify(analysisSeed.laneAssignments ?? {})}` : 'default'}
            initialDraft={analysisSeed}
          />
        )}
        {view === 'encyclopedia' && <EncyclopediaView />}
        {view === 'reasoning' && (
          <ReasoningLabView
            key={`${reasoningContext.moduleId ?? 'all'}-${reasoningContext.review}`}
            progress={progress}
            initialModuleId={reasoningContext.moduleId}
            initialReviewMode={reasoningContext.review}
            onRecordAttempt={handleRecordAttempt}
            onRecordUnderstanding={handleRecordUnderstanding}
            onRecordReview={handleRecordReview}
            onClose={() => navigate('dashboard')}
          />
        )}
        {view === 'dashboard' && (
          <DashboardView
            progress={progress}
            onChangeDifficulty={handleChangeDifficulty}
            onOpenModule={(moduleId) => navigate('academy', { moduleId })}
            onLoadDraftToAnalysis={(draft) =>
              handleAnalyzeDraft({
                mapId: draft.mapId,
                bluePicks: draft.bluePicks,
                redPicks: draft.redPicks,
                bansBlue: draft.bansBlue,
                bansRed: draft.bansRed,
                laneAssignments: draft.laneAssignments,
              })
            }
            onDeleteDraft={handleDeleteDraft}
            onResetProgress={handleReset}
            onNavigate={navigate}
            onOpenReasoningLab={(moduleId, review) => navigate('reasoning', { moduleId, review })}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1D283D] py-6 px-4 sm:px-6 mt-auto">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#7D90AB]">
          <span>Brawl Stars Drafting Academy · Local progress saved automatically in your browser</span>
          <span>Qualitative strategy reference; balance updates may shift exact matchups</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
