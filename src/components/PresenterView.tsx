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
  Lock,
  UserCheck,
} from 'lucide-react';

interface PresenterViewProps {
  lang: Lang;
  subLang: Lang | null;
  roomState: RoomState;
  topic: Topic;
  clientId: string;
  onBackToTopics: () => void;
  onStartQa: () => void;
  onSelectResponder: (responderId: string | null, responderName: string | null) => void;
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
  clientId,
  onBackToTopics,
  onStartQa,
  onSelectResponder,
  onSelectQuestion,
  onClearQuestion,
  onMarkAnswered,
  onEndTopic,
}: PresenterViewProps) {
  const t = UI[lang];
  const [showScriptPeek, setShowScriptPeek] = useState(false);

  const isTw = topic.culture === 'tw';
  const otherTeam: Team = roomState.presentingTeam === 'tw' ? 'kr' : 'tw';

  const remainingAfterThis =
    14 -
    (roomState.completedTopicIds.includes(topic.id)
      ? roomState.completedTopicIds.length
      : roomState.completedTopicIds.length + 1);

  const otherTopicsRemaining = getTopicsByCulture(otherTeam).filter(
    (item) => !roomState.completedTopicIds.includes(item.id)
  ).length;
  const nextPresentingTeam: Team = otherTopicsRemaining > 0 ? otherTeam : roomState.presentingTeam;

  // ===================== PHASE: INTRODUCING (One-screen fit) =====================
  if (roomState.phase === 'introducing') {
    return (
      <div className="mx-auto flex h-[calc(100dvh-3rem)] max-w-6xl flex-col px-3 py-2.5 sm:px-5 sm:py-3 animate-fade-in">
        {/* Compact top strip */}
        <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToTopics}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E6DFD6] bg-white px-2.5 py-1.5 text-xs font-bold text-[#5E5851] transition hover:bg-[#F4EFE8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.backToTopicsBtn}</span>
          </button>

          <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-[#DCEEE7] bg-[#ECF8F3] px-3 py-1 text-[11px] font-semibold text-[#187051]">
            <EyeOff className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.listenerCannotSeeScript}</span>
          </div>
        </div>

        {/* Main area: image + script fit within viewport */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto md:grid-cols-12 md:items-stretch">
          {/* Illustration */}
          <div className="flex flex-col justify-center md:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E6DFD6] bg-white p-2 shadow-xs">
              <div className="relative overflow-hidden rounded-xl bg-[#F5F0E8]">
                <img
                  src={topic.image}
                  alt={topic.title[lang]}
                  className="mx-auto max-h-[26dvh] w-full object-contain md:max-h-[60dvh]"
                />
                <span
                  className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs ${
                    isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                  }`}
                >
                  {isTw ? '🇹🇼' : '🇰🇷'} {topic.number}
                </span>
              </div>
            </div>
          </div>

          {/* Full Presenter Script */}
          <div className="flex min-h-0 flex-col md:col-span-7">
            <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-[#E6DFD6] bg-white p-4 shadow-xs sm:p-5">
              <div className="mb-1 flex items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
                  }`}
                >
                  {t.presenterModeBadge}
                </span>
                <span className="text-[11px] font-semibold text-[#8A8278]">{t.scriptHeading}</span>
              </div>

              <h1 className="text-lg font-bold text-[#22201E] sm:text-xl">
                {topic.number}｜{topic.title[lang]}
              </h1>
              {subLang && (
                <p className="text-xs font-medium text-[#7A736A]">{topic.title[subLang]}</p>
              )}

              <div className="mt-2.5 flex-1 overflow-y-auto rounded-xl bg-[#FAF8F5] p-3.5 sm:p-4">
                <p className="text-base leading-7 font-medium text-[#2A2724] sm:text-lg sm:leading-8">
                  {topic.script[lang]}
                </p>
                {subLang && (
                  <p className="mt-3 border-t border-[#EAE4DC] pt-3 text-xs leading-6 text-[#6B655E] sm:text-sm">
                    {topic.script[subLang]}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA — always visible without scrolling! */}
        <div className="mt-2.5 shrink-0">
          <button
            type="button"
            onClick={onStartQa}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:brightness-105 active:scale-99 ${
              isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
            }`}
          >
            <MessageCircleQuestion className="h-5 w-5" />
            <span>{t.finishIntroBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  // ===================== PHASE: Q&A (All 5 questions + Question-Owner Lock!) =====================
  const activeIdx = roomState.activeQuestionIndex;
  const askedSet = new Set(roomState.askedQuestionIndices);
  const ownerId = roomState.activeQuestionOwnerId;
  const ownerName = roomState.activeQuestionOwnerName || '';
  const ownerOnline = Boolean(
    ownerId && roomState.members[roomState.presentingTeam].some((m) => m.id === ownerId)
  );
  const isLockedByOther = activeIdx !== null && ownerOnline && ownerId !== clientId;
  const isAnyQuestionLocked = activeIdx !== null && ownerOnline;
  const partnerMembers = roomState.members[otherTeam];
  const selectedResponderId = roomState.activeResponderId;

  return (
    <div className="mx-auto flex h-[calc(100dvh-3rem)] max-w-5xl flex-col px-3 py-2.5 sm:px-5 sm:py-3 animate-fade-in">
      {/* Compact Single-Row Topic Header */}
      <div className="mb-2 shrink-0 rounded-2xl border border-[#EAE4DC] bg-white px-3 py-2 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={topic.image}
              alt={topic.title[lang]}
              className="h-10 w-13 shrink-0 rounded-lg border border-[#EAE4DC] object-cover"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isTw ? 'bg-[#FDF1EE] text-[#C84330]' : 'bg-[#EEF4FC] text-[#245391]'
                  }`}
                >
                  {t.qaModeBadge}
                </span>
                <span className="text-[11px] font-semibold text-[#1F8A64]">
                  {t.askedProgress(askedSet.size, topic.questions.length)}
                </span>
              </div>
              <h1 className="truncate text-sm font-bold text-[#22201E] sm:text-base">
                {topic.number}｜{topic.title[lang]}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowScriptPeek((v) => !v)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#E6DFD6] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-bold text-[#5E5851] hover:bg-white"
          >
            {showScriptPeek ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>{t.hideScriptPeek}</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>{t.toggleScriptPeek}</span>
              </>
            )}
          </button>
        </div>

        {showScriptPeek && (
          <div className="mt-2 max-h-28 overflow-y-auto rounded-xl bg-[#FAF8F5] p-2.5 text-xs leading-relaxed text-[#4A4540] animate-fade-in">
            <p>{topic.script[lang]}</p>
            {subLang && (
              <p className="mt-1.5 border-t border-[#EAE4DC] pt-1.5 text-[11px] text-[#7A736A]">
                {topic.script[subLang]}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Assign Responder Bar: Presenter can directly pick which partner student should answer! */}
      {partnerMembers.length > 0 && (
        <div className="mb-1.5 flex shrink-0 items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#EAE4DC] bg-white px-3 py-1.5 shadow-2xs">
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#6B655E]">
            <UserCheck className="h-3.5 w-3.5 text-[#D9533F]" />
            <span>{t.assignResponderLabel}:</span>
          </span>

          <button
            type="button"
            disabled={isLockedByOther}
            onClick={() => onSelectResponder(null, null)}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              selectedResponderId === null
                ? 'bg-[#22201E] text-white'
                : isLockedByOther
                  ? 'cursor-not-allowed bg-[#F5F2EC] text-[#A8A096]'
                  : 'cursor-pointer bg-[#F3EFE9] text-[#5E5851] hover:bg-[#E7E0D6]'
            }`}
          >
            {t.anyoneResponder}
          </button>

          {partnerMembers.map((member) => {
            const isPicked = selectedResponderId === member.id;
            return (
              <button
                key={member.id}
                type="button"
                disabled={isLockedByOther}
                onClick={() => onSelectResponder(member.id, member.name)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  isPicked
                    ? isTw
                      ? 'bg-[#2D63A8] text-white shadow-xs'
                      : 'bg-[#D9533F] text-white shadow-xs'
                    : isLockedByOther
                      ? 'cursor-not-allowed bg-[#F5F2EC] text-[#A8A096]'
                      : 'cursor-pointer bg-[#F5F9FE] text-[#245391] hover:bg-[#E2EEFC]'
                }`}
              >
                {otherTeam === 'kr' ? '🇰🇷' : '🇹🇼'} {member.name}
              </button>
            );
          })}
        </div>
      )}

      {/* 5 Compact Question Cards — locked while any question is active until its owner clicks "Done"! */}
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto py-0.5">
        {topic.questions.map((q, idx) => {
          const isActive = activeIdx === idx;
          const isAsked = askedSet.has(idx);
          const isDisabled = isAnyQuestionLocked && !isActive;

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnyQuestionLocked}
              onClick={() => onSelectQuestion(idx)}
              className={`flex flex-1 items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left transition-all sm:gap-3 sm:px-4 ${
                isActive
                  ? isTw
                    ? 'cursor-default border-[#D9533F] bg-[#FFF5F3] shadow-xs'
                    : 'cursor-default border-[#2D63A8] bg-[#F2F7FF] shadow-xs'
                  : isDisabled
                    ? 'cursor-not-allowed border-[#EFECE6] bg-[#F8F6F2] opacity-55'
                    : isAsked
                      ? 'cursor-pointer border-[#D4EBDF] bg-[#F6FCF8] hover:border-[#9ECDB5]'
                      : 'cursor-pointer border-[#EAE4DC] bg-white hover:border-[#CFC6B9]'
              }`}
            >
              {/* Number / Status Circle */}
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold sm:h-7 sm:w-7 ${
                  isActive
                    ? isTw
                      ? 'bg-[#D9533F] text-white'
                      : 'bg-[#2D63A8] text-white'
                    : isAsked
                      ? 'bg-[#1F8A64] text-white'
                      : 'bg-[#F1ECE4] text-[#5E5851]'
                }`}
              >
                {isAsked && !isActive ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>

              {/* Question Text */}
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-snug font-semibold text-[#22201E] sm:text-[15px]">
                  {q[lang]}
                </p>
                {subLang && (
                  <p className="mt-0.5 text-[11px] leading-snug text-[#7A736A]">{q[subLang]}</p>
                )}
              </div>

              {/* Inline Status Pill */}
              {isActive && (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
                    isTw ? 'bg-[#D9533F]' : 'bg-[#2D63A8]'
                  }`}
                >
                  <Radio className="h-3 w-3 animate-pulse" />
                  <span className="hidden sm:inline">
                    {isLockedByOther && ownerName
                      ? t.askingByBadge(ownerName)
                      : t.askingNowBadge}
                  </span>
                </span>
              )}
              {isAsked && !isActive && (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#ECF8F3] px-2 py-0.5 text-[10px] font-bold text-[#1F8A64]">
                  <CheckCircle2 className="h-3 w-3" />
                  <span className="hidden sm:inline">{t.askedBadge}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sticky Bottom Control Bar — Locked for other teammates while question owner is presenting! */}
      <div className="mt-2 shrink-0 rounded-2xl border border-[#EAE4DC] bg-white p-2 shadow-xs">
        {activeIdx !== null ? (
          isLockedByOther ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-[#F3DFC1] bg-[#FFF9EE] px-4 py-3 text-center text-xs font-bold text-[#9A5B13] sm:text-sm">
              <Lock className="h-4 w-4 shrink-0" />
              <span>{t.lockedByTeammateBanner(ownerName || '...', activeIdx + 1)}</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#187051]">
                <Radio className="h-3 w-3 shrink-0 animate-pulse text-[#D9533F]" />
                <span className="truncate">{t.pushedToPartnerNotice(activeIdx + 1)}</span>
              </div>

              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-1.5 sm:flex-1">
                  <button
                    type="button"
                    onClick={onClearQuestion}
                    title={t.hideQuestionBtn}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-2.5 text-xs font-bold text-[#5E5851] hover:bg-[#F0EAE2]"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>{t.hideQuestionBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onMarkAnswered}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F8A64] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#197554] active:scale-99"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      {t.markAnsweredBtn} (#{activeIdx + 1})
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onEndTopic}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#22201E] bg-[#22201E] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#3A3734] sm:py-2.5 sm:text-sm"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {remainingAfterThis === 0
                      ? t.endTopicFinishBtn
                      : t.endTopicAndSwapBtn(t.teamName[nextPresentingTeam])}
                  </span>
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="px-1 text-center text-[11px] font-medium text-[#7A736A] sm:text-left sm:text-xs">
              {t.qaInstruction}
            </span>
            <button
              type="button"
              onClick={onEndTopic}
              className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#22201E] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#3A3734] sm:w-auto"
            >
              <ArrowRightLeft className="h-4 w-4 shrink-0" />
              <span>
                {remainingAfterThis === 0
                  ? t.endTopicFinishBtn
                  : t.endTopicAndSwapBtn(t.teamName[nextPresentingTeam])}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
