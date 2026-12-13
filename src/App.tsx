import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang, Team } from './types';
import { UI } from './data/i18n';
import { getTopicById } from './data/topics';
import { useRoomFirebase } from './hooks/useRoomFirebase';
import { Lobby } from './components/Lobby';
import { TopBar } from './components/TopBar';
import { TopicSelector } from './components/TopicSelector';
import { PresenterView } from './components/PresenterView';
import { ListenerView } from './components/ListenerView';
import { TeacherPreview } from './components/TeacherPreview';
import { AlertCircle, Lock, PartyPopper, RotateCcw, X } from 'lucide-react';

const TEACHER_PASSCODE = '7923';
const TEACHER_UNLOCK_KEY = 'twkr_teacher_unlocked';

const PASSCODE_COPY: Record<
  Lang,
  {
    title: string;
    desc: string;
    placeholder: string;
    submit: string;
    cancel: string;
    wrong: string;
  }
> = {
  'zh-TW': {
    title: '教師雙視角測試模式',
    desc: '請輸入教師密碼以開啟台灣組／韓國組同步對照畫面。',
    placeholder: '請輸入 4 位數密碼',
    submit: '確認進入',
    cancel: '取消',
    wrong: '密碼錯誤，請重新輸入。',
  },
  ko: {
    title: '교사용 양쪽 화면 테스트',
    desc: '대만 팀과 한국 팀 화면을 동시에 보려면 교사 비밀번호를 입력하세요.',
    placeholder: '비밀번호 4자리 입력',
    submit: '확인',
    cancel: '취소',
    wrong: '비밀번호가 일치하지 않습니다.',
  },
  en: {
    title: 'Teacher Split-Screen Test',
    desc: 'Enter the teacher passcode to open the Taiwan & Korea side-by-side preview.',
    placeholder: 'Enter passcode',
    submit: 'Unlock',
    cancel: 'Cancel',
    wrong: 'Incorrect passcode. Please try again.',
  },
};

function isEmbedMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('embed') === '1';
}

function isPreviewModeInitial(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('preview') === '1' || window.location.pathname === '/preview';
}

function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const autoLang = params.get('autoLang');
  if (autoLang === 'zh-TW' || autoLang === 'ko' || autoLang === 'en') return autoLang;
  const saved = localStorage.getItem('twkr_lang');
  if (saved === 'zh-TW' || saved === 'ko' || saved === 'en') return saved;
  const nav = (navigator.language || '').toLowerCase();
  if (nav.startsWith('ko')) return 'ko';
  if (nav.startsWith('zh')) return 'zh-TW';
  return 'zh-TW';
}

function getRoomCodeFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('room') || '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);
}

