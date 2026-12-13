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
}

export function TopicSelector({
  lang,
  subLang,
  roomState,
  myTeam,
  onSelectTopic,
  onSwapTurn,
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

  // Listener Waiting View
  if (!isMyTurn) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-12 text-center animate-fade-in">
        <div
          className={`mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold ${
            isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
          }`}
        >
          <Clock className="h-3.5 w-3.5 animate-pulse" />
          <span>
            {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[presentingTeam]}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-[#22201E] sm:text-3xl">
          {t.waitingForSelectionTitle(t.teamName[presentingTeam])}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#6B655E] sm:text-base">
          {t.waitingForSelectionDesc(t.teamName[presentingTeam])}
        </p>

        {/* Subtle visual indicator of remaining topics */}
        <div className="mt-8 flex items-center gap-2">
          {myCultureTopics.map((topic) => {
            const done = completedSet.has(topic.id);
            return (
              <div
                key={topic.id}
                className={`h-2.5 w-8 rounded-full transition-all ${
                  done
                    ? 'bg-[#1F8A64]'
                    : isTw
                      ? 'bg-[#F3D2CC]'
                      : 'bg-[#CFE0F5]'
                }`}
              />
            );
          })}
        </div>
        <p className="mt-3 text-xs font-medium text-[#8A8278]">
          {t.progressLabel(roomState.completedTopicIds.length, 14)}
        </p>
      </div>
    );
  }

  // Presenter Topic Selection View
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 animate-fade-in">
      {/* Header banner */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-[#EAE4DC] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.yourTurnToPresent}
            </span>
            <span className="rounded-full bg-[#F3EFE9] px-3 py-1 text-xs font-semibold text-[#6B655E]">
              {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[presentingTeam]}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#22201E] sm:text-3xl">{t.pickTopicTitle}</h1>
          <p className="mt-1.5 text-sm text-[#6B655E]">{t.pickTopicDesc(unpresented.length)}</p>
        </div>

        {otherHasRemaining && (
          <button
            type="button"
            onClick={onSwapTurn}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-2xl border border-[#E6DFD6] bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-[#5E5851] transition hover:border-[#CFC6B9] hover:bg-white sm:self-center"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {t.swapTurnBeforePick(t.teamName[otherTeam])}
          </button>
        )}
      </div>

      {/* Unpresented Topics Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wide text-[#5E5851] uppercase">
            {t.unpresentedSection} ({unpresented.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {unpresented.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTopic(topic.id)}
              className={`group flex cursor-pointer flex-col overflow-hidden rounded-3xl border bg-white text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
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
                  className={`absolute top-3 left-3 rounded-full px-2.5 py-1 font-mono text-xs font-bold text-white shadow-xs ${
                    isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                  }`}
                >
                  {topic.number}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-lg font-bold text-[#22201E] group-hover:text-black">
                    {topic.title[lang]}
                  </h3>
                  {subLang && (
                    <p className="mt-0.5 text-xs font-medium text-[#8A8278]">
                      {topic.title[subLang]}
                    </p>
                  )}
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#7A736A]">
                    {topic.script[lang]}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F3EFE9] pt-3">
                  <span className="text-xs font-medium text-[#8A8278]">5 Q&amp;A</span>
                  <span
                    className={`text-xs font-bold ${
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
      </section>

      {/* Completed Topics Section */}
      {completed.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-sm font-bold tracking-wide text-[#8A8278] uppercase">
            {t.completedSection} ({completed.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {completed.map((topic) => (
              <div
                key={topic.id}
                className="flex items-center gap-3.5 rounded-2xl border border-[#EAE4DC] bg-[#F5F2EC]/80 p-3 opacity-75"
              >
                <img
                  src={topic.image}
                  alt={topic.title[lang]}
                  className="h-14 w-18 shrink-0 rounded-xl object-cover grayscale-30"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1F8A64]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {topic.number} · {t.completedBadge}
                    </span>
                  </div>
                  <div className="truncate text-sm font-semibold text-[#5E5851]">
                    {topic.title[lang]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
