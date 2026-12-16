import { useEffect, useMemo, useState } from 'react';
import type { Lang, Team } from '../types';
import { UI } from '../data/i18n';
import { subscribeRoomCounts } from '../hooks/useRoomFirebase';
import { isFirebaseConfigured } from '../firebaseConfig';
import { LanguageSwitcher } from './LanguageSwitcher';
import {
  Users,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Lock,
  FlaskConical,
  Sparkles,
  Check,
  Crown,
  User,
} from 'lucide-react';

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
    isLeader?: boolean;
    initialPresentingTeam: Team;
  }) => void;
  onOpenTeacherAdmin: () => void;
  onOpenTeacherPreview: () => void;
}

type RoomCategory = 'official' | 'test';

const ROOM_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;
const OFFICIAL_CODES = ROOM_NUMBERS.map((n) => `ROOM${n}`);
const TEST_CODES = ROOM_NUMBERS.map((n) => `TEST${n}`);

const BACK_TO_ROOMS_LABEL: Record<Lang, string> = {
  'zh-TW': '返回選擇其他房間',
  ko: '다른 방 선택하기',
  en: 'Choose Another Room',
};

function parseInitialRoom(initialCode: string): { category: RoomCategory; code: string | null } {
  const upper = (initialCode || '').trim().toUpperCase();
  if (TEST_CODES.includes(upper)) {
    return { category: 'test', code: upper };
  }
  if (OFFICIAL_CODES.includes(upper)) {
    return { category: 'official', code: upper };
  }
  return { category: 'official', code: null };
}

