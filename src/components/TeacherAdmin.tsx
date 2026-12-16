import { useEffect, useState } from 'react';
import { onValue, ref, remove, update } from 'firebase/database';
import { getFirebaseDb } from '../firebaseConfig';
import type { Lang, Member, Phase, Team } from '../types';
import { UI } from '../data/i18n';
import {
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  FlaskConical,
  LayoutGrid,
  Trash2,
  Crown,
  X,
} from 'lucide-react';

interface TeacherAdminProps {
  lang: Lang;
  onExit: () => void;
}

const ROOM_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;
const OFFICIAL_CODES = ROOM_NUMBERS.map((n) => `ROOM${n}`);
const TEST_CODES = ROOM_NUMBERS.map((n) => `TEST${n}`);
const STUDENT_ROOM_CODES = [...OFFICIAL_CODES, ...TEST_CODES];

interface RoomOverview {
  code: string;
  exists: boolean;
  twMembers: Member[];
  krMembers: Member[];
  twLeaderId: string | null;
  phase: Phase;
  presentingTeam: Team;
  completedCount: number;
}

interface RawRoomSnapshot {
  phase?: Phase;
  presentingTeam?: Team;
  completedTopicIds?: Record<string, boolean> | string[];
  leaders?: { tw?: string | null; kr?: string | null };
  members?: {
    tw?: Record<string, Member>;
    kr?: Record<string, Member>;
  };
}

const ADMIN_COPY: Record<
  Lang,
  {
    headerTitle: string;
    headerSub: string;
    backBtn: string;
    bulkTitle: string;
    resetAllOfficial: string;
    resetAllTest: string;
    deleteAllOfficial: string;
    deleteAllTest: string;
    deleteAllStudent: string;
    confirmResetOfficial: string;
    confirmResetTest: string;
    confirmDeleteOfficial: string;
    confirmDeleteTest: string;
    confirmDeleteAll: string;
    actionDone: string;
    sectionOfficial: string;
    sectionTest: string;
    idleStatus: string;
    phaseLabel: Record<Phase, string>;
    topicsProgress: (done: number) => string;
    resetProgressBtn: string;
    deleteRoomBtn: string;
    confirmResetOne: (label: string) => string;
    confirmDeleteOne: (label: string) => string;
    confirmKick: (name: string, label: string) => string;
    emptyMembers: string;
  }
