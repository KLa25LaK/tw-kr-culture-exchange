import type { Lang, RoomState, Topic } from '../types';
import { UI } from '../data/i18n';
import { MessageCircle, CheckCircle2, Sparkles, Headphones } from 'lucide-react';

interface ListenerViewProps {
  lang: Lang;
  subLang: Lang | null;
  roomState: RoomState;
  topic: Topic;
  clientId: string;
}

export function ListenerView({ lang, subLang, roomState, topic, clientId }: ListenerViewProps) {
  const t = UI[lang];
  const presentingTeam = roomState.presentingTeam;
  const isTw = presentingTeam === 'tw';
  const activeIdx = roomState.activeQuestionIndex;
  const activeQuestion = activeIdx !== null ? topic.questions[activeIdx] : null;
  const askedCount = roomState.askedQuestionIndices.length;
  const responderName = roomState.activeResponderName;
  const isCalledOnMe = Boolean(
    roomState.activeResponderId && roomState.activeResponderId === clientId
  );

  // ===================== PHASE: INTRODUCING (One-Screen Fit — Pure Illustration Only!) =====================
  if (roomState.phase === 'introducing') {
    return (
      <div className="mx-auto flex h-[calc(100dvh-3rem)] max-w-5xl flex-col items-center justify-center gap-3 px-3 py-3 sm:px-5 animate-fade-in">
        {/* Live status badge */}
        <div
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold shadow-2xs ${
            isTw
              ? 'border border-[#F3D2CC] bg-[#FDF1EE] text-[#C84330]'
              : 'border border-[#CFE0F5] bg-[#EEF4FC] text-[#245391]'
          }`}
        >
          <Headphones className="h-3.5 w-3.5" />
          <span>
            {isTw ? '🇹🇼' : '🇰🇷'} {t.listenerIntroBadge(t.teamName[presentingTeam])}
          </span>
        </div>

        {/* Responsive bounded illustration frame — ALWAYS fits 100% on one screen! */}
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          <div className="flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-3xl border-2 border-[#EAE4DC] bg-white p-2 shadow-md sm:p-3">
            <img
              src={topic.image}
              alt="Cultural illustration"
              className="max-h-[66dvh] w-auto max-w-full rounded-2xl object-contain"
            />
          </div>
        </div>

        <p className="shrink-0 text-center text-xs font-medium text-[#7A736A] sm:text-sm">
          {t.listenerIntroHint}
        </p>
      </div>
    );
  }

  // ===================== PHASE: Q&A (One-Screen Fit!) =====================
  return (
    <div className="mx-auto flex h-[calc(100dvh-3rem)] max-w-4xl flex-col items-center justify-center gap-3 px-3 py-3 sm:px-5 animate-fade-in">
      {activeQuestion && activeIdx !== null ? (
        /* Active Question Pop-up — Fits cleanly in 1 viewport! */
        <div className="flex w-full flex-col items-center gap-3">
          {/* Compact context bar */}
          <div className="flex items-center gap-3 rounded-2xl border border-[#EAE4DC] bg-white/95 p-1.5 pr-4 shadow-2xs">
            <img
              src={topic.image}
              alt={topic.title[lang]}
              className="h-11 w-15 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#8A8278]">
                {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[topic.culture]} · {topic.number}
              </div>
              <div className="truncate text-sm font-bold text-[#22201E]">
                {topic.title[lang]}
              </div>
            </div>
          </div>

          {/* Animated Pop-up Question Card */}
          <div
            key={`q-${topic.id}-${activeIdx}`}
            className={`relative w-full overflow-hidden rounded-3xl border-2 bg-white p-5 shadow-lg sm:p-8 animate-pop-in ${
              isTw ? 'border-[#D9533F]' : 'border-[#2D63A8]'
            }`}
          >
            <div
              className={`absolute inset-x-0 top-0 h-1.5 ${
                isTw
                  ? 'bg-gradient-to-r from-[#D9533F] to-[#F09A6E]'
                  : 'bg-gradient-to-r from-[#2D63A8] to-[#5B9BD5]'
              }`}
            />

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white ${
                  isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t.listenerQuestionEyebrow(activeIdx + 1)}
              </span>

              <span className="text-xs font-semibold text-[#8A8278]">{askedCount} / 5</span>
            </div>

            {/* Highlighted callout when presenter specifically selected a student to answer! */}
            {responderName && (
              <div
                className={`mb-3.5 rounded-2xl border-2 px-4 py-2.5 text-sm font-bold animate-pop-in sm:text-base ${
                  isCalledOnMe
                    ? 'border-[#F0A53B] bg-[#FFF7E6] text-[#9E5B08] shadow-xs'
                    : 'border-[#CFE0F5] bg-[#F2F7FE] text-[#245391]'
                }`}
              >
                {isCalledOnMe
                  ? t.listenerCalledOnYou(responderName)
                  : t.listenerCalledOnOther(responderName)}
              </div>
            )}

            <h2 className="text-xl leading-snug font-bold text-[#1F1D1B] sm:text-2xl lg:text-3xl">
              {activeQuestion[lang]}
            </h2>

            {subLang && (
              <p className="mt-3 border-t border-[#F0EAE2] pt-3 text-sm leading-relaxed font-medium text-[#6B655E] sm:text-base">
                {activeQuestion[subLang]}
              </p>
            )}

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-medium text-[#6B655E] sm:text-sm">
              <Sparkles className="h-4 w-4 shrink-0 text-[#D98B3F]" />
              <span>{t.listenerQuestionHint}</span>
            </div>
          </div>
        </div>
      ) : (
        /* Waiting between questions during Q&A — Image + Status Card BOTH fit on one screen! */
        <div className="flex h-full w-full flex-col items-center justify-center gap-3">
          {responderName && (
            <div
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-xs font-bold shadow-2xs animate-pop-in sm:text-sm ${
                isCalledOnMe
                  ? 'border-[#F0A53B] bg-[#FFF7E6] text-[#9E5B08]'
                  : 'border-[#CFE0F5] bg-[#F2F7FE] text-[#245391]'
              }`}
            >
              {isCalledOnMe
                ? t.listenerCalledOnYou(responderName)
                : t.listenerCalledOnOther(responderName)}
            </div>
          )}

          {roomState.lastAnsweredQuestionIndex !== null && (
            <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#CBEAD9] bg-[#ECF8F3] px-4 py-1.5 text-xs font-bold text-[#187051] shadow-2xs animate-pop-in sm:text-sm">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t.listenerAnsweredBanner}</span>
            </div>
          )}

          {/* Bounded illustration so status box below NEVER gets pushed off-screen */}
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <div className="overflow-hidden rounded-3xl border border-[#EAE4DC] bg-white p-2 shadow-sm">
              <img
                src={topic.image}
                alt={topic.title[lang]}
                className="max-h-[44dvh] w-auto max-w-full rounded-2xl object-contain"
              />
            </div>
          </div>

          <div className="w-full max-w-lg shrink-0 rounded-2xl border border-[#EAE4DC] bg-white px-5 py-3.5 text-center shadow-xs">
            <h2 className="text-base font-bold text-[#22201E] sm:text-lg">
              {t.listenerQaWaitingTitle}
            </h2>
            <p className="mt-1 text-xs text-[#6B655E] sm:text-sm">
              {t.listenerQaWaitingDesc(t.teamName[presentingTeam])}
            </p>

            {/* 5 question progress dots */}
            <div className="mt-2.5 flex items-center justify-center gap-2">
              {[0, 1, 2, 3, 4].map((idx) => {
                const done = roomState.askedQuestionIndices.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition ${
                      done ? 'bg-[#1F8A64] text-white' : 'bg-[#F1ECE4] text-[#948D84]'
                    }`}
                  >
                    {done ? '✓' : idx + 1}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
