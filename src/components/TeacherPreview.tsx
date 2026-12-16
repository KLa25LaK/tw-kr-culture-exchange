import { useEffect, useState } from 'react';
import { onValue, ref, update } from 'firebase/database';
import { getFirebaseDb } from '../firebaseConfig';
import type { Lang } from '../types';
import {
  ArrowLeft,
  Columns2,
  RotateCcw,
  ExternalLink,
  Users,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface TeacherPreviewProps {
  lang: Lang;
  onExit: () => void;
}

// Completely isolated room dedicated ONLY to Teacher Dual-View testing (never touches student rooms!)
const DUAL_VIEW_ROOM = 'TEACHER_DUAL_TEST';
const SLOTS = [1, 2, 3, 4, 5] as const;

const DUAL_COPY: Record<
  Lang,
  {
    headerTitle: string;
    pickerBadge: string;
    pickerTitle: string;
    pickerDesc: string;
    roomBadge: string;
    accountLabel: (n: number) => string;
    accountSub: (n: number) => string;
    inUse: string;
    available: string;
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
    headerTitle: '教師雙視角測試',
    pickerBadge: '獨立雙視角測試區（不影響學生房間）',
    pickerTitle: '請選擇一組雙視角測試帳號',
    pickerDesc:
      '此區與學生的正式房、測試房完全獨立。進入後可同時操作台灣組與韓國組畫面，想重測時直接點右上角「重置測試進度」即可！',
    roomBadge: '雙視角專屬測試房',
    accountLabel: (n) => `測試帳號 ${n}`,
    accountSub: (n) => `台灣「測試${n}(台)」 × 韓國「테스트${n}(한)」`,
    inUse: '使用中（請選別組）',
    available: '可進入',
    backBtn: '返回學生首頁',
    changeAccountBtn: '切換測試帳號',
    resetBtn: '重置測試進度',
    resetDone: '已重置！',
    twPaneTitle: (n) => `🇹🇼 台灣組畫面（測試${n}）`,
    twPaneHint: '預設繁中，可於右上角自由切換語言',
    krPaneTitle: (n) => `🇰🇷 韓國組畫面（테스트${n}）`,
    krPaneHint: '預設韓文，可於右上角自由切換語言',
    openTab: '獨立分頁',
  },
  ko: {
    headerTitle: '교사 양쪽 화면 테스트',
    pickerBadge: '독립 테스트 공간 (학생 방과 분리)',
    pickerTitle: '양쪽 화면 테스트 계정을 선택하세요',
    pickerDesc:
      '학생 방과 완전히 분리된 테스트 공간입니다. 입장 후 대만·한국 양쪽 화면을 동시에 체험하고, 우측 상단 버튼으로 언제든 직접 초기화할 수 있어요.',
    roomBadge: '교사 전용 테스트 방',
    accountLabel: (n) => `테스트 계정 ${n}`,
    accountSub: (n) => `대만 「測試${n}(台)」 × 한국 「테스트${n}(한)」`,
    inUse: '사용 중 (다른 번호 선택)',
    available: '입장 가능',
    backBtn: '학생 홈으로',
    changeAccountBtn: '계정 변경',
    resetBtn: '테스트 초기화',
    resetDone: '초기화됨!',
    twPaneTitle: (n) => `🇹🇼 대만 팀 화면 (測試${n})`,
    twPaneHint: '기본 번체 중국어',
    krPaneTitle: (n) => `🇰🇷 한국 팀 화면 (테스트${n})`,
    krPaneHint: '기본 한국어',
    openTab: '새 탭',
  },
  en: {
    headerTitle: 'Teacher Dual-View Test',
    pickerBadge: 'Isolated Dual-View Sandbox (Separate from Student Rooms)',
    pickerTitle: 'Select a Dual-View Test Account',
    pickerDesc:
      'Completely separate from student Official & Test rooms. Enter any account below to test Taiwan × Korea screens side-by-side and reset anytime inside.',
    roomBadge: 'Dual-View Test Room',
    accountLabel: (n) => `Test Account ${n}`,
    accountSub: (n) => `Taiwan "測試${n}(台)" × Korea "테스트${n}(한)"`,
    inUse: 'In Use (Pick Another)',
    available: 'Available',
    backBtn: 'Back to Student Home',
    changeAccountBtn: 'Switch Account',
    resetBtn: 'Reset Test Progress',
    resetDone: 'Reset!',
    twPaneTitle: (n) => `🇹🇼 Taiwan View (測試${n})`,
    twPaneHint: 'Starts in Traditional Chinese',
    krPaneTitle: (n) => `🇰🇷 Korea View (테스트${n})`,
    krPaneHint: 'Starts in Korean',
    openTab: 'New Tab',
  },
};