export default function App() {
  const [teacherUnlocked, setTeacherUnlocked] = useState<boolean>(
    () => sessionStorage.getItem(TEACHER_UNLOCK_KEY) === '1'
  );
  const [previewMode, setPreviewMode] = useState<boolean>(
    () => isPreviewModeInitial() && sessionStorage.getItem(TEACHER_UNLOCK_KEY) === '1'
  );
  const [showPasscodeModal, setShowPasscodeModal] = useState<boolean>(
    () => isPreviewModeInitial() && sessionStorage.getItem(TEACHER_UNLOCK_KEY) !== '1'
  );
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [passcodeError, setPasscodeError] = useState<boolean>(false);

  const [lang, setLang] = useState<Lang>(detectInitialLang);
  const [subLang, setSubLang] = useState<Lang | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const lastEventTsRef = useRef<number>(0);
  const autoJoinedRef = useRef<boolean>(false);

  const {
    clientId,
    status,
    roomState,
    errorCode,
    errorDetail,
    clearError,
    joinRoom,
    leaveRoom,
    sendAction,
  } = useRoomFirebase();

  const t = UI[lang];
  const passCopy = PASSCODE_COPY[lang];

  const handleLangChange = (nextLang: Lang) => {
    setLang(nextLang);
    if (!isEmbedMode()) {
      localStorage.setItem('twkr_lang', nextLang);
    }
    if (subLang === nextLang) {
      setSubLang(null);
    }
  };

  const enterTeacherPreview = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('preview', '1');
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
    setPreviewMode(true);
  };

  const requestTeacherPreview = () => {
    if (teacherUnlocked) {
      enterTeacherPreview();
      return;
    }
    setPasscodeInput('');
    setPasscodeError(false);
    setShowPasscodeModal(true);
  };

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === TEACHER_PASSCODE) {
      sessionStorage.setItem(TEACHER_UNLOCK_KEY, '1');
      setTeacherUnlocked(true);
      setShowPasscodeModal(false);
      setPasscodeError(false);
      setPasscodeInput('');
      enterTeacherPreview();
    } else {
      setPasscodeError(true);
    }
  };

  const closePasscodeModal = () => {
    setShowPasscodeModal(false);
    setPasscodeError(false);
    setPasscodeInput('');
    if (isPreviewModeInitial()) {
      const url = new URL(window.location.href);
      url.searchParams.delete('preview');
      if (url.pathname === '/preview') url.pathname = '/';
      window.history.replaceState({}, '', url.toString());
    }
  };

  const exitTeacherPreview = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('preview');
    if (url.pathname === '/preview') url.pathname = '/';
    window.history.replaceState({}, '', url.toString());
    setPreviewMode(false);
  };

  // Auto-join when opened inside TeacherPreview iframe (?room=DEMO1&autoTeam=tw)
  useEffect(() => {
    if (previewMode || autoJoinedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const autoTeam = params.get('autoTeam');
    const code = getRoomCodeFromUrl();
    if ((autoTeam === 'tw' || autoTeam === 'kr') && code.length >= 2) {
      autoJoinedRef.current = true;
      joinRoom({
        roomCode: code,
        name: params.get('autoName') || (autoTeam === 'tw' ? '台灣組' : '韓國組'),
        team: autoTeam,
        initialPresentingTeam: 'tw',
      });
    }
  }, [previewMode, joinRoom]);

  // Sync URL ?room=CODE when inside a room (skip in embedded split-screen)
  useEffect(() => {
    if (previewMode || isEmbedMode()) return;
    const url = new URL(window.location.href);
    if (roomState?.code) {
      url.searchParams.set('room', roomState.code);
      window.history.replaceState({}, '', url.toString());
    }
  }, [roomState?.code, previewMode]);

  // Show helpful transition toast on turn swaps
  useEffect(() => {
    const ev = roomState?.lastEvent;
    if (!ev || ev.ts === lastEventTsRef.current) return;
    lastEventTsRef.current = ev.ts;

    let msg: string | null = null;
    if (ev.kind === 'topic_ended' && ev.phase === 'selecting' && ev.nextPresentingTeam) {
      msg = UI[lang].toastTopicEnded(UI[lang].teamName[ev.nextPresentingTeam]);
    } else if (ev.kind === 'turn_changed' && ev.presentingTeam) {
      msg = UI[lang].toastTurnSwapped(UI[lang].teamName[ev.presentingTeam]);
    }

    if (msg) {
      setToast(msg);
      const timer = window.setTimeout(() => setToast(null), 3600);
      return () => window.clearTimeout(timer);
    }
  }, [roomState?.lastEvent, lang]);

  // Determine current user's team from authoritative roomState
  const myTeam: Team | null = useMemo(() => {
    if (!roomState) return null;
    if (roomState.members.tw.some((m) => m.id === clientId)) return 'tw';
    if (roomState.members.kr.some((m) => m.id === clientId)) return 'kr';
    return null;
  }, [roomState, clientId]);

  const errorMessage = useMemo(() => {
    if (!errorCode) return null;
    if (errorCode === 'INVALID_CODE') return t.errInvalidCode;
    if (errorCode === 'TEAM_FULL') {
      const fullTeam: Team = errorDetail === 'KR_FULL' ? 'kr' : 'tw';
      return t.errTeamFull(t.teamName[fullTeam]);
    }
    if (errorCode === 'FIREBASE_NOT_CONFIGURED') {
      return '尚未填入 Firebase 設定，請先在 src/firebaseConfig.ts 貼上你的 Firebase 設定值。';
    }
    if (errorCode === 'CONNECTION_ERROR') return t.errConnection;
    return errorDetail || t.errConnection;
  }, [errorCode, errorDetail, t]);

  if (previewMode && teacherUnlocked) {
    return <TeacherPreview lang={lang} onExit={exitTeacherPreview} />;
  }

  // Not joined yet -> show Lobby (+ optional Teacher Passcode Modal)
  if (!roomState || !myTeam) {
    return (
      <>
        <Lobby
          lang={lang}
          onLangChange={handleLangChange}
          initialRoomCode={getRoomCodeFromUrl()}
          isJoining={status === 'connecting'}
          errorMessage={errorMessage}
          onClearError={clearError}
          onJoin={joinRoom}
          onOpenTeacherPreview={requestTeacherPreview}
        />

        {showPasscodeModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs animate-fade-in"
            onClick={closePasscodeModal}
          >
            <div
              className="w-full max-w-sm rounded-3xl border border-[#EAE4DC] bg-white p-6 shadow-xl animate-pop-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#22201E] text-white">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#22201E]">{passCopy.title}</h2>
                    <p className="text-xs text-[#7A736A]">{passCopy.desc}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closePasscodeModal}
                  className="cursor-pointer rounded-full p-1 text-[#8A8278] hover:bg-[#F3EFE9] hover:text-[#22201E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handlePasscodeSubmit} className="space-y-3.5">
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  maxLength={8}
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    if (passcodeError) setPasscodeError(false);
                  }}
                  placeholder={passCopy.placeholder}
                  className="w-full rounded-2xl border border-[#DED6CA] bg-[#FAF8F5] px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.35em] text-[#22201E] outline-none focus:border-[#22201E] focus:bg-white"
                />

                {passcodeError && (
                  <p className="text-center text-xs font-semibold text-[#C84330]">
                    {passCopy.wrong}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closePasscodeModal}
                    className="cursor-pointer rounded-xl border border-[#E6DFD6] bg-white px-4 py-2.5 text-xs font-bold text-[#5E5851] hover:bg-[#F5F1EB]"
                  >
                    {passCopy.cancel}
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-[#22201E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#3A3734]"
                  >
                    {passCopy.submit}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  const currentTopic = getTopicById(roomState.currentTopicId);
  const isPresenter = roomState.presentingTeam === myTeam;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopBar
        lang={lang}
        onLangChange={handleLangChange}
        subLang={subLang}
        onSubLangChange={setSubLang}
        roomState={roomState}
        myTeam={myTeam}
        clientId={clientId}
        status={status}
        onSwitchTeam={() => sendAction({ type: 'switch_team' })}
        onResetRoom={() => sendAction({ type: 'reset_room', presentingTeam: 'tw' })}
        onLeave={leaveRoom}
      />

      {/* In-Room Error Banner (e.g., team full when switching, or sync error) */}
      {errorMessage && (
        <div className="fixed top-14 left-1/2 z-50 flex max-w-md -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#F3C6BF] bg-[#FDF1EE] px-4 py-2.5 text-xs font-bold text-[#C84330] shadow-lg animate-pop-in">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={clearError}
            className="ml-1 cursor-pointer rounded-full p-0.5 hover:bg-[#F5DBD6]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Toast Notification — placed safely below TopBar with pointer-events-none so it NEVER blocks bottom buttons! */}
      {toast && (
        <div className="pointer-events-none fixed top-14 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full bg-[#22201E]/95 px-4 py-2 text-center text-xs font-bold text-white shadow-lg sm:text-sm animate-pop-in">
          {toast}
        </div>
      )}

      {/* Main Phase Router */}
      <main>
        {roomState.phase === 'all_done' && (
          <div className="mx-auto flex min-h-[75vh] max-w-2xl flex-col items-center justify-center px-4 py-12 text-center animate-pop-in">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#D9533F] to-[#2D63A8] text-white shadow-md">
              <PartyPopper className="h-10 w-10" />
            </div>
            <h1 className="text-2xl font-bold text-[#22201E] sm:text-3xl">{t.allDoneTitle}</h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-[#6B655E]">
              {t.allDoneDesc}
            </p>
            <button
              type="button"
              onClick={() => sendAction({ type: 'reset_room', presentingTeam: 'tw' })}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#22201E] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3A3734]"
            >
              <RotateCcw className="h-4 w-4" />
              {t.resetSessionBtn}
            </button>
          </div>
        )}

        {roomState.phase === 'selecting' && (
          <TopicSelector
            lang={lang}
            subLang={subLang}
            roomState={roomState}
            myTeam={myTeam}
            onSelectTopic={(topicId) => sendAction({ type: 'select_topic', topicId })}
            onSwapTurn={() => sendAction({ type: 'swap_starting_team' })}
            onSwitchTeam={() => sendAction({ type: 'switch_team' })}
          />
        )}

        {(roomState.phase === 'introducing' || roomState.phase === 'qa') && currentTopic && (
          isPresenter ? (
            <PresenterView
              lang={lang}
              subLang={subLang}
              roomState={roomState}
              topic={currentTopic}
              onBackToTopics={() => sendAction({ type: 'back_to_topics' })}
              onStartQa={() => sendAction({ type: 'start_qa' })}
              onSelectQuestion={(questionIndex) =>
                sendAction({ type: 'select_question', questionIndex })
              }
              onClearQuestion={() => sendAction({ type: 'clear_question' })}
              onMarkAnswered={() => sendAction({ type: 'mark_answered' })}
              onEndTopic={() => sendAction({ type: 'end_topic' })}
            />
          ) : (
            <ListenerView
              lang={lang}
              subLang={subLang}
              roomState={roomState}
              topic={currentTopic}
            />
          )
        )}
      </main>
    </div>
  );
}
