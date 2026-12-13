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
  onLeave,
}: TopBarProps) {
  const t = UI[lang];
  const [copied, setCopied] = useState(false);
  const [showRoster, setShowRoster] = useState(false);

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
      roomState.code
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(t.copyLink, url);
    }
  };

  const otherLangs: Lang[] = (['zh-TW', 'ko', 'en'] as Lang[]).filter((l) => l !== lang);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#EAE4DC] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          {/* Left: Room code & sync status */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DFD6] bg-white px-3 py-1.5 shadow-xs">
              <span className="text-[11px] font-semibold tracking-wider text-[#8A8278] uppercase">
                {t.roomLabel}
              </span>
              <span className="font-mono text-sm font-bold tracking-wider text-[#22201E]">
                {roomState.code}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  status === 'connected'
                    ? 'bg-[#ECF8F3] text-[#1F8A64]'
                    : 'bg-[#FFF3E0] text-[#B86E14]'
                }`}
              >
                {status === 'connected' ? (
                  <Wifi className="h-3 w-3" />
                ) : (
                  <WifiOff className="h-3 w-3" />
                )}
                <span className="hidden sm:inline">
                  {status === 'connected' ? t.connected : t.reconnecting}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD6] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A4540] transition hover:border-[#D4CBBF] hover:bg-[#F6F2EC]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1F8A64]" />
                  <span className="text-[#1F8A64]">{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#8A8278]" />
                  <span className="hidden md:inline">{t.copyLink}</span>
                </>
              )}
            </button>
          </div>

          {/* Center: Team Roster button + Progress */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRoster(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6DFD6] bg-white px-3 py-1.5 text-xs font-semibold transition hover:border-[#CFC6B9] hover:bg-[#F7F4EE]"
            >
              <Users className="h-3.5 w-3.5 text-[#7A736A]" />
              <span
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 ${
                  myTeam === 'tw'
                    ? 'bg-[#FDF1EE] text-[#C84330] ring-1 ring-[#D9533F]/30'
                    : 'text-[#6B655E]'
                }`}
              >
                <span>🇹🇼</span>
                <span>{roomState.members.tw.length}/5</span>
              </span>
              <span className="text-[#D4CBBF]">|</span>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 ${
                  myTeam === 'kr'
                    ? 'bg-[#EEF4FC] text-[#245391] ring-1 ring-[#2D63A8]/30'
                    : 'text-[#6B655E]'
                }`}
              >
                <span>🇰🇷</span>
                <span>{roomState.members.kr.length}/5</span>
              </span>
            </button>

            <span className="hidden rounded-xl bg-[#F1ECE4] px-2.5 py-1.5 text-xs font-semibold text-[#5E5851] lg:inline-block">
              {t.progressLabel(roomState.completedTopicIds.length, 14)}
            </span>
          </div>

          {/* Right: Language & Subtitle toggle + Leave */}
          <div className="flex items-center gap-2">
            {/* Optional secondary subtitle language toggle */}
            <div className="hidden items-center gap-1 rounded-full border border-[#E6DFD6] bg-white/80 px-2 py-1 xl:flex">
              <Subtitles className="h-3.5 w-3.5 text-[#8A8278]" />
              <span className="text-[11px] font-medium text-[#7A736A]">{t.dualLangLabel}:</span>
              <button
                type="button"
                onClick={() => onSubLangChange(null)}
                className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold transition ${
                  subLang === null
                    ? 'bg-[#E9E3DA] text-[#22201E]'
                    : 'text-[#8A8278] hover:text-[#22201E]'
                }`}
              >
                {t.dualLangOff}
              </button>
              {otherLangs.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSubLangChange(code)}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold transition ${
                    subLang === code
                      ? 'bg-[#2D63A8] text-white'
                      : 'text-[#8A8278] hover:text-[#22201E]'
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
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E6DFD6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#7A736A] transition hover:border-[#E2B5AE] hover:bg-[#FDF1EE] hover:text-[#C84330]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.leaveRoom}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Roster Modal */}
      {showRoster && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowRoster(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-[#EAE4DC] bg-white p-6 shadow-xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#22201E]">{t.onlineRoster}</h3>
                <p className="text-xs text-[#7A736A]">
                  {t.roomLabel} {roomState.code} · {t.progressLabel(roomState.completedTopicIds.length, 14)}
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(['tw', 'kr'] as Team[]).map((teamKey) => {
                const members = roomState.members[teamKey];
                const isTw = teamKey === 'tw';
                return (
                  <div
                    key={teamKey}
                    className={`rounded-2xl border p-4 ${
                      isTw
                        ? 'border-[#F3D2CC] bg-[#FDF7F5]'
                        : 'border-[#CFE0F5] bg-[#F5F9FE]'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span
                        className={`flex items-center gap-1.5 text-sm font-bold ${
                          isTw ? 'text-[#C84330]' : 'text-[#245391]'
                        }`}
                      >
                        <span>{isTw ? '🇹🇼' : '🇰🇷'}</span>
                        <span>{t.teamName[teamKey]}</span>
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#5E5851]">
                        {t.membersCount(members.length)}
                      </span>
                    </div>

                    {members.length === 0 ? (
                      <p className="py-3 text-xs text-[#948D84]">{t.noMembersYet}</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {members.map((m) => (
                          <li
                            key={m.id}
                            className="flex items-center justify-between rounded-xl bg-white/90 px-3 py-2 text-sm font-medium text-[#22201E] shadow-2xs"
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span className="h-2 w-2 rounded-full bg-[#1F8A64]" />
                              <span className="truncate">{m.name}</span>
                            </span>
                            {m.id === clientId && (
                              <span className="rounded-full bg-[#22201E] px-2 py-0.5 text-[10px] font-semibold text-white">
                                {t.youBadge}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Mobile dual-language selector inside modal as well */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF8F5] px-4 py-3 xl:hidden">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5E5851]">
                <Subtitles className="h-4 w-4 text-[#8A8278]" />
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

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#F0EAE2] pt-4">
              <button
                type="button"
                onClick={() => {
                  onSwitchTeam();
                  setShowRoster(false);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD6] bg-white px-3.5 py-2 text-xs font-semibold text-[#4A4540] transition hover:bg-[#F5F1EB]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                {t.switchTeam} ({myTeam === 'tw' ? t.teamName.kr : t.teamName.tw})
              </button>

              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#22201E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3A3734]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.copied : t.copyLink}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
