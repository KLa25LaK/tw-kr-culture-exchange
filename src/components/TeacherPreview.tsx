import { useState } from 'react';
import type { Lang } from '../types';
import { ArrowLeft, Columns2, RotateCcw, ExternalLink } from 'lucide-react';

interface TeacherPreviewProps {
  lang: Lang;
  onExit: () => void;
}

const PREVIEW_TEXT: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    backBtn: string;
    resetBtn: string;
    roomCode: string;
    twPaneTitle: string;
    twPaneHint: string;
    krPaneTitle: string;
    krPaneHint: string;
    openTab: string;
  }
> = {
  'zh-TW': {
    title: '教師雙視角同步測試頁',
    subtitle: '左右兩側透過真實連線同步，點選任一側按鈕即可立刻看到對方畫面變化',
    backBtn: '返回一般入口',
    resetBtn: '重新開始新測試房',
    roomCode: '測試房號',
    twPaneTitle: '🇹🇼 台灣組學生畫面',
    twPaneHint: '預設繁體中文（可於畫面右上角自由切換中/韓/英）',
    krPaneTitle: '🇰🇷 韓國組學生畫面',
    krPaneHint: '預設韓文（可於畫面右上角自由切換中/韓/英）',
    openTab: '獨立分頁開啟',
  },
  ko: {
    title: '교사용 양쪽 화면 동기화 테스트',
    subtitle: '좌우 화면이 실시간으로 동기화됩니다. 한쪽을 클릭해 상대방 화면 변화를 바로 확인하세요.',
    backBtn: '일반 입장 화면으로',
    resetBtn: '새 테스트 방 시작',
    roomCode: '테스트 방',
    twPaneTitle: '🇹🇼 대만 팀 학생 화면',
    twPaneHint: '기본 번체 중국어 (우측 상단에서 언어 자유 전환)',
    krPaneTitle: '🇰🇷 한국 팀 학생 화면',
    krPaneHint: '기본 한국어 (우측 상단에서 언어 자유 전환)',
    openTab: '새 탭에서 열기',
  },
  en: {
    title: 'Teacher Split-Screen Live Test',
    subtitle: 'Both panes sync in real time—click on one side to instantly watch the partner screen react.',
    backBtn: 'Back to Lobby',
    resetBtn: 'Reset Test Room',
    roomCode: 'Test Room',
    twPaneTitle: '🇹🇼 Taiwan Team View',
    twPaneHint: 'Starts in Traditional Chinese (switch language anytime)',
    krPaneTitle: '🇰🇷 Korea Team View',
    krPaneHint: 'Starts in Korean (switch language anytime)',
    openTab: 'Open in Tab',
  },
};

function makeDemoCode(): string {
  const num = Math.floor(100 + Math.random() * 900);
  return `DEMO${num}`;
}

export function TeacherPreview({ lang, onExit }: TeacherPreviewProps) {
  const copy = PREVIEW_TEXT[lang];
  const [roomCode, setRoomCode] = useState<string>(() => makeDemoCode());
  const [seed, setSeed] = useState<number>(1);

  const handleReset = () => {
    setRoomCode(makeDemoCode());
    setSeed((s) => s + 1);
  };

  const base = `${window.location.origin}${window.location.pathname}`;
  const twUrl = `${base}?room=${roomCode}&autoTeam=tw&autoLang=zh-TW&autoName=${encodeURIComponent(
    '台灣測試'
  )}&autoId=preview_tw_${seed}&embed=1`;
  const krUrl = `${base}?room=${roomCode}&autoTeam=kr&autoLang=ko&autoName=${encodeURIComponent(
    '한국테스트'
  )}&autoId=preview_kr_${seed}&embed=1`;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#EFEBE4]">
      {/* Teacher Control Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD5C9] bg-[#22201E] px-4 py-2.5 text-white sm:px-6">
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
            <div>
              <div className="text-sm font-bold leading-tight">{copy.title}</div>
              <div className="hidden text-[11px] text-white/70 md:block">{copy.subtitle}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-xl bg-white/10 px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-white/95">
            {copy.roomCode}: {roomCode}
          </span>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D9533F] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#C44532]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{copy.resetBtn}</span>
          </button>
        </div>
      </header>

      {/* Split-Screen Live Panes */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-2">
        {/* Left: Taiwan Team */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border-2 border-[#E7B6AE] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#F3DDD9] bg-[#FDF1EE] px-4 py-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#C84330] sm:text-sm">{copy.twPaneTitle}</div>
              <div className="hidden truncate text-[11px] text-[#9A554A] sm:block">
                {copy.twPaneHint}
              </div>
            </div>
            <a
              href={twUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#C84330] transition hover:bg-white"
            >
              <ExternalLink className="h-3 w-3" />
              <span>{copy.openTab}</span>
            </a>
          </div>
          <iframe
            key={`tw-${roomCode}-${seed}`}
            src={twUrl}
            title="Taiwan Team View"
            className="h-full w-full flex-1 border-0 bg-[#FAF8F5]"
          />
        </section>

        {/* Right: Korea Team */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border-2 border-[#B7CEE8] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#DCE8F6] bg-[#EEF4FC] px-4 py-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#245391] sm:text-sm">{copy.krPaneTitle}</div>
              <div className="hidden truncate text-[11px] text-[#4C6C96] sm:block">
                {copy.krPaneHint}
              </div>
            </div>
            <a
              href={krUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#245391] transition hover:bg-white"
            >
              <ExternalLink className="h-3 w-3" />
              <span>{copy.openTab}</span>
            </a>
          </div>
          <iframe
            key={`kr-${roomCode}-${seed}`}
            src={krUrl}
            title="Korea Team View"
            className="h-full w-full flex-1 border-0 bg-[#FAF8F5]"
          />
        </section>
      </div>
    </div>
  );
}
