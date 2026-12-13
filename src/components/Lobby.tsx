import { useEffect, useState } from 'react';
import type { Lang, Team } from '../types';
import { UI } from '../data/i18n';
import { fetchRoomPreview, type RoomPreview } from '../hooks/useRoomFirebase';
import { isFirebaseConfigured } from '../firebaseConfig';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Sparkles, Users, Shuffle, ArrowRight, AlertCircle, Lock } from 'lucide-react';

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

  // Live preview of room occupancy when typing room code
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
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* Top header */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9533F] to-[#2D63A8] text-sm font-bold text-white shadow-xs">
            台한
          </div>
          <div>
            <div className="text-sm font-bold text-[#22201E]">{t.appName}</div>
            <div className="hidden text-xs text-[#7A736A] sm:block">{t.appSubtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTeacherPreview}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E6DFD6] bg-white px-3.5 py-1.5 text-xs font-bold text-[#4A4540] shadow-xs transition hover:border-[#22201E] hover:bg-[#22201E] hover:text-white"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{t.teacherPreviewBtn}</span>
          </button>
          <LanguageSwitcher lang={lang} onChange={onLangChange} />
        </div>
      </div>

      {/* Main layout */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-4 pt-4 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:pt-8">
        {/* Left Hero + Preview + Steps */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE0D2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6B5D52] shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#D9533F]" />
            {t.lobbyBadge}
          </div>

          <h1 className="text-3xl leading-tight font-bold tracking-tight text-[#22201E] sm:text-4xl">
            {t.lobbyTitle}
          </h1>

          <p className="text-base leading-relaxed text-[#5E5851]">{t.lobbyDesc}</p>

          {/* Mini illustration preview collage */}
          <div className="grid grid-cols-3 gap-3">
            <div className="overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white shadow-xs">
              <img
                src="./images/kr-01.jpg"
                alt="Korean ice cup"
                className="aspect-4/3 w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white shadow-xs">
              <img
                src="./images/tw-02.jpg"
                alt="Taiwanese breakfast"
                className="aspect-4/3 w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white shadow-xs">
              <img
                src="./images/kr-02.jpg"
                alt="Korean jjimjilbang"
                className="aspect-4/3 w-full object-cover"
              />
            </div>
          </div>

          {/* 3-step guide */}
          <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
            <h2 className="mb-3.5 text-sm font-bold text-[#22201E]">{t.howItWorksTitle}</h2>
            <ol className="space-y-3">
              {t.howItWorksSteps.map((stepText, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#56504A]">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                      idx === 0
                        ? 'bg-[#D9533F]'
                        : idx === 1
                          ? 'bg-[#2D63A8]'
                          : 'bg-[#1F8A64]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{stepText}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right Join Card */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#E6DFD6] bg-white p-6 shadow-md sm:p-8"
          >
            <div className="space-y-5">
              {/* Room Code */}
              <div>
                <label className="mb-1.5 block text-sm font-bold text-[#22201E]">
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
                    className="w-full rounded-2xl border border-[#DED6CA] bg-[#FAF8F5] px-4 py-3 font-mono text-base font-bold tracking-wider text-[#22201E] uppercase transition outline-none focus:border-[#22201E] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setRoomCode(generateRoomCode());
                      if (errorMessage) onClearError();
                    }}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border border-[#DED6CA] bg-white px-3.5 py-3 text-xs font-bold text-[#4A4540] transition hover:bg-[#F4EFE8]"
                  >
                    <Shuffle className="h-4 w-4 text-[#7A736A]" />
                    <span>{t.generateCode}</span>
                  </button>
                </div>

                {/* Live room status hint */}
                {normalizedCode.length >= 2 && preview && (
                  <p
                    className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
                      preview.exists ? 'text-[#1F8A64]' : 'text-[#7A736A]'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    {preview.exists
                      ? t.roomExistsNote(preview.counts.tw, preview.counts.kr)
                      : t.roomNewNote}
                  </p>
                )}
              </div>

              {/* Nickname */}
              <div>
                <label className="mb-1.5 block text-sm font-bold text-[#22201E]">
                  {t.nicknameLabel}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.nicknamePlaceholder}
                  maxLength={24}
                  className="w-full rounded-2xl border border-[#DED6CA] bg-[#FAF8F5] px-4 py-3 text-sm font-medium text-[#22201E] transition outline-none focus:border-[#22201E] focus:bg-white"
                />
              </div>

              {/* Team Selection (1-5 vs 1-5) */}
              <div>
                <label className="mb-2 block text-sm font-bold text-[#22201E]">
                  {t.selectTeamLabel}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* Taiwan Team Card */}
                  <button
                    type="button"
                    disabled={twFull}
                    onClick={() => {
                      setTeam('tw');
                      if (errorMessage) onClearError();
                    }}
                    className={`relative flex cursor-pointer flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                      twFull
                        ? 'cursor-not-allowed border-[#EAE4DC] bg-[#F5F2ED] opacity-60'
                        : team === 'tw'
                          ? 'border-[#D9533F] bg-[#FDF1EE] shadow-xs'
                          : 'border-[#EAE4DC] bg-white hover:border-[#E8ABA1]'
                    }`}
                  >
                    <span className="text-2xl">🇹🇼</span>
                    <span className="mt-2 text-base font-bold text-[#22201E]">{t.teamName.tw}</span>
                    <span className="mt-0.5 text-xs font-medium text-[#7A736A]">
                      {twFull ? t.teamFullBadge : t.teamCapacity(twCount, 5)}
                    </span>
                    {team === 'tw' && !twFull && (
                      <span className="absolute top-3 right-3 h-3 w-3 rounded-full bg-[#D9533F]" />
                    )}
                  </button>

                  {/* Korea Team Card */}
                  <button
                    type="button"
                    disabled={krFull}
                    onClick={() => {
                      setTeam('kr');
                      if (errorMessage) onClearError();
                    }}
                    className={`relative flex cursor-pointer flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                      krFull
                        ? 'cursor-not-allowed border-[#EAE4DC] bg-[#F5F2ED] opacity-60'
                        : team === 'kr'
                          ? 'border-[#2D63A8] bg-[#EEF4FC] shadow-xs'
                          : 'border-[#EAE4DC] bg-white hover:border-[#A8C4E6]'
                    }`}
                  >
                    <span className="text-2xl">🇰🇷</span>
                    <span className="mt-2 text-base font-bold text-[#22201E]">{t.teamName.kr}</span>
                    <span className="mt-0.5 text-xs font-medium text-[#7A736A]">
                      {krFull ? t.teamFullBadge : t.teamCapacity(krCount, 5)}
                    </span>
                    {team === 'kr' && !krFull && (
                      <span className="absolute top-3 right-3 h-3 w-3 rounded-full bg-[#2D63A8]" />
                    )}
                  </button>
                </div>
              </div>

              {/* First presenting team (only shown if room doesn't exist yet) */}
              {(!preview || !preview.exists) && (
                <div className="rounded-2xl bg-[#FAF8F5] p-3.5">
                  <div className="mb-2 text-xs font-semibold text-[#6B655E]">{t.firstTurnLabel}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFirstTeam('tw')}
                      className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition ${
                        firstTeam === 'tw'
                          ? 'bg-[#D9533F] text-white shadow-2xs'
                          : 'bg-white text-[#5E5851] hover:bg-[#F1ECE4]'
                      }`}
                    >
                      🇹🇼 {t.teamName.tw}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFirstTeam('kr')}
                      className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition ${
                        firstTeam === 'kr'
                          ? 'bg-[#2D63A8] text-white shadow-2xs'
                          : 'bg-white text-[#5E5851] hover:bg-[#F1ECE4]'
                      }`}
                    >
                      🇰🇷 {t.teamName.kr}
                    </button>
                  </div>
                </div>
              )}

              {/* Firebase setup warning if config not yet filled */}
              {!isFirebaseConfigured() && (
                <div className="flex items-start gap-2 rounded-2xl border border-[#F3D8A8] bg-[#FFF9EC] px-4 py-3 text-xs font-semibold text-[#8C5B12]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    尚未填入 Firebase 設定（src/firebaseConfig.ts），請先完成 Firebase 即時資料庫設定後再連線。
                  </span>
                </div>
              )}

              {/* Error banner */}
              {errorMessage && (
                <div className="flex items-start gap-2 rounded-2xl border border-[#F3C6BF] bg-[#FDF1EE] px-4 py-3 text-xs font-semibold text-[#C84330]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isJoining || normalizedCode.length < 2 || (team === 'tw' ? twFull : krFull)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#22201E] px-6 py-4 text-base font-bold text-white shadow-sm transition hover:bg-[#383430] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{isJoining ? t.joiningBtn : t.joinRoomBtn}</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
