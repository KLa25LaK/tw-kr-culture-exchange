import { useState } from 'react';
import type { Lang, RoomState, Team, Topic } from '../types';
import { getTopicsByCulture } from '../data/topics';
import { UI } from '../data/i18n';
import {
  EyeOff,
  ArrowLeft,
  MessageCircleQuestion,
  CheckCircle2,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowRightLeft,
  Radio,
  Undo2,
} from 'lucide-react';

interface PresenterViewProps {
  lang: Lang;
  subLang: Lang | null;
  roomState: RoomState;
  topic: Topic;
  onBackToTopics: () => void;
  onStartQa: () => void;
  onSelectQuestion: (index: number) => void;
  onClearQuestion: () => void;
  onMarkAnswered: () => void;
  onEndTopic: () => void;
}

export function PresenterView({
  lang,
  subLang,
  roomState,
  topic,
  onBackToTopics,
  onStartQa,
  onSelectQuestion,
  onClearQuestion,
  onMarkAnswered,
  onEndTopic,
}: PresenterViewProps) {
  const t = UI[lang];
  const [showScriptPeek, setShowScriptPeek] = useState(false);

  const isTw = topic.culture === 'tw';
  const otherTeam: Team = roomState.presentingTeam === 'tw' ? 'kr' : 'tw';

  // Determine if this is the very last topic overall
  const remainingAfterThis =
    14 -
    (roomState.completedTopicIds.includes(topic.id)
      ? roomState.completedTopicIds.length
      : roomState.completedTopicIds.length + 1);

  const otherTopicsRemaining = getTopicsByCulture(otherTeam).filter(
    (item) => !roomState.completedTopicIds.includes(item.id)
  ).length;
  const nextPresentingTeam: Team = otherTopicsRemaining > 0 ? otherTeam : roomState.presentingTeam;

  // ===================== PHASE: INTRODUCING =====================
  if (roomState.phase === 'introducing') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8 animate-fade-in">
        {/* Top bar inside view */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToTopics}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD6] bg-white px-3.5 py-2 text-xs font-bold text-[#5E5851] transition hover:bg-[#F4EFE8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.backToTopicsBtn}
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCEEE7] bg-[#ECF8F3] px-3.5 py-1.5 text-xs font-semibold text-[#187051]">
            <EyeOff className="h-3.5 w-3.5" />
            <span>{t.listenerCannotSeeScript}</span>
          </div>
        </div>

        {/* Main 2-column Intro Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Illustration preview */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#E6DFD6] bg-white p-2.5 shadow-sm">
              <div className="relative overflow-hidden rounded-2xl bg-[#F5F0E8]">
                <img
                  src={topic.image}
                  alt={topic.title[lang]}
                  className="aspect-4/3 w-full object-cover"
                />
                <span
                  className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold text-white shadow-xs ${
                    isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                  }`}
                >
                  {isTw ? '🇹🇼' : '🇰🇷'} {t.cultureLabel[topic.culture]} {topic.number}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Full Presenter Script */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#E6DFD6] bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-2 flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
                  }`}
                >
                  {t.presenterModeBadge}
                </span>
                <span className="text-xs font-semibold text-[#8A8278]">{t.scriptHeading}</span>
              </div>

              <h1 className="text-2xl font-bold text-[#22201E] sm:text-3xl">
                {topic.number}｜{topic.title[lang]}
              </h1>
              {subLang && (
                <p className="mt-1 text-base font-medium text-[#7A736A]">{topic.title[subLang]}</p>
              )}

              <div className="mt-5 rounded-2xl bg-[#FAF8F5] p-5 sm:p-6">
                <p className="text-lg leading-9 font-medium text-[#2A2724] sm:text-xl sm:leading-9">
                  {topic.script[lang]}
                </p>
                {subLang && (
                  <p className="mt-4 border-t border-[#EAE4DC] pt-4 text-sm leading-7 text-[#6B655E]">
                    {topic.script[subLang]}
                  </p>
                )}
              </div>

              {/* Primary CTA: Finish Intro -> Q&A */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={onStartQa}
                  className={`inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-7 py-4 text-base font-bold text-white shadow-sm transition hover:brightness-105 active:scale-99 ${
                    isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                  }`}
                >
                  <MessageCircleQuestion className="h-5 w-5" />
                  <span>{t.finishIntroBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===================== PHASE: Q&A =====================
  const activeIdx = roomState.activeQuestionIndex;
  const askedSet = new Set(roomState.askedQuestionIndices);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8 animate-fade-in">
      {/* Compact Topic Header */}
      <div className="mb-6 rounded-3xl border border-[#EAE4DC] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={topic.image}
              alt={topic.title[lang]}
              className="h-16 w-22 shrink-0 rounded-2xl border border-[#EAE4DC] object-cover"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
                  }`}
                >
                  {t.qaModeBadge}
                </span>
                <span className="text-xs font-semibold text-[#1F8A64]">
                  {t.askedProgress(askedSet.size, topic.questions.length)}
                </span>
              </div>
              <h1 className="mt-1 text-lg font-bold text-[#22201E] sm:text-xl">
                {topic.number}｜{topic.title[lang]}
              </h1>
              <p className="text-xs text-[#7A736A]">{t.qaInstruction}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowScriptPeek((v) => !v)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-xl border border-[#E6DFD6] bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-[#5E5851] transition hover:bg-white sm:self-center"
          >
            {showScriptPeek ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                {t.hideScriptPeek}
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                {t.toggleScriptPeek}
              </>
            )}
          </button>
        </div>

        {/* Optional collapsible script reference */}
        {showScriptPeek && (
          <div className="mt-4 rounded-2xl bg-[#FAF8F5] p-4 text-sm leading-relaxed text-[#4A4540] animate-fade-in">
            <p>{topic.script[lang]}</p>
            {subLang && (
              <p className="mt-2 border-t border-[#EAE4DC] pt-2 text-xs text-[#7A736A]">
                {topic.script[subLang]}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 5 Clickable Questions */}
      <div className="space-y-3">
        {topic.questions.map((q, idx) => {
          const isActive = activeIdx === idx;
          const isAsked = askedSet.has(idx);

          return (
            <div
              key={idx}
              className={`rounded-3xl border-2 transition-all ${
                isActive
                  ? isTw
                    ? 'border-[#D9533F] bg-[#FFF8F6] shadow-md'
                    : 'border-[#2D63A8] bg-[#F5F9FF] shadow-md'
                  : isAsked
                    ? 'border-[#DCEEE7] bg-[#F9FDFA]'
                    : 'border-[#EAE4DC] bg-white hover:border-[#CFC6B9] hover:shadow-xs'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectQuestion(idx)}
                className="flex w-full cursor-pointer items-start gap-4 p-5 text-left"
              >
                {/* Number circle */}
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
                    isActive
                      ? isTw
                        ? 'bg-[#D9533F] text-white'
                        : 'bg-[#2D63A8] text-white'
                      : isAsked
                        ? 'bg-[#1F8A64] text-white'
                        : 'bg-[#F1ECE4] text-[#5E5851]'
                  }`}
                >
                  {isAsked && !isActive ? <Check className="h-4 w-4" /> : idx + 1}
                </div>

                {/* Question text */}
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#8A8278]">
                      {t.questionLabel(idx + 1)}
                    </span>

                    {isActive && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white ${
                          isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                        }`}
                      >
                        <Radio className="h-3 w-3 animate-pulse" />
                        {t.askingNowBadge}
                      </span>
                    )}

                    {isAsked && !isActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF8F3] px-2.5 py-0.5 text-[11px] font-bold text-[#1F8A64]">
                        <CheckCircle2 className="h-3 w-3" />
                        {t.askedBadge}
                      </span>
                    )}

                    {!isActive && !isAsked && (
                      <span className="text-[11px] font-medium text-[#A19990]">
                        · {t.clickToShowOnPartner}
                      </span>
                    )}
                  </div>

                  <p className="text-base leading-relaxed font-semibold text-[#22201E] sm:text-lg">
                    {q[lang]}
                  </p>
                  {subLang && (
                    <p className="mt-1 text-sm text-[#7A736A]">{q[subLang]}</p>
                  )}
                </div>
              </button>

              {/* Inline Action Bar when this question is currently popped up on Partner's screen */}
              {isActive && (
                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-black/5 px-5 py-3.5 animate-fade-in">
                  <button
                    type="button"
                    onClick={onClearQuestion}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DFD8CE] bg-white px-4 py-2.5 text-xs font-bold text-[#5E5851] transition hover:bg-[#F5F1EB]"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    {t.hideQuestionBtn}
                  </button>

                  <button
                    type="button"
                    onClick={onMarkAnswered}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1F8A64] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#197554] active:scale-99"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t.markAnsweredBtn}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Action Bar: End Topic & Swap Turn */}
      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs sm:flex-row">
        <div className="text-sm font-medium text-[#6B655E]">
          {t.askedProgress(askedSet.size, topic.questions.length)}
        </div>

        <button
          type="button"
          onClick={onEndTopic}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#22201E] px-6 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#3A3734] sm:w-auto"
        >
          <ArrowRightLeft className="h-4 w-4" />
          <span>
            {remainingAfterThis === 0
              ? t.endTopicFinishBtn
              : t.endTopicAndSwapBtn(t.teamName[nextPresentingTeam])}
          </span>
        </button>
      </div>
    </div>
  );
}
