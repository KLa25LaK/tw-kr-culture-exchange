import { useEffect, useState } from 'react';
import type { Lang, Team } from '../types';
import { UI } from '../data/i18n';
import { fetchRoomPreview, type RoomPreview } from '../hooks/useRoomFirebase';
import { isFirebaseConfigured } from '../firebaseConfig';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Users, Shuffle, ArrowRight, AlertCircle, Lock } from 'lucide-react';

interface LobbyProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  initialRoomCode: string;
  isJoining: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onJoin: (params: {
    roomCode: string;
    name: string;
    team: Team;
    initialPresentingTeam: Team;
  }) => void;
  onOpenTeacherPreview: () => void;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

export function Lobby({
  lang,
  onLangChange,
  initialRoomCode,
  isJoining,
  errorMessage,
  onClearError,
  onJoin,
  onOpenTeacherPreview,
}: LobbyProps) {
  const t = UI[lang];
  const [roomCode, setRoomCode] = useState<string>(initialRoomCode || 'GROUP1');
  const [name, setName] = useState<string>(() => localStorage.getItem('twkr_nickname') || '');
  const [team, setTeam] = useState<Team>(() => (lang === 'ko' ? 'kr' : 'tw'));
  const [firstTeam, setFirstTeam] = useState<Team>('tw');
  const [preview, setPreview] = useState<RoomPreview | null>(null);

  const normalizedCode = roomCode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);

  useEffect(() => {
    if (normalizedCode.length < 2) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const data = await fetchRoomPreview(normalizedCode);
      if (!cancelled) setPreview(data);
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [normalizedCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (normalizedCode.length < 2) return;
    if (name.trim()) {
      localStorage.setItem('twkr_nickname', name.trim());
    }
    onJoin({
      roomCode: normalizedCode,
      name: name.trim(),
      team,
      initialPresentingTeam: firstTeam,
    });
  };

  const twCount = preview?.counts.tw ?? 0;
  const krCount = preview?.counts.kr ?? 0;
  const twFull = twCount >= 5;
  const krFull = krCount >= 5;

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      {/* Compact Top Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9533F] to-[#2D63A8] text-xs font-bold text-white shadow-xs">
            台한
          </div>
          <div className="truncate text-sm font-bold text-[#22201E]">{t.appName}</div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenTeacherPreview}
            title={t.teacherPreviewBtn}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E6DFD6] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4A4540] shadow-2xs transition hover:border-[#22201E] hover:bg-[#22201E] hover:text-white"
          >
            <Lock className="h-3 w-3" />
            <span className="hidden sm:inline">{t.teacherPreviewBtn}</span>
          </button>
          <LanguageSwitcher lang={lang} onChange={onLangChange} compact />
        </div>
      </header>

      {/* Main Content: Join Form appears FIRST on mobile so students never have to scroll to enter! */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-3 pt-1 pb-6 sm:px-6">
        <div className="grid w-full grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-8">
          {/* Join Card (Order 1 on mobile, Right column on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-[#E6DFD6] bg-white p-5 shadow-md sm:p-6"
            >
              <div className="space-y-4">
                {/* Room Code */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#22201E] sm:text-sm">
                    {t.roomCodeLabel}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={roomCode}
                      onChange={(e) => {
                        setRoomCode(e.target.value.toUpperCase());
                        if (errorMessage) onClearError();
                      }}
                      placeholder={t.roomCodePlaceholder}
                      maxLength={16}
                      required
                      className="w-full rounded-xl border border-[#DED6CA] bg-[#FAF8F5] px-3.5 py-2.5 font-mono text-base font-bold tracking-wider text-[#22201E] uppercase outline-none focus:border-[#22201E] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setRoomCode(generateRoomCode());
                        if (errorMessage) onClearError();
                      }}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#DED6CA] bg-white px-3 py-2.5 text-xs font-bold text-[#4A4540] hover:bg-[#F4EFE8]"
                    >
                      <Shuffle className="h-3.5 w-3.5 text-[#7A736A]" />
                      <span>{t.generateCode}</span>
                    </button>
                  </div>

                  {normalizedCode.length >= 2 && preview && (
                    <p
                      className={`mt-1.5 flex items-center gap-1 text-[11px] font-medium ${
                        preview.exists ? 'text-[#1F8A64]' : 'text-[#7A736A]'
                      }`}
                    >
                      <Users className="h-3 w-3" />
                      {preview.exists
                        ? t.roomExistsNote(preview.counts.tw, preview.counts.kr)
                        : t.roomNewNote}
                    </p>
                  )}
                </div>

                {/* Nickname */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#22201E] sm:text-sm">
                    {t.nicknameLabel}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.nicknamePlaceholder}
                    maxLength={24}
                    className="w-full rounded-xl border border-[#DED6CA] bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-medium text-[#22201E] outline-none focus:border-[#22201E] focus:bg-white"
                  />
                </div>

                {/* Team Selection */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#22201E] sm:text-sm">
                    {t.selectTeamLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={twFull}
                      onClick={() => {
                        setTeam('tw');
                        if (errorMessage) onClearError();
                      }}
                      className={`relative flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition ${
                        twFull
                          ? 'cursor-not-allowed border-[#EAE4DC] bg-[#F5F2ED] opacity-60'
                          : team === 'tw'
                            ? 'border-[#D9533F] bg-[#FDF1EE]'
                            : 'border-[#EAE4DC] bg-white hover:border-[#E8ABA1]'
                      }`}
                    >
                      <span className="text-2xl">🇹🇼</span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#22201E]">{t.teamName.tw}</div>
                        <div className="text-[11px] font-medium text-[#7A736A]">
                          {twFull ? t.teamFullBadge : t.teamCapacity(twCount, 5)}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      disabled={krFull}
                      onClick={() => {
                        setTeam('kr');
                        if (errorMessage) onClearError();
                      }}
                      className={`relative flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition ${
                        krFull
                          ? 'cursor-not-allowed border-[#EAE4DC] bg-[#F5F2ED] opacity-60'
                          : team === 'kr'
                            ? 'border-[#2D63A8] bg-[#EEF4FC]'
                            : 'border-[#EAE4DC] bg-white hover:border-[#A8C4E6]'
                      }`}
                    >
                      <span className="text-2xl">🇰🇷</span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#22201E]">{t.teamName.kr}</div>
                        <div className="text-[11px] font-medium text-[#7A736A]">
                          {krFull ? t.teamFullBadge : t.teamCapacity(krCount, 5)}
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* First presenting team (only if new room) */}
                {(!preview || !preview.exists) && (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF8F5] px-3 py-2">
                    <span className="text-[11px] font-semibold text-[#6B655E]">
                      {t.firstTurnLabel}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFirstTeam('tw')}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          firstTeam === 'tw'
                            ? 'bg-[#D9533F] text-white'
                            : 'bg-white text-[#5E5851]'
                        }`}
                      >
                        🇹🇼 {t.teamShort.tw}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFirstTeam('kr')}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          firstTeam === 'kr'
                            ? 'bg-[#2D63A8] text-white'
                            : 'bg-white text-[#5E5851]'
                        }`}
                      >
                        🇰🇷 {t.teamShort.kr}
                      </button>
                    </div>
                  </div>
                )}

                {!isFirebaseConfigured() && (
                  <div className="flex items-start gap-2 rounded-xl border border-[#F3D8A8] bg-[#FFF9EC] px-3 py-2.5 text-xs font-semibold text-[#8C5B12]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>尚未填入 Firebase 設定（src/firebaseConfig.ts）。</span>
                  </div>
                )}

                {errorMessage && (
                  <div className="flex items-start gap-2 rounded-xl border border-[#F3C6BF] bg-[#FDF1EE] px-3 py-2.5 text-xs font-semibold text-[#C84330]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    isJoining || normalizedCode.length < 2 || (team === 'tw' ? twFull : krFull)
                  }
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#22201E] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#383430] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{isJoining ? t.joiningBtn : t.joinRoomBtn}</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>

          {/* Compact Guide & Illustration Preview (Order 2 on mobile, Left column on desktop) */}
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-6">
            <div>
              <h1 className="text-2xl leading-tight font-bold tracking-tight text-[#22201E] sm:text-3xl">
                {t.lobbyTitle}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5851]">{t.lobbyDesc}</p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <img
                src="./images/kr-01.jpg"
                alt="Korean ice cup"
                className="aspect-4/3 w-full rounded-2xl border border-[#EAE4DC] object-cover shadow-2xs"
              />
              <img
                src="./images/tw-02.jpg"
                alt="Taiwanese breakfast"
                className="aspect-4/3 w-full rounded-2xl border border-[#EAE4DC] object-cover shadow-2xs"
              />
              <img
                src="./images/kr-02.jpg"
                alt="Korean jjimjilbang"
                className="aspect-4/3 w-full rounded-2xl border border-[#EAE4DC] object-cover shadow-2xs"
              />
            </div>

            <div className="rounded-2xl border border-[#EAE4DC] bg-white p-4 shadow-2xs">
              <h2 className="mb-2.5 text-xs font-bold text-[#22201E] sm:text-sm">
                {t.howItWorksTitle}
              </h2>
              <ol className="space-y-2">
                {t.howItWorksSteps.map((stepText, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-[#56504A] sm:text-sm">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                        idx === 0
                          ? 'bg-[#D9533F]'
                          : idx === 1
                            ? 'bg-[#2D63A8]'
                            : 'bg-[#1F8A64]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
