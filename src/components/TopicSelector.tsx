import type { Lang, RoomState, Team } from '../types';
import { getTopicsByCulture } from '../data/topics';
import { UI } from '../data/i18n';
import { CheckCircle2, ArrowLeftRight, Sparkles, Clock } from 'lucide-react';

interface TopicSelectorProps {
  lang: Lang;
  subLang: Lang | null;
  roomState: RoomState;
  myTeam: Team;
  onSelectTopic: (topicId: string) => void;
  onSwapTurn: () => void;
  onSwitchTeam: () => void;
}

export function TopicSelector({
  lang,
  subLang,
  roomState,
  myTeam,
  onSelectTopic,
  onSwapTurn,
  onSwitchTeam,
}: TopicSelectorProps) {
  const t = UI[lang];
  const isMyTurn = roomState.presentingTeam === myTeam;
  const presentingTeam = roomState.presentingTeam;
  const otherTeam: Team = presentingTeam === 'tw' ? 'kr' : 'tw';

  const myCultureTopics = getTopicsByCulture(presentingTeam);
  const completedSet = new Set(roomState.completedTopicIds);
  const unpresented = myCultureTopics.filter((topic) => !completedSet.has(topic.id));
  const completed = myCultureTopics.filter((topic) => completedSet.has(topic.id));

  const otherCultureTopics = getTopicsByCulture(otherTeam);
  const otherHasRemaining = otherCultureTopics.some((topic) => !completedSet.has(topic.id));

  const isTw = presentingTeam === 'tw';

  // Listener Waiting View — centered cleanly in 1 screen
  if (!isMyTurn) {
    return (
      <div className="mx-auto flex h-[calc(100dvh-3rem)] max-w-2xl flex-col items-center justify-center px-4 text-center animate-fade-in">
        <div
          className={`mb-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
            isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
          }`}
        >
          <Clock className="h-3.5 w-3.5 animate-pulse" />
          <span>
            {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[presentingTeam]}
          </span>
        </div>

        <h1 className="text-xl font-bold text-[#22201E] sm:text-2xl">
          {t.waitingForSelectionTitle(t.teamName[presentingTeam])}
        </h1>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#6B655E] sm:text-sm">
          {t.waitingForSelectionDesc(t.teamName[presentingTeam])}
        </p>

        <div className="mt-6 flex items-center gap-1.5">
          {myCultureTopics.map((topic) => {
            const done = completedSet.has(topic.id);
            return (
              <div
                key={topic.id}
                className={`h-2 w-7 rounded-full transition-all ${
                  done ? 'bg-[#1F8A64]' : isTw ? 'bg-[#F3D2CC]' : 'bg-[#CFE0F5]'
                }`}
              />
            );
          })}
        </div>
        <p className="mt-2.5 text-xs font-medium text-[#8A8278]">
          {t.progressLabel(roomState.completedTopicIds.length, 14)}
        </p>

        {/* Direct team-switch shortcut in case a student accidentally picked the wrong team */}
        <button
          type="button"
          onClick={onSwitchTeam}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E6DFD6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5E5851] transition hover:border-[#22201E] hover:text-[#22201E]"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>
            {t.wrongTeamHint} {t.switchTeam} ({myTeam === 'tw' ? t.teamName.kr : t.teamName.tw})
          </span>
        </button>
      </div>
    );
  }

  // Presenter Topic Selection View — Compact, easy to see all 7 topics at a glance!
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3rem)] max-w-6xl flex-col px-3 py-3 sm:px-5 sm:py-4 animate-fade-in">
      {/* Compact Header Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAE4DC] bg-white px-4 py-3 shadow-2xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {t.yourTurnToPresent}
            </span>
            <span className="text-xs font-semibold text-[#7A736A]">
              {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[presentingTeam]} ({unpresented.length}/7)
            </span>
          </div>
          <h1 className="mt-1 text-base font-bold text-[#22201E] sm:text-lg">{t.pickTopicTitle}</h1>
        </div>

        {otherHasRemaining && (
          <button
            type="button"
            onClick={onSwapTurn}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#E6DFD6] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#5E5851] transition hover:bg-white"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{t.swapTurnBeforePick(t.teamName[otherTeam])}</span>
          </button>
        )}
      </div>

      {/* Compact Unpresented Grid (2 cols on mobile, 3-4 cols on desktop so all 7 fit easily!) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {unpresented.map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => onSelectTopic(topic.id)}
            className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md ${
              isTw
                ? 'border-[#EAE4DC] hover:border-[#D9533F]'
                : 'border-[#EAE4DC] hover:border-[#2D63A8]'
            }`}
          >
            <div className="relative aspect-4/3 w-full overflow-hidden bg-[#F5F0E8]">
              <img
                src={topic.image}
                alt={topic.title[lang]}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
              />
              <span
                className={`absolute top-2 left-2 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs ${
                  isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                }`}
              >
                {topic.number}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3">
              <div>
                <h3 className="text-xs leading-snug font-bold text-[#22201E] sm:text-sm">
                  {topic.title[lang]}
                </h3>
                {subLang && (
                  <p className="mt-0.5 truncate text-[10px] text-[#8A8278]">
                    {topic.title[subLang]}
                  </p>
                )}
              </div>
              <div className="mt-2 flex items-center justify-end">
                <span
                  className={`text-[11px] font-bold ${
                    isTw ? 'text-[#D9533F]' : 'text-[#2D63A8]'
                  }`}
                >
                  {t.startThisTopic} →
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Compact Completed Row */}
      {completed.length > 0 && (
        <div className="mt-4">
          <h2 className="mb-2 text-xs font-bold text-[#8A8278]">
            {t.completedSection} ({completed.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {completed.map((topic) => (
              <div
                key={topic.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCEEE7] bg-[#F4FBF7] px-3 py-1 text-xs font-semibold text-[#187051]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {topic.number} {topic.title[lang]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