> = {
  'zh-TW': {
    headerTitle: '教師後台管理',
    headerSub: '管理學生 16 間正式房與 16 間測試房（重置進度／刪除清空房間）',
    backBtn: '返回學生首頁',
    bulkTitle: '批次管理學生房間',
    resetAllOfficial: '重置 16 間正式房進度',
    resetAllTest: '重置 16 間測試房進度',
    deleteAllOfficial: '刪除清空 16 間正式房',
    deleteAllTest: '刪除清空 16 間測試房',
    deleteAllStudent: '一鍵刪除清空全部 32 間學生房',
    confirmResetOfficial: '確定要將「正式 1 ～ 正式 16」的討論進度歸零（保留線上同學）嗎？',
    confirmResetTest: '確定要將「測試 1 ～ 測試 16」的討論進度歸零（保留線上同學）嗎？',
    confirmDeleteOfficial: '確定要刪除並清空「正式 1 ～ 正式 16」的所有房間資料與成員嗎？',
    confirmDeleteTest: '確定要刪除並清空「測試 1 ～ 測試 16」的所有房間資料與成員嗎？',
    confirmDeleteAll:
      '確定要刪除並清空全部 32 間學生房（正式 1–16 ＋ 測試 1–16）的所有資料與成員嗎？線上學生將退回首頁。',
    actionDone: '操作完成！',
    sectionOfficial: '學生正式房間（1–16）',
    sectionTest: '學生測試房間（1–16）',
    idleStatus: '空房',
    phaseLabel: {
      selecting: '選題中',
      introducing: '介紹中',
      qa: '提問中',
      summary: '總結畫面',
      all_done: '全部完成',
    },
    topicsProgress: (done) => `進度 ${done}/14 主題`,
    resetProgressBtn: '重置進度',
    deleteRoomBtn: '刪除房間',
    confirmResetOne: (label) => `確定要重置「${label}」的討論進度（從台灣第 1 輪開始）嗎？`,
    confirmDeleteOne: (label) => `確定要刪除並清空「${label}」的所有資料與線上成員嗎？`,
    confirmKick: (name, label) => `確定要從「${label}」移出「${name}」嗎？`,
    emptyMembers: '目前無學生在線',
  },
  ko: {
    headerTitle: '교사 관리 페이지',
    headerSub: '학생용 정식 방 16개 및 테스트 방 16개 관리 (초기화 / 방 삭제)',
    backBtn: '학생 홈으로',
    bulkTitle: '학생 방 일괄 관리',
    resetAllOfficial: '정식 방 1–16 진행 초기화',
    resetAllTest: '테스트 방 1–16 진행 초기화',
    deleteAllOfficial: '정식 방 1–16 전체 삭제/비우기',
    deleteAllTest: '테스트 방 1–16 전체 삭제/비우기',
    deleteAllStudent: '학생 방 32개 모두 삭제/비우기',
    confirmResetOfficial: '정식 방 1~16의 진행 기록을 모두 초기화할까요?',
    confirmResetTest: '테스트 방 1~16의 진행 기록을 모두 초기화할까요?',
    confirmDeleteOfficial: '정식 방 1~16의 데이터와 멤버를 모두 삭제할까요?',
    confirmDeleteTest: '테스트 방 1~16의 데이터와 멤버를 모두 삭제할까요?',
    confirmDeleteAll: '학생 방 32개의 모든 데이터와 멤버를 삭제하고 비울까요?',
    actionDone: '완료되었습니다!',
    sectionOfficial: '학생 정식 방 (1–16)',
    sectionTest: '학생 테스트 방 (1–16)',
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
    deleteRoomBtn: '방 삭제',
    confirmResetOne: (label) => `「${label}」의 진행 기록을 초기화할까요?`,
    confirmDeleteOne: (label) => `「${label}」의 모든 데이터와 멤버를 삭제할까요?`,
    confirmKick: (name, label) => `「${label}」에서 「${name}」님을 내보낼까요?`,
    emptyMembers: '접속 중인 학생 없음',
  },
  en: {
    headerTitle: 'Teacher Admin Panel',
    headerSub: 'Manage the 16 Official & 16 Test student rooms (reset progress / delete rooms)',
    backBtn: 'Back to Student Home',
    bulkTitle: 'Bulk Student Room Actions',
    resetAllOfficial: 'Reset 16 Official Rooms',
    resetAllTest: 'Reset 16 Test Rooms',
    deleteAllOfficial: 'Delete & Clear 16 Official Rooms',
    deleteAllTest: 'Delete & Clear 16 Test Rooms',
    deleteAllStudent: 'Delete & Clear All 32 Student Rooms',
    confirmResetOfficial: 'Reset discussion progress for Official Rooms 1–16?',
    confirmResetTest: 'Reset discussion progress for Test Rooms 1–16?',
    confirmDeleteOfficial: 'Delete all room data & members in Official Rooms 1–16?',
    confirmDeleteTest: 'Delete all room data & members in Test Rooms 1–16?',
    confirmDeleteAll:
      'Delete all room data & members across all 32 student rooms? Online students will return to the lobby.',
    actionDone: 'Done!',
    sectionOfficial: 'Student Official Rooms (1–16)',
    sectionTest: 'Student Test Rooms (1–16)',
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
    deleteRoomBtn: 'Delete Room',
    confirmResetOne: (label) => `Reset discussion progress in "${label}"?`,
    confirmDeleteOne: (label) => `Delete all data & members in "${label}"?`,
    confirmKick: (name, label) => `Remove "${name}" from "${label}"?`,
    emptyMembers: 'No students online',
  },
};

function countCompleted(val?: Record<string, boolean> | string[]): number {
  if (!val) return 0;
  if (Array.isArray(val)) return val.filter(Boolean).length;
  return Object.keys(val).filter((k) => Boolean(val[k])).length;
}