export function Lobby({
  lang,
  onLangChange,
  initialRoomCode,
  isJoining,
  errorMessage,
  onClearError,
  onJoin,
  onOpenTeacherAdmin,
  onOpenTeacherPreview,
}: LobbyProps) {
  const t = UI[lang];
  const initial = useMemo(() => parseInitialRoom(initialRoomCode), [initialRoomCode]);
  const [category, setCategory] = useState<RoomCategory>(initial.category);
  // null = Step 1 (choose a room); non-null = Step 2 (inside chosen room, choose country & name)
  const [enteredRoomCode, setEnteredRoomCode] = useState<string | null>(initial.code);
  const [team, setTeam] = useState<Team | null>(null);
  const [twRole, setTwRole] = useState<'member' | 'leader' | null>(null);
  const [name, setName] = useState<string>(() => localStorage.getItem('twkr_nickname') || '');
  const [countsMap, setCountsMap] = useState<Record<string, { tw: number; kr: number }>>({});

  const visibleCodes = category === 'official' ? OFFICIAL_CODES : TEST_CODES;

  // Live occupancy subscription for the 8 visible rooms
  useEffect(() => {
    const unsub = subscribeRoomCounts(visibleCodes, (nextMap) => {
      setCountsMap((prev) => ({ ...prev, ...nextMap }));
    });
    return () => unsub();
  }, [category]);

  const handlePickRoom = (code: string) => {
    setEnteredRoomCode(code);
    setTeam(null);
    setTwRole(null);
    if (errorMessage) onClearError();
  };

  const handleBackToRooms = () => {
    setEnteredRoomCode(null);
    setTeam(null);
    setTwRole(null);
    if (errorMessage) onClearError();
  };

  const getRoomDisplayLabel = (code: string): string => {
    if (code.startsWith('TEST')) {
      return t.testRoomName(Number(code.replace('TEST', '')));
    }
    return t.officialRoomName(Number(code.replace('ROOM', '')));
  };

  const trimmedName = name.trim();
  const selectedCounts = enteredRoomCode
    ? (countsMap[enteredRoomCode] ?? { tw: 0, kr: 0 })
    : { tw: 0, kr: 0 };
  const twCount = selectedCounts.tw;
  const krCount = selectedCounts.kr;
  const twFull = twCount >= 6;
  const krFull = krCount >= 6;
  const selectedTeamFull = team === 'tw' ? twFull : team === 'kr' ? krFull : false;
  const roleReady = team === 'kr' || (team === 'tw' && twRole !== null);
  const canJoin = Boolean(
    enteredRoomCode && team && roleReady && trimmedName.length > 0 && !selectedTeamFull
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canJoin || !team || !enteredRoomCode) return;
    localStorage.setItem('twkr_nickname', trimmedName);
    onJoin({
      roomCode: enteredRoomCode,
      name: trimmedName,
      team,
      isLeader: team === 'tw' && twRole === 'leader',
      initialPresentingTeam: 'tw',
    });
  };

  const joinButtonText = isJoining
    ? t.joiningBtn
    : !team
      ? t.needCountryBtn
      : team === 'tw' && !twRole
        ? t.needRoleBtn
        : !trimmedName
          ? t.needNameBtn
          : `${t.joinRoomBtn}（${enteredRoomCode ? getRoomDisplayLabel(enteredRoomCode) : ''}）`;

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      {/* Compact Top Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9533F] to-[#2D63A8] text-xs font-bold text-white shadow-xs">
            台한
          </div>
          <div className="truncate text-sm font-bold text-[#22201E]">{t.appName}</div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSwitcher lang={lang} onChange={onLangChange} compact />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-3 pt-1 pb-5 sm:px-6">
        <div className="grid w-full grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-8">
          {/* Right Card (Order 1 on mobile, Right column on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            {enteredRoomCode === null ? (
              /* ===================== STEP 1: ROOM SELECTION ONLY ===================== */
              <div className="rounded-3xl border border-[#E6DFD6] bg-white p-5 shadow-md sm:p-6">
                <div className="mb-3">
                  <h2 className="text-base font-bold text-[#22201E] sm:text-lg">
                    {t.selectRoomLabel}
                  </h2>
                </div>

                {/* Category Tabs: Official (1-8) vs Test (1-8) */}
                <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F3EFE9] p-1">
                  <button
                    type="button"
                    onClick={() => setCategory('official')}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                      category === 'official'
                        ? 'bg-[#22201E] text-white shadow-xs'
                        : 'text-[#6B655E] hover:text-[#22201E]'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t.officialRoomsTab}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategory('test')}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                      category === 'test'
                        ? 'bg-[#1F8A64] text-white shadow-xs'
                        : 'text-[#6B655E] hover:text-[#22201E]'
                    }`}
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>{t.testRoomsTab}</span>
                  </button>
                </div>

                {/* 4x4 Room Cards (1-16) — clicking enters Step 2 (Country + Name) */}
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                  {ROOM_NUMBERS.map((num) => {
                    const code = category === 'official' ? `ROOM${num}` : `TEST${num}`;
                    const label =
                      category === 'official' ? t.officialRoomName(num) : t.testRoomName(num);
                    const c = countsMap[code] ?? { tw: 0, kr: 0 };
                    const isActiveRoom = c.tw + c.kr > 0;

                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => handlePickRoom(code)}
                        className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 px-1 py-2 text-center transition hover:-translate-y-0.5 hover:shadow-sm ${
                          isActiveRoom
                            ? 'border-[#CBEAD9] bg-[#F4FBF7] text-[#22201E] hover:border-[#1F8A64]'
                            : category === 'official'
                              ? 'border-[#EAE4DC] bg-[#FAF8F5] text-[#22201E] hover:border-[#22201E] hover:bg-white'
                              : 'border-[#EAE4DC] bg-[#FAF8F5] text-[#22201E] hover:border-[#1F8A64] hover:bg-white'
                        }`}
                      >
                        <span className="text-xs font-bold sm:text-[13px]">{label}</span>
                        <span className="mt-0.5 text-[10px] font-semibold text-[#6B655E]">
                          🇹🇼{c.tw} 🇰🇷{c.kr}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {!isFirebaseConfigured() && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#F3D8A8] bg-[#FFF9EC] px-3 py-2 text-xs font-semibold text-[#8C5B12]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>尚未填入 Firebase 設定（src/firebaseConfig.ts）。</span>
                  </div>
                )}
              </div>
            ) : (
              /* ===================== STEP 2: AFTER CLICKING A ROOM — COUNTRY & NAME ===================== */
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-[#E6DFD6] bg-white p-5 shadow-md sm:p-6 animate-pop-in"
              >
                {/* Room header + back button */}
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#F0EAE2] pb-3">
                  <button
                    type="button"
                    onClick={handleBackToRooms}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E6DFD6] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#5E5851] transition hover:bg-[#F0EAE2]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{BACK_TO_ROOMS_LABEL[lang]}</span>
                  </button>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white ${
                      enteredRoomCode.startsWith('TEST') ? 'bg-[#1F8A64]' : 'bg-[#22201E]'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>
                      {getRoomDisplayLabel(enteredRoomCode)} · 🇹🇼{twCount}/6 · 🇰🇷{krCount}/6
                    </span>
                  </span>
                </div>

                <div className="space-y-4">
                  {/* STEP 1 INSIDE ROOM: Country Selection (Required) */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-bold text-[#22201E] sm:text-sm">
                        {t.step1CountryLabel}
                      </label>
                      <span className="rounded-full bg-[#FDF1EE] px-2 py-0.5 text-[10px] font-bold text-[#C84330]">
                        {t.requiredBadge}
                      </span>
                    </div>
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
                              ? 'border-[#D9533F] bg-[#FDF1EE] shadow-xs'
                              : 'border-[#EAE4DC] bg-white hover:border-[#E8ABA1]'
                        }`}
                      >
                        <span className="text-2xl">🇹🇼</span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#22201E]">{t.teamName.tw}</div>
                          <div className="text-[11px] font-medium text-[#7A736A]">
                            {twFull ? t.teamFullBadge : t.teamCapacity(twCount, 6)}
                          </div>
                        </div>
                        {team === 'tw' && (
                          <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#D9533F] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={krFull}
                        onClick={() => {
                          setTeam('kr');
                          setTwRole(null);
                          if (errorMessage) onClearError();
                        }}
                        className={`relative flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition ${
                          krFull
                            ? 'cursor-not-allowed border-[#EAE4DC] bg-[#F5F2ED] opacity-60'
                            : team === 'kr'
                              ? 'border-[#2D63A8] bg-[#EEF4FC] shadow-xs'
                              : 'border-[#EAE4DC] bg-white hover:border-[#A8C4E6]'
                        }`}
                      >
                        <span className="text-2xl">🇰🇷</span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#22201E]">{t.teamName.kr}</div>
                          <div className="text-[11px] font-medium text-[#7A736A]">
                            {krFull ? t.teamFullBadge : t.teamCapacity(krCount, 6)}
                          </div>
                        </div>
                        {team === 'kr' && (
                          <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#2D63A8] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* STEP 2 (TAIWAN ONLY): Choose Member vs Leader */}
                  {team === 'tw' && (
                    <div className="animate-fade-in">
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-xs font-bold text-[#22201E] sm:text-sm">
                          {t.step2RoleLabel}
                        </label>
                        <span className="rounded-full bg-[#FDF1EE] px-2 py-0.5 text-[10px] font-bold text-[#C84330]">
                          {t.requiredBadge}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setTwRole('member');
                            if (errorMessage) onClearError();
                          }}
                          className={`relative flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left transition ${
                            twRole === 'member'
                              ? 'border-[#22201E] bg-[#FAF8F5] shadow-xs'
                              : 'border-[#EAE4DC] bg-white hover:border-[#CFC6B9]'
                          }`}
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F1ECE4] text-[#4A4540]">
                            <User className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#22201E]">
                              {t.roleMemberLabel}
                            </div>
                            <div className="truncate text-[10px] text-[#7A736A]">
                              {t.roleMemberHint}
                            </div>
                          </div>
                          {twRole === 'member' && (
                            <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#22201E] text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTwRole('leader');
                            if (errorMessage) onClearError();
                          }}
                          className={`relative flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left transition ${
                            twRole === 'leader'
                              ? 'border-[#D98218] bg-[#FFFBF0] shadow-xs'
                              : 'border-[#EAE4DC] bg-white hover:border-[#EED29E]'
                          }`}
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#9C650C]">
                            <Crown className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#22201E]">
                              {t.roleLeaderLabel}
                            </div>
                            <div className="truncate text-[10px] text-[#7A736A]">
                              {t.roleLeaderHint}
                            </div>
                          </div>
                          {twRole === 'leader' && (
                            <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#D98218] text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* NAME INPUT (Step 3 for Taiwan, Step 2 for Korea — appears once country is chosen) */}
                  {team !== null && (
                    <div className="animate-fade-in">
                      <div className="mb-1 flex items-center justify-between">
                        <label className="text-xs font-bold text-[#22201E] sm:text-sm">
                          {team === 'tw' ? t.step3NameLabel : t.step2NameLabel}
                        </label>
                        <span className="rounded-full bg-[#FDF1EE] px-2 py-0.5 text-[10px] font-bold text-[#C84330]">
                          {t.requiredBadge}
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errorMessage) onClearError();
                        }}
                        placeholder={t.nicknamePlaceholder}
                        maxLength={24}
                        className={`w-full rounded-xl border-2 px-3.5 py-2.5 text-sm font-medium text-[#22201E] transition outline-none ${
                          trimmedName
                            ? 'border-[#CFE5D9] bg-white focus:border-[#22201E]'
                            : 'border-[#DED6CA] bg-[#FAF8F5] focus:border-[#22201E] focus:bg-white'
                        }`}
                      />
                    </div>
                  )}

                  {errorMessage && (
                    <div className="flex items-start gap-2 rounded-xl border border-[#F3C6BF] bg-[#FDF1EE] px-3 py-2 text-xs font-semibold text-[#C84330]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isJoining || !canJoin}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#22201E] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#383430] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>{joinButtonText}</span>
                    {canJoin && <ArrowRight className="h-5 w-5" />}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Guide & Illustration Preview (Order 2 on mobile, Left column on desktop) */}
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

      {/* Two independent subtle footer links: Teacher Admin & Teacher Dual-View Test */}
      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-2 px-3 pb-4 sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onOpenTeacherAdmin}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#9A9288] transition hover:bg-white hover:text-[#4A4540]"
        >
          <Lock className="h-3 w-3" />
          <span>{t.teacherAdminBtn}</span>
        </button>
        <span className="text-[#DDD6CC]">·</span>
        <button
          type="button"
          onClick={onOpenTeacherPreview}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#9A9288] transition hover:bg-white hover:text-[#4A4540]"
        >
          <Lock className="h-3 w-3" />
          <span>{t.teacherPreviewBtn}</span>
        </button>
      </footer>
    </div>
  );
}