export function TeacherPreview({ lang, onExit }: TeacherPreviewProps) {
  const copy = DUAL_COPY[lang];
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [occupiedSlots, setOccupiedSlots] = useState<Set<number>>(new Set());
  const [roomCounts, setRoomCounts] = useState<{ tw: number; kr: number }>({ tw: 0, kr: 0 });
  const [justReset, setJustReset] = useState(false);

  // Watch live presence of the isolated teacher dual-view room only
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;
    const membersRef = ref(db, `rooms/${DUAL_VIEW_ROOM}/members`);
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
  }, []);

  // Self-reset ONLY the isolated dual-view test room
  const handleSelfReset = async () => {
    const db = getFirebaseDb();
    if (!db) return;
    const now = Date.now();
    await update(ref(db, `rooms/${DUAL_VIEW_ROOM}`), {
      code: DUAL_VIEW_ROOM,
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
      lastAnsweredQuestionIndex: null,
      preEndSnapshot: null,
      updatedAt: now,
      lastEvent: { kind: 'room_reset', ts: now },
    });
    setJustReset(true);
    window.setTimeout(() => setJustReset(false), 1800);
  };

  // ===================== STEP 1: 5 DUAL-VIEW TEST ACCOUNTS PICKER =====================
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
              <span className="text-sm font-bold">{copy.headerTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold">
              <Users className="h-3.5 w-3.5 text-[#F09A6E]" />
              <span>
                🇹🇼{roomCounts.tw}/6 · 🇰🇷{roomCounts.kr}/6
              </span>
            </span>

            <button
              type="button"
              onClick={handleSelfReset}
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

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-4 py-6 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBEAD9] bg-[#ECF8F3] px-3 py-1 text-xs font-bold text-[#187051]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {copy.pickerBadge}
            </span>
            <h1 className="mt-2.5 text-2xl font-bold text-[#22201E] sm:text-3xl">
              {copy.pickerTitle}
            </h1>
            <p className="mx-auto mt-1.5 max-w-2xl text-xs leading-relaxed text-[#6B655E] sm:text-sm">
              {copy.pickerDesc}
            </p>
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
                  className={`group flex flex-col justify-between rounded-2xl border-2 p-4 text-left shadow-xs transition-all ${
                    isActive
                      ? 'cursor-not-allowed border-[#F0E3CE] bg-[#FCF8F2] opacity-70'
                      : 'cursor-pointer border-[#EAE4DC] bg-white hover:-translate-y-0.5 hover:border-[#22201E] hover:shadow-md'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9533F] to-[#2D63A8] text-sm font-bold text-white">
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

                    <h2 className="mt-3 text-base font-bold text-[#22201E]">
                      {copy.accountLabel(slot)}
                    </h2>
                    <p className="mt-0.5 text-xs leading-snug text-[#6B655E]">
                      {copy.accountSub(slot)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#F3EFE9] pt-2.5 text-xs font-bold">
                    <span className="truncate text-[#8A8278]">{copy.roomBadge}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#22201E] transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // ===================== STEP 2: LIVE SPLIT-SCREEN DUAL VIEW =====================
  const base = `${window.location.origin}${window.location.pathname}`;
  const twUrl = `${base}?room=${DUAL_VIEW_ROOM}&autoTeam=tw&autoLang=zh-TW&autoName=${encodeURIComponent(
    `測試${selectedSlot}(台)`
  )}&autoId=test_tw_${selectedSlot}&embed=1&hideRoomCode=1`;
  const krUrl = `${base}?room=${DUAL_VIEW_ROOM}&autoTeam=kr&autoLang=ko&autoName=${encodeURIComponent(
    `테스트${selectedSlot}(한)`
  )}&autoId=test_kr_${selectedSlot}&embed=1&hideRoomCode=1`;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#EFEBE4]">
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
            {copy.accountLabel(selectedSlot)} · {copy.roomBadge}
          </span>

          <button
            type="button"
            onClick={handleSelfReset}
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

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 p-2.5 lg:grid-cols-2">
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
            key={`tw-${selectedSlot}`}
            src={twUrl}
            title={`Taiwan Test ${selectedSlot}`}
            className="h-full w-full flex-1 border-0 bg-[#FAF8F5]"
          />
        </section>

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
            key={`kr-${selectedSlot}`}
            src={krUrl}
            title={`Korea Test ${selectedSlot}`}
            className="h-full w-full flex-1 border-0 bg-[#FAF8F5]"
          />
        </section>
      </div>
    </div>
  );
}
