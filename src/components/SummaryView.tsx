import type { Lang, RoomState } from '../types';
import { getTopicById } from '../data/topics';
import { UI } from '../data/i18n';
import { Heart, Undo2, RotateCcw, CheckCircle2, Sparkles, MessageCircle } from 'lucide-react';

interface SummaryViewProps {
  lang: Lang;
  subLang: Lang | null;
  roomState: RoomState;
  isLeader: boolean;
  onResume: () => void;
  onReset: () => void;
}

export function SummaryView({
  lang,
  subLang,
  roomState,
  isLeader,
  onResume,
  onReset,
}: SummaryViewProps) {
  const t = UI[lang];

  // Collect every topic introduced or discussed today (deduplicated, preserving order)
  const topicIdSet = new Set<string>();
  for (const id of roomState.completedTopicIds) topicIdSet.add(id);
  for (const id of Object.keys(roomState.discussedHistory || {})) topicIdSet.add(id);
  if (roomState.preEndSnapshot?.currentTopicId) {
    topicIdSet.add(roomState.preEndSnapshot.currentTopicId);
  }
  if (roomState.currentTopicId) {
    topicIdSet.add(roomState.currentTopicId);
  }

  const coveredTopics = Array.from(topicIdSet)
    .map((id) => {
      const topic = getTopicById(id);
      if (!topic) return null;
      const askedIndices = roomState.discussedHistory[id] || [];
      return { topic, askedIndices };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalQuestionsDiscussed = coveredTopics.reduce(
    (sum, item) => sum + item.askedIndices.length,
    0
  );

  const canUndo = Boolean(roomState.preEndSnapshot);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 animate-fade-in">
      {/* Warm Celebratory Header Card */}
      <div className="relative overflow-hidden rounded-[2rem] border border-[#F0DFD3] bg-gradient-to-br from-[#FFF9F4] via-white to-[#F4F8FE] p-6 text-center shadow-md sm:p-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#D9533F] via-[#E8915A] to-[#2D63A8] text-white shadow-sm">
          <Heart className="h-8 w-8 fill-white/90" />
        </div>

        <h1 className="text-2xl font-bold text-[#22201E] sm:text-3xl">{t.summaryTitle}</h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#5E5851] sm:text-base">
          {t.summarySubtitle}
        </p>

        {/* Quick stats pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F3D2CC] bg-[#FDF1EE] px-3.5 py-1 text-xs font-bold text-[#C84330]">
            <Sparkles className="h-3.5 w-3.5" />
            {t.summaryTopicsHeading(coveredTopics.length)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CFE0F5] bg-[#EEF4FC] px-3.5 py-1 text-xs font-bold text-[#245391]">
            <MessageCircle className="h-3.5 w-3.5" />
            {t.summaryQuestionsCount(totalQuestionsDiscussed)}
          </span>
        </div>

        {/* Participants Ribbon */}
        {(roomState.members.tw.length > 0 || roomState.members.kr.length > 0) && (
          <div className="mt-5 rounded-2xl border border-[#EFE9E1] bg-white/85 px-4 py-3 text-left">
            <div className="mb-2 text-center text-[11px] font-bold tracking-wide text-[#8A8278] uppercase">
              {t.summaryParticipantsHeading}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {roomState.members.tw.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FDF1EE] px-3 py-1 text-xs font-semibold text-[#C84330]"
                >
                  <span>🇹🇼</span>
                  <span>{m.name}</span>
                </span>
              ))}
              {roomState.members.kr.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FC] px-3 py-1 text-xs font-semibold text-[#245391]"
                >
                  <span>🇰🇷</span>
                  <span>{m.name}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Today's Covered Topics & Discussed Questions */}
      <section className="mt-6 space-y-3">
        <h2 className="px-1 text-sm font-bold text-[#5E5851]">
          {t.summaryTopicsHeading(coveredTopics.length)}
        </h2>

        {coveredTopics.length === 0 ? (
          <div className="rounded-3xl border border-[#EAE4DC] bg-white p-8 text-center text-sm font-medium text-[#7A736A] shadow-xs">
            {t.summaryNoTopicsYet}
          </div>
        ) : (
          <div className="space-y-3">
            {coveredTopics.map(({ topic, askedIndices }) => {
              const isTw = topic.culture === 'tw';
              return (
                <div
                  key={topic.id}
                  className="overflow-hidden rounded-3xl border border-[#EAE4DC] bg-white p-4 shadow-xs sm:p-5"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={topic.image}
                      alt={topic.title[lang]}
                      className="h-14 w-19 shrink-0 rounded-2xl border border-[#EAE4DC] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isTw
                            ? 'bg-[#FDF1EE] text-[#C84330]'
                            : 'bg-[#EEF4FC] text-[#245391]'
                        }`}
                      >
                        {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[topic.culture]} {topic.number}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-[#22201E] sm:text-lg">
                        {topic.title[lang]}
                      </h3>
                      {subLang && (
                        <p className="text-xs text-[#7A736A]">{topic.title[subLang]}</p>
                      )}
                    </div>
                  </div>

                  {/* Discussed Questions List */}
                  <div className="mt-3 border-t border-[#F3EFE9] pt-3">
                    {askedIndices.length > 0 ? (
                      <ul className="space-y-2">
                        {askedIndices.map((qIdx) => {
                          const q = topic.questions[qIdx];
                          if (!q) return null;
                          return (
                            <li
                              key={qIdx}
                              className="flex items-start gap-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs leading-relaxed text-[#3A3632] sm:text-sm"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F8A64]" />
                              <div>
                                <div className="font-medium">{q[lang]}</div>
                                {subLang && (
                                  <div className="mt-0.5 text-xs text-[#7A736A]">{q[subLang]}</div>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-xs font-medium text-[#8A8278]">
                        ✓ {t.summaryIntroOnlyNote}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Warm Footer + Undo / Reset Actions */}
      <div className="mt-6 rounded-3xl border border-[#EAE4DC] bg-white p-5 text-center shadow-xs">
        <p className="text-sm font-semibold text-[#5E5851]">{t.summaryThankYouFooter}</p>

        {isLeader && (
          <div className="mt-4 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            {canUndo && (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#22201E] bg-white px-5 py-3 text-sm font-bold text-[#22201E] transition hover:bg-[#FAF8F5] sm:w-auto"
              >
                <Undo2 className="h-4 w-4" />
                <span>{t.summaryUndoBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.resetThisRoomConfirm)) {
                  onReset();
                }
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#22201E] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#3A3734] sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.resetSessionBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
