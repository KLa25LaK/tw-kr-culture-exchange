import type { Lang, RoomState, Topic } from '../types';
import { UI } from '../data/i18n';
import { MessageCircle, CheckCircle2, Sparkles, Headphones } from 'lucide-react';

interface ListenerViewProps {
  lang: Lang;
  subLang: Lang | null;
  roomState: RoomState;
  topic: Topic;
}

export function ListenerView({ lang, subLang, roomState, topic }: ListenerViewProps) {
  const t = UI[lang];
  const presentingTeam = roomState.presentingTeam;
  const isTw = presentingTeam === 'tw';
  const activeIdx = roomState.activeQuestionIndex;
  const activeQuestion = activeIdx !== null ? topic.questions[activeIdx] : null;
  const askedCount = roomState.askedQuestionIndices.length;

  // ===================== PHASE: INTRODUCING =====================
  // Listener ONLY sees the displayed illustration — NO script!
  if (roomState.phase === 'introducing') {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-5xl flex-col items-center justify-center px-4 py-6 sm:px-6 animate-fade-in">
        {/* Subtle live status pill */}
        <div
          className={`mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold shadow-2xs ${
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

        {/* Pure large illustration card (no script!) */}
        <div className="w-full max-w-4xl overflow-hidden rounded-[2rem] border-2 border-[#EAE4DC] bg-white p-3 shadow-lg sm:p-4">
          <div className="overflow-hidden rounded-[1.5rem] bg-[#F5F0E8]">
            <img
              src={topic.image}
              alt="Cultural illustration"
              className="aspect-4/3 w-full object-cover"
            />
          </div>
        </div>

        <p className="mt-5 text-center text-sm font-medium text-[#7A736A]">
          {t.listenerIntroHint}
        </p>
      </div>
    );
  }

  // ===================== PHASE: Q&A =====================
  return (
    <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-5xl flex-col items-center justify-center px-4 py-6 sm:px-6 animate-fade-in">
      {/* When Presenter selects a question -> Prominent Question Pop-Up Card! */}
      {activeQuestion && activeIdx !== null ? (
        <div className="w-full max-w-4xl space-y-5">
          {/* Top compact illustration strip so context stays alive */}
          <div className="mx-auto flex max-w-xl items-center justify-center gap-4 rounded-2xl border border-[#EAE4DC] bg-white/90 p-2.5 pr-5 shadow-xs">
            <img
              src={topic.image}
              alt={topic.title[lang]}
              className="h-16 w-22 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#8A8278]">
                {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[topic.culture]} · {topic.number}
              </div>
              <div className="truncate text-base font-bold text-[#22201E]">
                {topic.title[lang]}
              </div>
            </div>
          </div>

          {/* Animated Pop-up Question Card */}
          <div
            key={`q-${topic.id}-${activeIdx}`}
            className={`relative overflow-hidden rounded-[2rem] border-2 bg-white p-7 shadow-xl sm:p-10 animate-pop-in ${
              isTw ? 'border-[#D9533F]' : 'border-[#2D63A8]'
            }`}
          >
            {/* Accent top bar */}
            <div
              className={`absolute inset-x-0 top-0 h-2 ${
                isTw
                  ? 'bg-gradient-to-r from-[#D9533F] to-[#F09A6E]'
                  : 'bg-gradient-to-r from-[#2D63A8] to-[#5B9BD5]'
              }`}
            />

            <div className="mb-5 flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-white ${
                  isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t.listenerQuestionEyebrow(activeIdx + 1)}
              </span>

              <span className="text-xs font-semibold text-[#8A8278]">
                {askedCount} / 5
              </span>
            </div>

            <h2 className="text-2xl leading-snug font-bold text-[#1F1D1B] sm:text-3xl sm:leading-snug lg:text-4xl lg:leading-snug">
              {activeQuestion[lang]}
            </h2>

            {subLang && (
              <p className="mt-5 border-t border-[#F0EAE2] pt-4 text-lg leading-relaxed font-medium text-[#6B655E]">
                {activeQuestion[subLang]}
              </p>
            )}

            <div className="mt-7 flex items-center gap-2 rounded-2xl bg-[#FAF8F5] px-4 py-3 text-sm font-medium text-[#6B655E]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#D98B3F]" />
              <span>{t.listenerQuestionHint}</span>
            </div>
          </div>
        </div>
      ) : (
        /* Waiting between questions during Q&A */
        <div className="w-full max-w-3xl space-y-6 text-center">
          {/* Show confirmation banner right after presenter clicks "回答完了" */}
          {roomState.lastAnsweredQuestionIndex !== null && (
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#CBEAD9] bg-[#ECF8F3] px-5 py-2 text-sm font-bold text-[#187051] shadow-2xs animate-pop-in">
              <CheckCircle2 className="h-4 w-4" />
              <span>{t.listenerAnsweredBanner}</span>
            </div>
          )}

          <div className="overflow-hidden rounded-[2rem] border border-[#EAE4DC] bg-white p-3 shadow-md">
            <img
              src={topic.image}
              alt={topic.title[lang]}
              className="aspect-4/3 w-full rounded-[1.5rem] object-cover"
            />
          </div>

          <div className="rounded-3xl border border-[#EAE4DC] bg-white px-6 py-5 shadow-xs">
            <h2 className="text-lg font-bold text-[#22201E] sm:text-xl">
              {t.listenerQaWaitingTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#6B655E]">
              {t.listenerQaWaitingDesc(t.teamName[presentingTeam])}
            </p>

            {/* 5 question progress dots */}
            <div className="mt-4 flex items-center justify-center gap-2">
              {[0, 1, 2, 3, 4].map((idx) => {
                const done = roomState.askedQuestionIndices.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                      done
                        ? 'bg-[#1F8A64] text-white'
                        : 'bg-[#F1ECE4] text-[#948D84]'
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
