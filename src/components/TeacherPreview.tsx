import { useEffect, useState } from 'react';
import { onValue, ref, update } from 'firebase/database';
import { getFirebaseDb } from '../firebaseConfig';
import type { Lang } from '../types';
import { UI } from '../data/i18n';
import {
  ArrowLeft,
  Columns2,
  RotateCcw,
  ExternalLink,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';

interface TeacherPreviewProps {
  lang: Lang;
  onExit: () => void;
}

const DEFAULT_TEACHER_ROOM = 'TEACHER_TEST';
const ROOM_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const SLOTS = [1, 2, 3, 4, 5] as const;

type RoomGroup = 'teacher' | 'official' | 'test';

const PREVIEW_TEXT: Record<
  Lang,
  {
    title: string;
    pickerBadge: string;
    pickerTitle: string;
    pickerDesc: string;
    stepRoomLabel: string;
    stepAccountLabel: string;
    teacherRoomTab: string;
    teacherRoomName: string;
    accountLabel: (n: number) => string;
    accountSub: (n: number) => string;
    inUse: string;
    available: string;
    enterBtn: string;
    backBtn: string;
    changeAccountBtn: string;
    resetBtn: string;
    resetDone: string;
    twPaneTitle: (n: number) => string;
    twPaneHint: string;
    krPaneTitle: (n: number) => string;
    krPaneHint: string;
    openTab: string;
  }
> = {
  'zh-TW': {
    title: '教師雙視角同步測試頁',
    pickerBadge: '教師測試專區（已解鎖）',
    pickerTitle: '自由選擇房間與雙視角測試帳號',
    pickerDesc:
      '先選擇要測試的房間（教師專屬測試房、正式 1–8 或測試 1–8），再點任一組雙視角測試帳號即可直接進入，免再輸入密碼。',
    stepRoomLabel: '1. 選擇要進入的房間',
    stepAccountLabel: '2. 點選測試帳號直接進入（支援 5 對 5 同步測試）',
    teacherRoomTab: '教師專屬測試房',
    teacherRoomName: '教師測試房',
    accountLabel: (n) => `測試帳號 ${n}`,
    accountSub: (n) => `台灣「測試${n}(台)」 × 韓國「테스트${n}(한)」`,
    inUse: '使用中（請選別組）',
    available: '可進入',
    enterBtn: '直接進入雙視角',
    backBtn: '返回首頁',
    changeAccountBtn: '切換房間／帳號',
    resetBtn: '重置此房進度',
    resetDone: '已重置！',
    twPaneTitle: (n) => `🇹🇼 台灣組畫面（測試${n}）`,
    twPaneHint: '預設繁中，可於右上角自由切換語言',
    krPaneTitle: (n) => `🇰🇷 韓國組畫面（테스트${n}）`,
    krPaneHint: '預設韓文，可於右上角自由切換語言',
    openTab: '獨立分頁',
  },
  ko: {
    title: '교사용 양쪽 화면 동기화 테스트',
    pickerBadge: '교사 테스트 공간 (잠금 해제됨)',
    pickerTitle: '방과 양쪽 화면 테스트 계정을 자유롭게 선택하세요',
    pickerDesc:
      '테스트할 방(교사 전용 방, 정식 1–8, 테스트 1–8)을 고른 뒤 테스트 계정을 누르면 추가 비밀번호 없이 바로 입장합니다.',
    stepRoomLabel: '1. 입장할 방 선택',
    stepAccountLabel: '2. 테스트 계정 클릭하여 바로 입장 (최대 5대5 테스트)',
    teacherRoomTab: '교사 전용 방',
    teacherRoomName: '교사 테스트 방',
    accountLabel: (n) => `테스트 계정 ${n}`,
    accountSub: (n) => `대만 「測試${n}(台)」 × 한국 「테스트${n}(한)」`,
    inUse: '사용 중 (다른 번호 선택)',
    available: '입장 가능',
    enterBtn: '양쪽 화면 열기',
    backBtn: '홈으로',
    changeAccountBtn: '방/계정 변경',
    resetBtn: '이 방 초기화',
    resetDone: '초기화됨!',
    twPaneTitle: (n) => `🇹🇼 대만 팀 화면 (測試${n})`,
    twPaneHint: '기본 번체 중국어 (우측 상단 언어 전환)',
    krPaneTitle: (n) => `🇰🇷 한국 팀 화면 (테스트${n})`,
    krPaneHint: '기본 한국어 (우측 상단 언어 전환)',
    openTab: '새 탭',
  },
  en: {
    title: 'Teacher Split-Screen Test',
    pickerBadge: 'Teacher Test Area (Unlocked)',
    pickerTitle: 'Choose Any Room & Dual-View Test Account',
    pickerDesc:
      'Pick any room (Teacher Room, Official 1–8, or Test 1–8), then click any test account to jump straight into live dual-view testing.',
    stepRoomLabel: '1. Choose a Room',
    stepAccountLabel: '2. Click a Test Account to Enter (up to 5v5 live sync)',
    teacherRoomTab: 'Teacher Room',
    teacherRoomName: 'Teacher Room',
    accountLabel: (n) => `Test Account ${n}`,
    accountSub: (n) => `Taiwan "測試${n}(台)" × Korea "테스트${n}(한)"`,
    inUse: 'In Use (Pick Another)',
    available: 'Available',
    enterBtn: 'Open Dual View',
    backBtn: 'Back to Lobby',
    changeAccountBtn: 'Switch Room / Account',
    resetBtn: 'Reset This Room',
    resetDone: 'Reset!',
    twPaneTitle: (n) => `🇹🇼 Taiwan View (測試${n})`,
    twPaneHint: 'Starts in Traditional Chinese',
    krPaneTitle: (n) => `🇰🇷 Korea View (테스트${n})`,
    krPaneHint: 'Starts in Korean',
    openTab: 'New Tab',
  },
};

export function TeacherPreview({ lang, onExit }: TeacherPreviewProps) {
  const copy = PREVIEW_TEXT[lang];
  const t = UI[lang];

  const [roomGroup, setRoomGroup] = useState<RoomGroup>('teacher');
  const [selectedRoomCode, setSelectedRoomCode] = useState<string>(DEFAULT_TEACHER_ROOM);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  const [occupiedSlots, setOccupiedSlots] = useState<Set<number>>(new Set());
  const [roomCounts, setRoomCounts] = useState<{ tw: number; kr: number }>({ tw: 0, kr: 0 });
  const [justReset, setJustReset] = useState(false);

  const getRoomDisplayName = (code: string): string => {
    if (code === DEFAULT_TEACHER_ROOM) return copy.teacherRoomName;
    const officialMatch = /^ROOM([1-8])$/.exec(code);
    if (officialMatch) return t.officialRoomName(Number(officialMatch[1]));
    const testMatch = /^TEST([1-8])$/.exec(code);
    if (testMatch) return t.testRoomName(Number(testMatch[1]));
    return code;
  };

  // Watch live presence of the currently selected room
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;
    const membersRef = ref(db, `rooms/${selectedRoomCode}/members`);
    const unsub = onValue(membersRef, (snap) => {
      const val = snap.val() as {
        tw?: Record<string, { id: string }>;
        kr?: Record<string, { id: string }>;
      } | null;
      const twKeys = val?.tw ? Object.keys(val.tw) : [];
      const krKeys = val?.kr ? Object.keys(val.kr) : [];
      setRoomCounts({ tw: twKeys.length, kr: krKeys.length });

      const active = new Set<number>();
      for (const n of SLOTS) {
        if (twKeys.includes(`auto_test_tw_${n}`) || krKeys.includes(`auto_test_kr_${n}`)) {
          active.add(n);
        }
      }
      setOccupiedSlots(active);
    });
    return () => unsub();
  }, [selectedRoomCode]);

  const handleGroupChange = (nextGroup: RoomGroup) => {
    setRoomGroup(nextGroup);
    if (nextGroup === 'teacher') setSelectedRoomCode(DEFAULT_TEACHER_ROOM);
    else if (nextGroup === 'official') setSelectedRoomCode('ROOM1');
    else setSelectedRoomCode('TEST1');
  };

  const handleResetSelectedRoom = async () => {
    const db = getFirebaseDb();
    if (!db) return;
    const now = Date.now();
    await update(ref(db, `rooms/${selectedRoomCode}`), {
      code: selectedRoomCode,
      presentingTeam: 'tw',
      phase: 'selecting',
      currentTopicId: null,
      completedTopicIds: {},
      discussedHistory: {},
      activeQuestionIndex: null,
      activeQuestionOwnerId: null,
      activeQuestionOwnerName: null,
      activeResponderId: null,
      activeResponderName: null,
      askedQuestionIndices: {},
      preEndSnapshot: null,
      lastAnsweredQuestionIndex: null,
      updatedAt: now,
      lastEvent: { kind: 'room_reset', ts: now },
    });
    setJustReset(true);
    window.setTimeout(() => setJustReset(false), 1800);
  };

  const currentRoomLabel = getRoomDisplayName(selectedRoomCode);

  // ===================== STEP 1: FREE ROOM + 5 TEST ACCOUNTS PICKER =====================
  if (selectedSlot === null) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#363330] bg-[#22201E] px-4 py-2.5 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{copy.backBtn}</span>
            </button>
            <div className="flex items-center gap-2">
              <Columns2 className="h-4 w-4 text-[#F09A6E]" />
              <span className="text-sm font-bold">{copy.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold">
              <Users className="h-3.5 w-3.5 text-[#F09A6E]" />
              <span>
                {currentRoomLabel} · 🇹🇼{roomCounts.tw}/6 · 🇰🇷{roomCounts.kr}/6
              </span>
            </span>

            <button
              type="button"
              onClick={handleResetSelectedRoom}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D9533F] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#C44532]"
            >
              {justReset ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" />
              )}
              <span>{justReset ? copy.resetDone : copy.resetBtn}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-5 px-4 py-5 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBEAD9] bg-[#ECF8F3] px-3 py-1 text-xs font-bold text-[#187051]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {copy.pickerBadge}
            </span>
            <h1 className="mt-2 text-xl font-bold text-[#22201E] sm:text-2xl">
              {copy.pickerTitle}
            </h1>
            <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-[#6B655E] sm:text-sm">
              {copy.pickerDesc}
            </p>
          </div>

          {/* Step 1: Room Selector (Teacher Room / Official 1-8 / Test 1-8) */}
          <section className="rounded-3xl border border-[#EAE4DC] bg-white p-4 shadow-xs">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#22201E] sm:text-sm">
                {copy.stepRoomLabel}
              </span>
              <div className="inline-flex rounded-xl bg-[#F3EFE9] p-1">
                <button
                  type="button"
                  onClick={() => handleGroupChange('teacher')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    roomGroup === 'teacher'
                      ? 'bg-[#22201E] text-white'
                      : 'text-[#6B655E] hover:text-[#22201E]'
                  }`}
                >
                  <Columns2 className="h-3 w-3" />
                  <span>{copy.teacherRoomTab}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGroupChange('official')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    roomGroup === 'official'
                      ? 'bg-[#D9533F] text-white'
                      : 'text-[#6B655E] hover:text-[#22201E]'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>{t.officialRoomsTab}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGroupChange('test')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    roomGroup === 'test'
                      ? 'bg-[#1F8A64] text-white'
                      : 'text-[#6B655E] hover:text-[#22201E]'
                  }`}
                >
                  <FlaskConical className="h-3 w-3" />
                  <span>{t.testRoomsTab}</span>
                </button>
              </div>
            </div>

            {roomGroup !== 'teacher' && (
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {ROOM_NUMBERS.map((num) => {
                  const code = roomGroup === 'official' ? `ROOM${num}` : `TEST${num}`;
                  const label =
                    roomGroup === 'official' ? t.officialRoomName(num) : t.testRoomName(num);
                  const active = selectedRoomCode === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setSelectedRoomCode(code)}
                      className={`cursor-pointer rounded-xl border-2 px-2 py-2 text-xs font-bold transition ${
                        active
                          ? roomGroup === 'official'
                            ? 'border-[#D9533F] bg-[#D9533F] text-white'
                            : 'border-[#1F8A64] bg-[#1F8A64] text-white'
                          : 'border-[#EAE4DC] bg-[#FAF8F5] text-[#22201E] hover:border-[#CFC6B9] hover:bg-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Step 2: 5 Direct-Click Dual-View Test Accounts */}
          <section>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#22201E] sm:text-sm">
                {copy.stepAccountLabel}
              </span>
              <span className="text-xs font-semibold text-[#7A736A]">
                {currentRoomLabel}（🇹🇼{roomCounts.tw}/6 · 🇰🇷{roomCounts.kr}/6）
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SLOTS.map((slot) => {
                const isActive = occupiedSlots.has(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isActive}
                    onClick={() => setSelectedSlot(slot)}
                    className={`group flex flex-col justify-between rounded-2xl border-2 p-3.5 text-left shadow-xs transition-all ${
                      isActive
                        ? 'cursor-not-allowed border-[#F0E3CE] bg-[#FCF8F2] opacity-70'
                        : 'cursor-pointer border-[#EAE4DC] bg-white hover:-translate-y-0.5 hover:border-[#22201E] hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9533F] to-[#2D63A8] text-xs font-bold text-white">
                          {slot}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? 'bg-[#FFF3E0] text-[#B86E14]'
                              : 'bg-[#ECF8F3] text-[#1F8A64]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? 'bg-[#D98218]' : 'bg-[#1F8A64]'
                            }`}
                          />
                          {isActive ? copy.inUse : copy.available}
                        </span>
                      </div>

                      <h2 className="mt-2.5 text-sm font-bold text-[#22201E]">
                        {copy.accountLabel(slot)}
                      </h2>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#6B655E]">
                        {copy.accountSub(slot)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#F3EFE9] pt-2 text-[11px] font-bold">
                      <span className="truncate text-[#8A8278]">{currentRoomLabel}</span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[#22201E] transition-transform group-hover:translate-x-0.5">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    );
  }

  // ===================== STEP 2: LIVE SPLIT-SCREEN DUAL VIEW =====================
  const base = `${window.location.origin}${window.location.pathname}`;
  const hideFlag = selectedRoomCode === DEFAULT_TEACHER_ROOM ? '&hideRoomCode=1' : '';
  const twUrl = `${base}?room=${selectedRoomCode}&autoTeam=tw&autoLang=zh-TW&autoName=${encodeURIComponent(
    `測試${selectedSlot}(台)`
  )}&autoId=test_tw_${selectedSlot}&embed=1${hideFlag}`;
  const krUrl = `${base}?room=${selectedRoomCode}&autoTeam=kr&autoLang=ko&autoName=${encodeURIComponent(
    `테스트${selectedSlot}(한)`
  )}&autoId=test_kr_${selectedSlot}&embed=1${hideFlag}`;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#EFEBE4]">
      {/* Compact Teacher Control Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#363330] bg-[#22201E] px-3 py-2 text-white sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedSlot(null)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{copy.changeAccountBtn}</span>
          </button>

          {/* Quick Account Switcher 1-5 (disables slots already occupied by others) */}
          <div className="hidden items-center gap-1 rounded-xl bg-white/10 p-1 sm:flex">
            {SLOTS.map((slot) => {
              const occupiedByOther = occupiedSlots.has(slot) && slot !== selectedSlot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={occupiedByOther}
                  onClick={() => setSelectedSlot(slot)}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition ${
                    selectedSlot === slot
                      ? 'bg-white text-[#22201E]'
                      : occupiedByOther
                        ? 'cursor-not-allowed text-white/30 line-through'
                        : 'cursor-pointer text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  #{slot}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white/95">
            {copy.accountLabel(selectedSlot)} · {currentRoomLabel}
          </span>

          <button
            type="button"
            onClick={handleResetSelectedRoom}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#D9533F] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#C44532]"
          >
            {justReset ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            <span>{justReset ? copy.resetDone : copy.resetBtn}</span>
          </button>
        </div>
      </header>

      {/* Split-Screen Live Panes */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 p-2.5 lg:grid-cols-2">
        {/* Left: Taiwan Team */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border-2 border-[#E7B6AE] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#F3DDD9] bg-[#FDF1EE] px-3.5 py-1.5">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#C84330] sm:text-sm">
                {copy.twPaneTitle(selectedSlot)}
              </span>
              <span className="ml-2 hidden text-[11px] text-[#9A554A] xl:inline">
                {copy.twPaneHint}
              </span>
            </div>
            <a
              href={twUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-[#C84330] hover:bg-white"
            >
              <ExternalLink className="h-3 w-3" />
              <span>{copy.openTab}</span>
            </a>
          </div>
          <iframe
            key={`tw-${selectedRoomCode}-${selectedSlot}`}
            src={twUrl}
            title={`Taiwan Test ${selectedSlot}`}
            className="h-full w-full flex-1 border-0 bg-[#FAF8F5]"
          />
        </section>

        {/* Right: Korea Team */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border-2 border-[#B7CEE8] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#DCE8F6] bg-[#EEF4FC] px-3.5 py-1.5">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#245391] sm:text-sm">
                {copy.krPaneTitle(selectedSlot)}
              </span>
              <span className="ml-2 hidden text-[11px] text-[#4C6C96] xl:inline">
                {copy.krPaneHint}
              </span>
            </div>
            <a
              href={krUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-[#245391] hover:bg-white"
            >
              <ExternalLink className="h-3 w-3" />
              <span>{copy.openTab}</span>
            </a>
          </div>
          <iframe
            key={`kr-${selectedRoomCode}-${selectedSlot}`}
            src={krUrl}
            title={`Korea Test ${selectedSlot}`}
            className="h-full w-full flex-1 border-0 bg-[#FAF8F5]"
          />
        </section>
      </div>
    </div>
  );
}
