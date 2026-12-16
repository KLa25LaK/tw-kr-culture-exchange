import { useEffect, useState } from 'react';
import { onValue, ref, update } from 'firebase/database';
import { getFirebaseDb } from '../firebaseConfig';
import type { Lang, Member, Phase, Team } from '../types';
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
  LayoutGrid,
  Trash2,
  Crown,
  X,
} from 'lucide-react';

interface TeacherPreviewProps {
  lang: Lang;
  onExit: () => void;
}

const DEFAULT_TEACHER_ROOM = 'TEACHER_TEST';
const ROOM_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const OFFICIAL_CODES = ROOM_NUMBERS.map((n) => `ROOM${n}`);
const TEST_CODES = ROOM_NUMBERS.map((n) => `TEST${n}`);
const ALL_ROOM_CODES = [...OFFICIAL_CODES, ...TEST_CODES, DEFAULT_TEACHER_ROOM];
const SLOTS = [1, 2, 3, 4, 5] as const;

type TeacherTab = 'dashboard' | 'dual';
type RoomGroup = 'teacher' | 'official' | 'test';

interface RoomOverview {
  code: string;
  twMembers: Member[];
  krMembers: Member[];
  twLeaderId: string | null;
  phase: Phase;
  presentingTeam: Team;
  completedCount: number;
  currentTopicId: string | null;
}

interface RawRoomSnapshot {
  phase?: Phase;
  presentingTeam?: Team;
  currentTopicId?: string | null;
  completedTopicIds?: Record<string, boolean> | string[];
  leaders?: { tw?: string | null; kr?: string | null };
  members?: {
    tw?: Record<string, Member>;
    kr?: Record<string, Member>;
  };
}