export function TeacherAdmin({ lang, onExit }: TeacherAdminProps) {
  const copy = ADMIN_COPY[lang];
  const t = UI[lang];

  const [roomsMap, setRoomsMap] = useState<Record<string, RoomOverview>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const getRoomDisplayName = (code: string): string => {
    const officialMatch = /^ROOM(1[0-6]|[1-9])$/.exec(code);
    if (officialMatch) return t.officialRoomName(Number(officialMatch[1]));
    const testMatch = /^TEST(1[0-6]|[1-9])$/.exec(code);
    if (testMatch) return t.testRoomName(Number(testMatch[1]));
    return code;
  };

  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;

    const unsubs = STUDENT_ROOM_CODES.map((code) =>
      onValue(ref(db, `rooms/${code}`), (snap) => {
        const exists = snap.exists();
        const raw = snap.val() as RawRoomSnapshot | null;
        const twMembers = raw?.members?.tw ? Object.values(raw.members.tw) : [];
        const krMembers = raw?.members?.kr ? Object.values(raw.members.kr) : [];
        setRoomsMap((prev) => ({
          ...prev,
          [code]: {
            code,
            exists,
            twMembers,
            krMembers,
            twLeaderId: raw?.leaders?.tw ?? null,
            phase: raw?.phase || 'selecting',
            presentingTeam: raw?.presentingTeam === 'kr' ? 'kr' : 'tw',
            completedCount: countCompleted(raw?.completedTopicIds),
          },
        }));
      })
    );

    return () => {
      for (const u of unsubs) u();
    };
  }, []);

  const flashToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2200);
  };

  const resetProgressOnly = async (codes: string[]) => {
    const db = getFirebaseDb();
    if (!db) return;
    const now = Date.now();
    await Promise.all(
      codes.map((code) =>
        update(ref(db, `rooms/${code}`), {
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
        })
      )
    );
    flashToast(copy.actionDone);
  };

  const deleteRooms = async (codes: string[]) => {
    const db = getFirebaseDb();
    if (!db) return;
    await Promise.all(codes.map((code) => remove(ref(db, `rooms/${code}`))));
    flashToast(copy.actionDone);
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

  const renderRoomCard = (code: string) => {
    const info = roomsMap[code];
    const tw = info?.twMembers ?? [];
    const kr = info?.krMembers ?? [];
    const total = tw.length + kr.length;
    const completed = info?.completedCount ?? 0;
    const exists = info?.exists ?? false;
    const label = getRoomDisplayName(code);
    const isTest = code.startsWith('TEST');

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
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-lg px-2 py-0.5 text-xs font-bold text-white ${
                isTest ? 'bg-[#1F8A64]' : 'bg-[#D9533F]'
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

          <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#5E5851]">
            <span>
              🇹🇼 {tw.length}/6 · 🇰🇷 {kr.length}/6
            </span>
            <span className="text-[11px] text-[#7A736A]">{copy.topicsProgress(completed)}</span>
          </div>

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

        <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#F3EFE9] pt-2">
          <button
            type="button"
            disabled={!exists}
            onClick={() => {
              if (window.confirm(copy.confirmResetOne(label))) {
                resetProgressOnly([code]);
              }
            }}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#E6DFD6] bg-white px-2 py-1.5 text-[11px] font-bold text-[#4A4540] transition hover:bg-[#F5F1EB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{copy.resetProgressBtn}</span>
          </button>

          <button
            type="button"
            disabled={!exists}
            onClick={() => {
              if (window.confirm(copy.confirmDeleteOne(label))) {
                deleteRooms([code]);
              }
            }}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#F0D5CF] bg-[#FDF7F5] px-2 py-1.5 text-[11px] font-bold text-[#C84330] transition hover:bg-[#FCECE8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            <span>{copy.deleteRoomBtn}</span>
          </button>
        </div>
      </div>
    );
  };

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
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-[#F09A6E]" />
            <div>
              <div className="text-sm font-bold leading-tight">{copy.headerTitle}</div>
              <div className="hidden text-[11px] text-white/70 md:block">{copy.headerSub}</div>
            </div>
          </div>
        </div>
      </header>

      {toastMsg && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#1F8A64] px-4 py-2 text-xs font-bold text-white shadow-lg animate-pop-in">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6">
        {/* Bulk Controls for Student Official & Test Rooms */}
        <section className="rounded-3xl border border-[#EAE4DC] bg-white p-4 shadow-xs sm:p-5">
          <h2 className="mb-3 text-sm font-bold text-[#22201E]">{copy.bulkTitle}</h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm(copy.confirmResetOfficial)) {
                  resetProgressOnly(OFFICIAL_CODES);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD6] bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-[#4A4540] transition hover:bg-[#F0EAE2]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{copy.resetAllOfficial}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm(copy.confirmResetTest)) {
                  resetProgressOnly(TEST_CODES);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD6] bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-[#4A4540] transition hover:bg-[#F0EAE2]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{copy.resetAllTest}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm(copy.confirmDeleteOfficial)) {
                  deleteRooms(OFFICIAL_CODES);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#F0D5CF] bg-[#FDF7F5] px-3.5 py-2 text-xs font-bold text-[#C84330] transition hover:bg-[#FCECE8]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{copy.deleteAllOfficial}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm(copy.confirmDeleteTest)) {
                  deleteRooms(TEST_CODES);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBEAD9] bg-[#F4FBF7] px-3.5 py-2 text-xs font-bold text-[#187051] transition hover:bg-[#E6F6ED]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{copy.deleteAllTest}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm(copy.confirmDeleteAll)) {
                  deleteRooms(STUDENT_ROOM_CODES);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C84330] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#B03725]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{copy.deleteAllStudent}</span>
            </button>
          </div>
        </section>

        {/* 8 Student Official Rooms */}
        <section>
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#22201E]">
            <Sparkles className="h-4 w-4 text-[#D9533F]" />
            <span>{copy.sectionOfficial}</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {OFFICIAL_CODES.map((code) => renderRoomCard(code))}
          </div>
        </section>

        {/* 8 Student Test Rooms */}
        <section className="pb-6">
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#22201E]">
            <FlaskConical className="h-4 w-4 text-[#1F8A64]" />
            <span>{copy.sectionTest}</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TEST_CODES.map((code) => renderRoomCard(code))}
          </div>
        </section>
      </main>
    </div>
  );
}
