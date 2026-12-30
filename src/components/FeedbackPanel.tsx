import React from 'react';
import { CheckCircle2, AlertTriangle, Info, Lightbulb, Compass } from 'lucide-react';
import { StructuredFeedback } from '../types/domain';

interface FeedbackPanelProps {
  feedback: StructuredFeedback;
  title?: string;
}

const OUTCOME_STYLE = {
  strong: {
    label: 'Strong Reasoning',
    text: 'text-emerald-300',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/25',
    Icon: CheckCircle2,
  },
  viable: {
    label: 'Viable Alternative',
    text: 'text-sky-300',
    border: 'border-sky-500/40',
    bg: 'bg-sky-950/25',
    Icon: Info,
  },
  mixed: {
    label: 'Conditional Trade-Off',
    text: 'text-amber-300',
    border: 'border-amber-500/40',
    bg: 'bg-amber-950/25',
    Icon: AlertTriangle,
  },
  weak: {
    label: 'Strategic Vulnerability',
    text: 'text-rose-300',
    border: 'border-rose-500/40',
    bg: 'bg-rose-950/25',
    Icon: AlertTriangle,
  },
};

export const FeedbackPanel: React.FC<FeedbackPanelProps> = ({ feedback, title = 'Drafting Debrief' }) => {
  const style = OUTCOME_STYLE[feedback.outcome];
  const OutcomeIcon = style.Icon;

  return (
    <div className={`rounded-xl border ${style.border} ${style.bg} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-[#233044]/70">
        <div className="flex items-center gap-2">
          <OutcomeIcon className={`w-4 h-4 ${style.text} shrink-0`} />
          <h4 className="font-display text-lg font-semibold tracking-wide text-[#E6ECF5]">{title}</h4>
        </div>
        <span className={`text-xs font-semibold tracking-wide ${style.text}`}>{style.label}</span>
      </div>

      <div className="p-5 space-y-5 text-sm">
        {/* 1. Your decision */}
        <div>
          <div className="text-xs font-medium text-[#93A4BD] mb-1">1. Your decision</div>
          <p className="text-[#E6ECF5] font-medium leading-relaxed">{feedback.yourDecision}</p>
        </div>

        {/* 2 & 3 side-by-side on wider viewports */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg bg-[#0D1320]/75 border border-[#233044] p-4">
            <div className="text-xs font-medium text-emerald-300 mb-2">2. What you identified correctly</div>
            <ul className="space-y-1.5 text-xs text-[#D5DFEC] leading-relaxed">
              {feedback.identifiedCorrectly.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-emerald-400 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-[#0D1320]/75 border border-[#233044] p-4">
            <div className="text-xs font-medium text-amber-300 mb-2">3. What you overlooked</div>
            <ul className="space-y-1.5 text-xs text-[#D5DFEC] leading-relaxed">
              {feedback.overlooked.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-amber-400 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4. Why it matters */}
        <div>
          <div className="text-xs font-medium text-[#93A4BD] mb-1">4. Why it matters</div>
          <p className="text-[#C7D2E3] leading-relaxed">{feedback.whyItMatters}</p>
        </div>

        {/* 5. Alternative decisions */}
        <div>
          <div className="text-xs font-medium text-[#93A4BD] mb-1.5 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#93A4BD]" />
            <span>5. Alternative decisions</span>
          </div>
          <ul className="space-y-1 text-xs text-[#C7D2E3] leading-relaxed">
            {feedback.alternativeDecisions.map((alt, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-[#60A5FA] shrink-0">→</span>
                <span>{alt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 6. General lesson */}
        <div className="rounded-lg bg-[#E5A93C]/10 border border-[#E5A93C]/35 p-4 flex gap-3 items-start">
          <Lightbulb className="w-4 h-4 text-[#E5A93C] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-semibold text-[#FCD34D] mb-0.5">6. General lesson</div>
            <p className="text-sm text-[#F3F6FA] leading-relaxed">{feedback.generalLesson}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