const DASH_COPY: Record<
  Lang,
  {
    headerTitle: string;
    tabDashboard: string;
    tabDual: string;
    backBtn: string;
    bulkSectionTitle: string;
    resetAllOfficial: string;
    resetAllTest: string;
    resetAllClearAll: string;
    confirmResetOfficial: string;
    confirmResetTest: string;
    confirmClearAll: string;
    bulkSuccess: string;
    sectionOfficial: string;
    sectionTest: string;
    sectionTeacher: string;
    teacherRoomName: string;
    teacherRoomTab: string;
    idleStatus: string;
    phaseLabel: Record<Phase, string>;
    topicsProgress: (done: number) => string;
    resetProgressBtn: string;
    clearRoomBtn: string;
    openDualBtn: string;
    confirmResetOne: (label: string) => string;
    confirmClearOne: (label: string) => string;
    confirmKick: (name: string, label: string) => string;
    emptyMembers: string;
    // Dual view copy
    dualPickerTitle: string;
    dualPickerDesc: string;
    stepRoomLabel: string;
    stepAccountLabel: string;
    accountLabel: (n: number) => string;
    accountSub: (n: number) => string;
    inUse: string;
    available: string;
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
    headerTitle: '教師後台管理中心',
    tabDashboard: '房間總管（全部 17 間）',
    tabDual: '雙視角測試',
    backBtn: '返回首頁',
    bulkSectionTitle: '一鍵批次重置（換班／開課前清場）',
    resetAllOfficial: '重置全部 8 間正式房進度',
    resetAllTest: '重置全部 8 間測試房進度',
    resetAllClearAll: '全部 17 間房重置＋清空所有成員',
    confirmResetOfficial: '確定要將「正式 1 ～ 正式 8」全部 8 間房的討論進度歸零（從台灣第一輪重新開始）嗎？',
    confirmResetTest: '確定要將「測試 1 ～ 測試 8」全部 8 間房的討論進度歸零嗎？',
    confirmClearAll:
      '確定要重置並清空全部 17 間房（正式 1–8、測試 1–8、教師測試房）的進度與所有成員嗎？線上學生會退回首頁。',
    bulkSuccess: '已完成重置！',
    sectionOfficial: '正式交流房間（1–8）',
    sectionTest: '練習測試房間（1–8）',
    sectionTeacher: '教師專屬測試房',
    teacherRoomName: '教師測試房',
    teacherRoomTab: '教師專屬測試房',
    idleStatus: '目前無人',
    phaseLabel: {
      selecting: '選題中',
      introducing: '介紹中',
      qa: '提問中',
      summary: '總結畫面',
      all_done: '全部完成',
    },
    topicsProgress: (done) => `進度 ${done}/14 主題`,
    resetProgressBtn: '重置進度',
    clearRoomBtn: '清場',
    openDualBtn: '雙視角',
    confirmResetOne: (label) => `確定要重置「${label}」的討論進度（從台灣第 1 輪重來）嗎？`,
    confirmClearOne: (label) => `確定要清空「${label}」的所有進度與成員（含斷線帳號）嗎？`,
    confirmKick: (name, label) => `確定要從「${label}」移出「${name}」嗎？`,
    emptyMembers: '尚無學生在線',
    dualPickerTitle: '自由選擇房間與雙視角測試帳號',
    dualPickerDesc:
      '先選擇要測試的房間（教師專屬測試房、正式 1–8 或測試 1–8），再點任一組雙視角測試帳號即可直接進入。',
    stepRoomLabel: '1. 選擇要進入的房間',
    stepAccountLabel: '2. 點選測試帳號直接進入（支援 6 對 6 同步測試）',
    accountLabel: (n) => `測試帳號 ${n}`,
    accountSub: (n) => `台灣「測試${n}(台)」 × 韓國「테스트${n}(한)」`,
    inUse: '使用中（請選別組）',
    available: '可進入',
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
    headerTitle: '교사 관리 대시보드',
    tabDashboard: '전체 방 관리 (17개)',
    tabDual: '양쪽 화면 테스트',
    backBtn: '홈으로',
    bulkSectionTitle: '일괄 초기화 (수업 전/반 교체 시)',
    resetAllOfficial: '정식 방 1–8 진행 초기화',
    resetAllTest: '테스트 방 1–8 진행 초기화',
    resetAllClearAll: '전체 17개 방 초기화 + 멤버 비우기',
    confirmResetOfficial: '정식 방 1~8의 모든 진행 기록을 초기화할까요?',
    confirmResetTest: '테스트 방 1~8의 모든 진행 기록을 초기화할까요?',
    confirmClearAll: '전체 17개 방의 진행 기록과 접속 멤버를 모두 비울까요?',
    bulkSuccess: '초기화 완료!',
    sectionOfficial: '정식 교류 방 (1–8)',
    sectionTest: '연습 테스트 방 (1–8)',
    sectionTeacher: '교사 전용 테스트 방',
    teacherRoomName: '교사 테스트 방',
    teacherRoomTab: '교사 전용 방',
    idleStatus: '비어 있음',
    phaseLabel: {
      selecting: '주제 선택 중',
      introducing: '소개 중',
      qa: '질문 중',
      summary: '마무리 화면',
      all_done: '모두 완료',
    },
    topicsProgress: (done) => `진행 ${done}/14 주제`,
    resetProgressBtn: '진행 초기화',
    clearRoomBtn: '방 비우기',
    openDualBtn: '양쪽 보기',
    confirmResetOne: (label) => `「${label}」의 진행 기록을 초기화할까요?`,
    confirmClearOne: (label) => `「${label}」의 진행 기록과 멤버를 모두 비울까요?`,
    confirmKick: (name, label) => `「${label}」에서 「${name}」님을 내보낼까요?`,
    emptyMembers: '접속 중인 학생 없음',
    dualPickerTitle: '방과 양쪽 화면 테스트 계정을 선택하세요',
    dualPickerDesc: '테스트할 방을 고른 뒤 테스트 계정을 누르면 바로 입장합니다.',
    stepRoomLabel: '1. 입장할 방 선택',
    stepAccountLabel: '2. 테스트 계정 클릭 (최대 6대6 동기화)',
    accountLabel: (n) => `테스트 계정 ${n}`,
    accountSub: (n) => `대만 「測試${n}(台)」 × 한국 「테스트${n}(한)」`,
    inUse: '사용 중 (다른 번호 선택)',
    available: '입장 가능',
    changeAccountBtn: '방/계정 변경',
    resetBtn: '이 방 초기화',
    resetDone: '초기화됨!',
    twPaneTitle: (n) => `🇹🇼 대만 팀 화면 (測試${n})`,
    twPaneHint: '기본 번체 중국어',
    krPaneTitle: (n) => `🇰🇷 한국 팀 화면 (테스트${n})`,
    krPaneHint: '기본 한국어',
    openTab: '새 탭',
  },
  en: {
    headerTitle: 'Teacher Dashboard',
    tabDashboard: 'All Rooms (17)',
    tabDual: 'Dual-View Test',
    backBtn: 'Back to Lobby',
    bulkSectionTitle: 'Bulk Reset Controls (Between Classes)',
    resetAllOfficial: 'Reset All 8 Official Rooms',
    resetAllTest: 'Reset All 8 Test Rooms',
    resetAllClearAll: 'Reset & Clear All 17 Rooms (+ Members)',
    confirmResetOfficial: 'Reset progress for all 8 Official Rooms back to Taiwan Round 1?',
    confirmResetTest: 'Reset progress for all 8 Test Rooms back to Taiwan Round 1?',
    confirmClearAll:
      'Reset progress AND remove all members across all 17 rooms? Online students will return to the lobby.',
    bulkSuccess: 'Reset complete!',
    sectionOfficial: 'Official Rooms (1–8)',
    sectionTest: 'Test Rooms (1–8)',
    sectionTeacher: 'Teacher Test Room',
    teacherRoomName: 'Teacher Room',
    teacherRoomTab: 'Teacher Room',
    idleStatus: 'Empty',
    phaseLabel: {
      selecting: 'Picking Topic',
      introducing: 'Presenting',
      qa: 'Q&A',
      summary: 'Summary',
      all_done: 'Completed',
    },
    topicsProgress: (done) => `${done}/14 Topics`,
    resetProgressBtn: 'Reset Progress',
    clearRoomBtn: 'Clear Room',
    openDualBtn: 'Dual View',
    confirmResetOne: (label) => `Reset discussion progress in "${label}"?`,
    confirmClearOne: (label) => `Reset progress AND clear all members in "${label}"?`,
    confirmKick: (name, label) => `Remove "${name}" from "${label}"?`,
    emptyMembers: 'No students online',
    dualPickerTitle: 'Choose Any Room & Dual-View Test Account',
    dualPickerDesc: 'Pick any room, then click any test account to open live Taiwan × Korea views.',
    stepRoomLabel: '1. Choose a Room',
    stepAccountLabel: '2. Click a Test Account (up to 6v6 sync)',
    accountLabel: (n) => `Test Account ${n}`,
    accountSub: (n) => `Taiwan "測試${n}(台)" × Korea "테스트${n}(한)"`,
    inUse: 'In Use (Pick Another)',
    available: 'Available',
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

function countCompleted(val?: Record<string, boolean> | string[]): number {
  if (!val) return 0;
  if (Array.isArray(val)) return val.filter(Boolean).length;
  return Object.keys(val).filter((k) => Boolean(val[k])).length;
}

export function TeacherPreview({ lang, onExit }: TeacherPreviewProps) {
  const copy = DASH_COPY[lang];
  const t = UI[lang];

  const [activeTab, setActiveTab] = useState<TeacherTab>('dashboard');
  const [roomsMap, setRoomsMap] = useState<Record<string, RoomOverview>>({});
  const [bulkBanner, setBulkBanner] = useState<string | null>(null);

  // Dual-view tab state
  const [roomGroup, setRoomGroup] = useState<RoomGroup>('teacher');
  const [selectedRoomCode, setSelectedRoomCode] = useState<string>(DEFAULT_TEACHER_ROOM);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [justReset, setJustReset] = useState(false);

  const getRoomDisplayName = (code: string): string => {
    if (code === DEFAULT_TEACHER_ROOM) return copy.teacherRoomName;
    const officialMatch = /^ROOM([1-8])$/.exec(code);
    if (officialMatch) return t.officialRoomName(Number(officialMatch[1]));
    const testMatch = /^TEST([1-8])$/.exec(code);
    if (testMatch) return t.testRoomName(Number(testMatch[1]));
    return code;
  };

  // Subscribe live to all 17 rooms (each under rooms/$roomId, 100% compatible with existing Firebase rules!)
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;

    const unsubs = ALL_ROOM_CODES.map((code) =>
      onValue(ref(db, `rooms/${code}`), (snap) => {
        const raw = snap.val() as RawRoomSnapshot | null;
        const twMembers = raw?.members?.tw ? Object.values(raw.members.tw) : [];
        const krMembers = raw?.members?.kr ? Object.values(raw.members.kr) : [];
        const overview: RoomOverview = {
          code,
          twMembers,
          krMembers,
          twLeaderId: raw?.leaders?.tw ?? null,
          phase: raw?.phase || 'selecting',
          presentingTeam: raw?.presentingTeam === 'kr' ? 'kr' : 'tw',
          completedCount: countCompleted(raw?.completedTopicIds),
          currentTopicId: raw?.currentTopicId ?? null,
        };
        setRoomsMap((prev) => ({ ...prev, [code]: overview }));
      })
    );

    return () => {
      for (const u of unsubs) u();
    };
  }, []);

  const resetRooms = async (codes: string[], clearMembers: boolean) => {
    const db = getFirebaseDb();
    if (!db) return;
    const now = Date.now();

    await Promise.all(
      codes.map((code) => {
        const payload: Record<string, unknown> = {
          code,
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
        };
        if (clearMembers) {
          payload.members = null;
          payload.leaders = null;
        }
        return update(ref(db, `rooms/${code}`), payload);
      })
    );

    setBulkBanner(copy.bulkSuccess);
    window.setTimeout(() => setBulkBanner(null), 2200);
  };

  const kickFromRoom = async (roomCode: string, memberId: string, team: Team) => {
    const db = getFirebaseDb();
    if (!db) return;
    const overview = roomsMap[roomCode];
    const updates: Record<string, unknown> = {
      [`members/${team}/${memberId}`]: null,
      updatedAt: Date.now(),
    };
    if (team === 'tw' && overview?.twLeaderId === memberId) {
      updates['leaders/tw'] = null;
    }
    await update(ref(db, `rooms/${roomCode}`), updates);
  };

  const jumpToDualView = (code: string) => {
    if (code === DEFAULT_TEACHER_ROOM) setRoomGroup('teacher');
    else if (code.startsWith('ROOM')) setRoomGroup('official');
    else setRoomGroup('test');
    setSelectedRoomCode(code);
    setSelectedSlot(null);
    setActiveTab('dual');
  };

  const handleGroupChange = (nextGroup: RoomGroup) => {
    setRoomGroup(nextGroup);
    if (nextGroup === 'teacher') setSelectedRoomCode(DEFAULT_TEACHER_ROOM);
    else if (nextGroup === 'official') setSelectedRoomCode('ROOM1');
    else setSelectedRoomCode('TEST1');
  };

  const handleResetSelectedRoom = async () => {
    await resetRooms([selectedRoomCode], false);
    setJustReset(true);
    window.setTimeout(() => setJustReset(false), 1800);
  };

  const selectedRoomOverview = roomsMap[selectedRoomCode];
  const selectedTwCount = selectedRoomOverview?.twMembers.length ?? 0;
  const selectedKrCount = selectedRoomOverview?.krMembers.length ?? 0;
  const occupiedSlots = new Set<number>();
  if (selectedRoomOverview) {
    const ids = new Set([
      ...selectedRoomOverview.twMembers.map((m) => m.id),
      ...selectedRoomOverview.krMembers.map((m) => m.id),
    ]);
    for (const n of SLOTS) {
      if (ids.has(`auto_test_tw_${n}`) || ids.has(`auto_test_kr_${n}`)) {
        occupiedSlots.add(n);
      }
    }
  }

  const currentRoomLabel = getRoomDisplayName(selectedRoomCode);

  // ===================== SPLIT-SCREEN ACTIVE VIEW (when a Dual-View test slot is open) =====================
  if (activeTab === 'dual' && selectedSlot !== null) {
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
              key={`tw-${selectedRoomCode}-${selectedSlot}`}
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

  // Helper to render a single room card in the Teacher Dashboard
  const renderRoomCard = (code: string) => {
    const info = roomsMap[code];
    const tw = info?.twMembers ?? [];
    const kr = info?.krMembers ?? [];
    const total = tw.length + kr.length;
    const completed = info?.completedCount ?? 0;
    const label = getRoomDisplayName(code);
    const hasActivity = total > 0 || completed > 0 || info?.phase !== 'selecting';
    const isTest = code.startsWith('TEST');
    const isTeacherRoom = code === DEFAULT_TEACHER_ROOM;

    return (
      <div
        key={code}
        className={`flex flex-col justify-between rounded-2xl border-2 bg-white p-3.5 shadow-2xs transition ${
          total > 0
            ? isTest
              ? 'border-[#BCE2CE] bg-[#FAFEFC]'
              : 'border-[#E6D5C8] bg-white'
            : 'border-[#ECE6DE]'
        }`}
      >
        <div>
          {/* Card top row: Room name + Live status */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-lg px-2 py-0.5 text-xs font-bold text-white ${
                isTeacherRoom
                  ? 'bg-[#22201E]'
                  : isTest
                    ? 'bg-[#1F8A64]'
                    : 'bg-[#D9533F]'
              }`}
            >
              {label}
            </span>

            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                total > 0
                  ? 'bg-[#ECF8F3] text-[#187051]'
                  : 'bg-[#F3EFE9] text-[#8A8278]'
              }`}
            >
              {total > 0
                ? `${t.teamShort[info?.presentingTeam ?? 'tw']} · ${copy.phaseLabel[info?.phase ?? 'selecting']}`
                : copy.idleStatus}
            </span>
          </div>

          {/* Headcount + topic progress */}
          <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#5E5851]">
            <span>
              🇹🇼 {tw.length}/6 · 🇰🇷 {kr.length}/6
            </span>
            <span className="text-[11px] text-[#7A736A]">{copy.topicsProgress(completed)}</span>
          </div>

          {/* Online member pills with 1-click teacher kick */}
          <div className="mt-2 min-h-[34px] rounded-xl bg-[#FAF8F5] p-2">
            {total === 0 ? (
              <span className="text-[11px] text-[#A29A90]">{copy.emptyMembers}</span>
            ) : (
              <div className="flex flex-wrap gap-1">
                {tw.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FDF1EE] px-2 py-0.5 text-[10px] font-semibold text-[#C84330]"
                  >
                    {info?.twLeaderId === m.id && <Crown className="h-2.5 w-2.5 text-[#C5821A]" />}
                    <span>🇹🇼{m.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(copy.confirmKick(m.name, label))) {
                          kickFromRoom(code, m.id, 'tw');
                        }
                      }}
                      title="Remove"
                      className="cursor-pointer rounded-full p-0.5 hover:bg-[#F5D6D0]"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                ))}
                {kr.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FC] px-2 py-0.5 text-[10px] font-semibold text-[#245391]"
                  >
                    <span>🇰🇷{m.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(copy.confirmKick(m.name, label))) {
                          kickFromRoom(code, m.id, 'kr');
                        }
                      }}
                      title="Remove"
                      className="cursor-pointer rounded-full p-0.5 hover:bg-[#D5E5F8]"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action buttons per room */}
        <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#F3EFE9] pt-2">
          <button
            type="button"
            disabled={!hasActivity}
            onClick={() => {
              if (window.confirm(copy.confirmResetOne(label))) {
                resetRooms([code], false);
              }
            }}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#E6DFD6] bg-white px-2 py-1.5 text-[11px] font-bold text-[#4A4540] transition hover:bg-[#F5F1EB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{copy.resetProgressBtn}</span>
          </button>

          <button
            type="button"
            disabled={!hasActivity}
            onClick={() => {
              if (window.confirm(copy.confirmClearOne(label))) {
                resetRooms([code], true);
              }
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#F0D5CF] bg-[#FDF7F5] px-2 py-1.5 text-[11px] font-bold text-[#C84330] transition hover:bg-[#FCECE8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            <span>{copy.clearRoomBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => jumpToDualView(code)}
            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#22201E] px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#3A3734]"
          >
            <Columns2 className="h-3 w-3" />
            <span>{copy.openDualBtn}</span>
          </button>
        </div>
      </div>
    );
  };

  // ===================== MAIN TEACHER SHELL (2 Tabs: Dashboard | Dual-View) =====================
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[#363330] bg-[#22201E] px-4 py-2.5 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{copy.backBtn}</span>
          </button>
          <span className="text-sm font-bold">{copy.headerTitle}</span>
        </div>

        {/* 2-Tab Switcher: Room Manager vs Dual-View */}
        <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'dashboard'
                ? 'bg-white text-[#22201E]'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>{copy.tabDashboard}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dual')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'dual'
                ? 'bg-white text-[#22201E]'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>{copy.tabDual}</span>
          </button>
        </div>
      </header>

      {/* Success Toast */}
      {bulkBanner && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#1F8A64] px-4 py-2 text-xs font-bold text-white shadow-lg animate-pop-in">
          <CheckCircle2 className="h-4 w-4" />
          <span>{bulkBanner}</span>
        </div>
      )}

      {activeTab === 'dashboard' ? (
        /* ===================== TAB 1: TEACHER ROOM DASHBOARD ===================== */
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6">
          {/* Bulk Reset Controls Card */}
          <section className="rounded-3xl border border-[#EAE4DC] bg-white p-4 shadow-xs sm:p-5">
            <h2 className="mb-3 text-sm font-bold text-[#22201E]">{copy.bulkSectionTitle}</h2>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(copy.confirmResetOfficial)) {
                    resetRooms(OFFICIAL_CODES, false);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#F0D5CF] bg-[#FDF7F5] px-4 py-2.5 text-xs font-bold text-[#C84330] transition hover:bg-[#FCECE8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{copy.resetAllOfficial}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(copy.confirmResetTest)) {
                    resetRooms(TEST_CODES, false);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBEAD9] bg-[#F4FBF7] px-4 py-2.5 text-xs font-bold text-[#187051] transition hover:bg-[#E6F6ED]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{copy.resetAllTest}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(copy.confirmClearAll)) {
                    resetRooms(ALL_ROOM_CODES, true);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C84330] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#B03725]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{copy.resetAllClearAll}</span>
              </button>
            </div>
          </section>

          {/* 8 Official Rooms */}
          <section>
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#22201E]">
              <Sparkles className="h-4 w-4 text-[#D9533F]" />
              <span>{copy.sectionOfficial}</span>
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {OFFICIAL_CODES.map((code) => renderRoomCard(code))}
            </div>
          </section>

          {/* 8 Test Rooms */}
          <section>
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#22201E]">
              <FlaskConical className="h-4 w-4 text-[#1F8A64]" />
              <span>{copy.sectionTest}</span>
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TEST_CODES.map((code) => renderRoomCard(code))}
            </div>
          </section>

          {/* Teacher Dedicated Room */}
          <section className="pb-6">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#22201E]">
              <Columns2 className="h-4 w-4 text-[#22201E]" />
              <span>{copy.sectionTeacher}</span>
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {renderRoomCard(DEFAULT_TEACHER_ROOM)}
            </div>
          </section>
        </main>
      ) : (
        /* ===================== TAB 2: DUAL-VIEW TEST PICKER ===================== */
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-5 px-4 py-5 sm:px-6">
          <div className="text-center">
            <h1 className="text-xl font-bold text-[#22201E] sm:text-2xl">
              {copy.dualPickerTitle}
            </h1>
            <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-[#6B655E] sm:text-sm">
              {copy.dualPickerDesc}
            </p>
          </div>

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

          <section>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#22201E] sm:text-sm">
                {copy.stepAccountLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A736A]">
                <Users className="h-3.5 w-3.5" />
                {currentRoomLabel}（🇹🇼{selectedTwCount}/6 · 🇰🇷{selectedKrCount}/6）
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
      )}
    </div>
  );
}
