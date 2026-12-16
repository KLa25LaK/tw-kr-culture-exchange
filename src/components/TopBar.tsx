import { useState } from 'react';
import type { Lang, RoomState, Team } from '../types';
import type { ConnectionStatus } from '../hooks/useRoomFirebase';
import { LANG_LABELS, UI } from '../data/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import {
  Check,
  Copy,
  LogOut,
  Users,
  Wifi,
  WifiOff,
  ArrowLeftRight,
  X,
  Subtitles,
  RotateCcw,
  Crown,
  UserX,
  Flag,
} from 'lucide-react';

interface TopBarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  subLang: Lang | null;
  onSubLangChange: (lang: Lang | null) => void;
  roomState: RoomState;
  myTeam: Team;
  clientId: string;
  status: ConnectionStatus;
  onSwitchTeam: () => void;
  onClaimLeader: () => void;
  onKickMember: (memberId: string, memberTeam: Team) => void;
  onEndSession: () => void;
  onResetRoom: () => void;
  onLeave: () => void;
}

export function TopBar({
  lang,
  onLangChange,
  subLang,
  onSubLangChange,
  roomState,
  myTeam,
  clientId,
  status,
  onSwitchTeam,
  onClaimLeader,
  onKickMember,
  onEndSession,
  onResetRoom,
  onLeave,
}: TopBarProps) {
  const t = UI[lang];
  const isHiddenCode = new URLSearchParams(window.location.search).get('hideRoomCode') === '1';
  const formatRoomLabel = (code: string): string => {
    if (isHiddenCode) return 'TEST';
    const officialMatch = /^ROOM(1[0-6]|[1-9])$/.exec(code);
    if (officialMatch) return t.officialRoomName(Number(officialMatch[1]));
    const testMatch = /^TEST(1[0-6]|[1-9])$/.exec(code);
    if (testMatch) return t.testRoomName(Number(testMatch[1]));
    return code;
  };
  const displayRoomCode = formatRoomLabel(roomState.code);
  const [copied, setCopied] = useState(false);
  const [showRoster, setShowRoster] = useState(false);

  const isMyTeamLeader = myTeam === 'tw' && roomState.leaders.tw === clientId;

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
      roomState.code
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.copyLink, url);
    }
  };

  const handleRequestEndSession = () => {
    if (window.confirm(t.endSessionConfirm)) {
      onEndSession();
      setShowRoster(false);
    }
  };

  const otherLangs: Lang[] = (['zh-TW', 'ko', 'en'] as Lang[]).filter((l) => l !== lang);

  return (
    <>
      <header className="sticky top-0 z-30 h-12 border-b border-[#EAE4DC] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-1.5 px-2 sm:px-5">
          {/* Left: Room code + status dot + roster (compact so 390px mobile never overlaps!) */}
          <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
            <div className="flex shrink-0 items-center gap-1 rounded-lg border border-[#E6DFD6] bg-white px-1.5 py-1 shadow-2xs sm:px-2">
              <span className="max-w-[68px] truncate font-mono text-[11px] font-bold tracking-wide text-[#22201E] sm:max-w-none sm:text-xs">
                {displayRoomCode}
              </span>
              <span
                title={status === 'connected' ? t.connected : t.reconnecting}
                className={`inline-flex items-center ${
                  status === 'connected' ? 'text-[#1F8A64]' : 'text-[#C87A18]'
                }`}
              >
                {status === 'connected' ? (
                  <Wifi className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                ) : (
                  <WifiOff className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                )}
              </span>
            </div>

            {!isHiddenCode && (
              <button
                type="button"
                onClick={handleCopyInvite}
                title={t.copyLink}
                className="hidden cursor-pointer items-center gap-1 rounded-lg border border-[#E6DFD6] bg-white px-2 py-1 text-[11px] font-semibold text-[#4A4540] transition hover:bg-[#F5F1EB] sm:inline-flex"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#1F8A64]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#8A8278]" />
                )}
                <span className="hidden lg:inline">{copied ? t.copied : t.copyLink}</span>
              </button>
            )}

            {/* Compact Team Roster Pill (tap for online list, leader kick, reset, end session) */}
            <button
              type="button"
              onClick={() => setShowRoster(true)}
              title={t.onlineRoster}
              className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-lg border border-[#E6DFD6] bg-white px-1.5 py-1 text-[11px] font-semibold transition hover:bg-[#F5F1EB] sm:gap-1 sm:px-2"
            >
              <Users className="hidden h-3 w-3 text-[#7A736A] sm:inline" />
              <span
                className={`rounded px-0.5 sm:px-1 ${
                  myTeam === 'tw' ? 'bg-[#FDF1EE] text-[#C84330]' : 'text-[#6B655E]'
                }`}
              >
                🇹🇼{roomState.members.tw.length}
              </span>
              <span className="text-[#D4CBBF]">/</span>
              <span
                className={`rounded px-0.5 sm:px-1 ${
                  myTeam === 'kr' ? 'bg-[#EEF4FC] text-[#245391]' : 'text-[#6B655E]'
                }`}
              >
                🇰🇷{roomState.members.kr.length}
              </span>
            </button>

            {/* Quick "End Session" button — ONLY visible to Team Leader! */}
            {isMyTeamLeader && roomState.phase !== 'summary' && (
              <button
                type="button"
                onClick={handleRequestEndSession}
                title={t.endSessionBtn}
                className="hidden cursor-pointer items-center gap-1 rounded-lg border border-[#F0D5CF] bg-[#FDF7F5] px-2 py-1 text-[11px] font-bold text-[#C84330] transition hover:bg-[#FCECE8] md:inline-flex"
              >
                <Flag className="h-3 w-3" />
                <span>{t.endSessionBtn}</span>
              </button>
            )}
          </div>

          {/* Right: Language switcher + Leave */}
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden items-center gap-1 rounded-full border border-[#E6DFD6] bg-white/80 px-2 py-0.5 xl:flex">
              <Subtitles className="h-3 w-3 text-[#8A8278]" />
              <span className="text-[10px] font-semibold text-[#7A736A]">{t.dualLangLabel}:</span>
              <button
                type="button"
                onClick={() => onSubLangChange(null)}
                className={`cursor-pointer rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  subLang === null ? 'bg-[#E9E3DA] text-[#22201E]' : 'text-[#8A8278]'
                }`}
              >
                {t.dualLangOff}
              </button>
              {otherLangs.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSubLangChange(code)}
                  className={`cursor-pointer rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    subLang === code ? 'bg-[#2D63A8] text-white' : 'text-[#8A8278]'
                  }`}
                >
                  {LANG_LABELS[code].short}
                </button>
              ))}
            </div>

            <LanguageSwitcher lang={lang} onChange={onLangChange} compact />

            <button
              type="button"
              onClick={onLeave}
              title={t.leaveRoom}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#E6DFD6] bg-white p-1.5 text-[#7A736A] transition hover:border-[#E2B5AE] hover:bg-[#FDF1EE] hover:text-[#C84330]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Roster, Leader Controls & Session Menu Modal */}
      {showRoster && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowRoster(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#22201E]">{t.onlineRoster}</h3>
                <p className="text-xs text-[#7A736A]">
                  {t.roomLabel} {displayRoomCode} ·{' '}
                  {t.progressLabel(roomState.completedTopicIds.length, 14)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRoster(false)}
                className="cursor-pointer rounded-full p-1.5 text-[#8A8278] hover:bg-[#F3EFE9] hover:text-[#22201E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(['tw', 'kr'] as Team[]).map((teamKey) => {
                const members = roomState.members[teamKey];
                const teamLeaderId = roomState.leaders[teamKey];
                const isTw = teamKey === 'tw';
                return (
                  <div
                    key={teamKey}
                    className={`rounded-2xl border p-3.5 ${
                      isTw
                        ? 'border-[#F3D2CC] bg-[#FDF7F5]'
                        : 'border-[#CFE0F5] bg-[#F5F9FE]'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={`flex items-center gap-1 text-xs font-bold ${
                          isTw ? 'text-[#C84330]' : 'text-[#245391]'
                        }`}
                      >
                        <span>{isTw ? '🇹🇼' : '🇰🇷'}</span>
                        <span>{t.teamName[teamKey]}</span>
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#5E5851]">
                        {t.membersCount(members.length)}
                      </span>
                    </div>

                    {members.length === 0 ? (
                      <p className="py-2 text-xs text-[#948D84]">{t.noMembersYet}</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {members.map((m) => {
                          const isMe = m.id === clientId;
                          const isLeader = m.id === teamLeaderId;
                          const canKick = isMyTeamLeader && !isMe;

                          return (
                            <li
                              key={m.id}
                              className="flex items-center justify-between gap-1.5 rounded-xl bg-white/95 px-2.5 py-1.5 text-xs font-medium text-[#22201E]"
                            >
                              <span className="flex min-w-0 items-center gap-1.5">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1F8A64]" />
                                <span className="truncate">{m.name}</span>
                                {isLeader && (
                                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#FFF3D6] px-1.5 py-0.5 text-[10px] font-bold text-[#9C650C]">
                                    <Crown className="h-2.5 w-2.5" />
                                    {t.leaderBadge}
                                  </span>
                                )}
                              </span>

                              <div className="flex shrink-0 items-center gap-1">
                                {isMe && (
                                  <span className="rounded-full bg-[#22201E] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                    {t.youBadge}
                                  </span>
                                )}
                                {canKick && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(t.kickMemberConfirm(m.name))) {
                                        onKickMember(m.id, teamKey);
                                      }
                                    }}
                                    title={t.kickMemberBtn}
                                    className="inline-flex cursor-pointer items-center gap-0.5 rounded-lg border border-[#F0D5CF] bg-[#FDF7F5] px-1.5 py-0.5 text-[10px] font-bold text-[#C84330] hover:bg-[#FCECE8]"
                                  >
                                    <UserX className="h-3 w-3" />
                                    <span>{t.kickMemberBtn}</span>
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Dual-language subtitle selector */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF8F5] px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5E5851]">
                <Subtitles className="h-3.5 w-3.5 text-[#8A8278]" />
                {t.dualLangLabel}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSubLangChange(null)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold ${
                    subLang === null ? 'bg-[#22201E] text-white' : 'bg-white text-[#6B655E]'
                  }`}
                >
                  {t.dualLangOff}
                </button>
                {otherLangs.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onSubLangChange(code)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold ${
                      subLang === code ? 'bg-[#2D63A8] text-white' : 'bg-white text-[#6B655E]'
                    }`}
                  >
                    {LANG_LABELS[code].short}
                  </button>
                ))}
              </div>
            </div>

            {/* End Session Prominent Button inside Modal — ONLY visible to Team Leader! */}
            {isMyTeamLeader && roomState.phase !== 'summary' && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={handleRequestEndSession}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#F0D5CF] bg-[#FDF7F5] px-4 py-2.5 text-xs font-bold text-[#C84330] transition hover:bg-[#FCECE8]"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{t.endSessionBtn}</span>
                </button>
              </div>
            )}

            {/* Footer actions: Switch team, Claim leader, Reset, Copy invite */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EAE2] pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onSwitchTeam();
                    setShowRoster(false);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E6DFD6] bg-white px-2.5 py-2 text-xs font-semibold text-[#4A4540] hover:bg-[#F5F1EB]"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>
                    {t.switchTeam} ({myTeam === 'tw' ? t.teamName.kr : t.teamName.tw})
                  </span>
                </button>

                {myTeam === 'tw' && !isMyTeamLeader && (
                  <button
                    type="button"
                    onClick={onClaimLeader}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#F2DFB4] bg-[#FFFBF0] px-2.5 py-2 text-xs font-semibold text-[#9C650C] hover:bg-[#FFF4D6]"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    <span>{t.claimLeaderBtn}</span>
                  </button>
                )}

                {isMyTeamLeader && !isHiddenCode && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.resetThisRoomConfirm)) {
                        onResetRoom();
                        setShowRoster(false);
                      }
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#F0D5CF] bg-[#FDF7F5] px-2.5 py-2 text-xs font-semibold text-[#C84330] hover:bg-[#FCECE8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.resetThisRoomBtn}</span>
                  </button>
                )}
              </div>

              {!isHiddenCode && (
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#22201E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#3A3734]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? t.copied : t.copyLink}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
