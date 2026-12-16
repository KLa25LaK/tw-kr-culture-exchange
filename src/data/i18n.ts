import type { Lang, Team } from '../types';

export const LANG_LABELS: Record<Lang, { short: string; native: string }> = {
  'zh-TW': { short: '繁中', native: '繁體中文' },
  ko: { short: '한국어', native: '한국어' },
  en: { short: 'EN', native: 'English' },
};

export interface UIStrings {
  appName: string;
  appSubtitle: string;
  teamName: Record<Team, string>;
  teamShort: Record<Team, string>;
  cultureLabel: Record<Team, string>;

  // Lobby
  lobbyBadge: string;
  lobbyTitle: string;
  lobbyDesc: string;
  videoCallNote: string;
  roomCodeLabel: string;
  officialRoomsTab: string;
  testRoomsTab: string;
  officialRoomName: (n: number) => string;
  testRoomName: (n: number) => string;
  selectRoomLabel: string;
  selectedRoomStatus: (label: string, tw: number, kr: number) => string;
  roomCodePlaceholder: string;
  generateCode: string;
  nicknameLabel: string;
  nicknamePlaceholder: string;
  selectTeamLabel: string;
  step1CountryLabel: string;
  step2RoleLabel: string;
  roleMemberLabel: string;
  roleMemberHint: string;
  roleLeaderLabel: string;
  roleLeaderHint: string;
  needRoleBtn: string;
  step2NameLabel: string;
  step3NameLabel: string;
  step3RoomLabel: string;
  requiredBadge: string;
  needCountryBtn: string;
  needNameBtn: string;
  teamCapacity: (count: number, max: number) => string;
  teamFullBadge: string;
  firstTurnLabel: string;
  joinRoomBtn: string;
  joiningBtn: string;
  roomExistsNote: (tw: number, kr: number) => string;
  roomNewNote: string;
  howItWorksTitle: string;
  howItWorksSteps: [string, string, string];
  teacherAdminBtn: string;
  teacherPreviewBtn: string;

  // Top bar & room
  roomLabel: string;
  copyLink: string;
  copied: string;
  leaveRoom: string;
  switchTeam: string;
  onlineRoster: string;
  connected: string;
  reconnecting: string;
  disconnected: string;
  membersCount: (count: number) => string;
  noMembersYet: string;
  youBadge: string;
  progressLabel: (done: number, total: number) => string;
  dualLangLabel: string;
  dualLangOff: string;
  resetThisRoomBtn: string;
  resetThisRoomConfirm: string;
  wrongTeamHint: string;
  lockedByTeammateBanner: (name: string, num: number) => string;
  askingByBadge: (name: string) => string;
  pushedToPartnerNotice: (num: number) => string;

  // Leader & Kick
  leaderBadge: string;
  claimLeaderBtn: string;
  kickMemberBtn: string;
  kickMemberConfirm: (name: string) => string;
  kickedNotice: string;

  // Responder selection
  assignResponderLabel: string;
  anyoneResponder: string;
  listenerCalledOnYou: (name: string) => string;
  listenerCalledOnOther: (name: string) => string;

  // End session & Warm Summary
  endSessionBtn: string;
  endSessionConfirm: string;
  summaryTitle: string;
  summarySubtitle: string;
  summaryParticipantsHeading: string;
  summaryTopicsHeading: (count: number) => string;
  summaryQuestionsCount: (count: number) => string;
  summaryNoTopicsYet: string;
  summaryIntroOnlyNote: string;
  summaryUndoBtn: string;
  summaryThankYouFooter: string;

  // Selecting phase
  yourTurnToPresent: string;
  pickTopicTitle: string;
  pickTopicDesc: (remaining: number) => string;
  swapTurnBeforePick: (otherTeam: string) => string;
  unpresentedSection: string;
  completedSection: string;
  completedBadge: string;
  startThisTopic: string;
  waitingForSelectionTitle: (team: string) => string;
  waitingForSelectionDesc: (team: string) => string;

  // Introducing phase
  presenterModeBadge: string;
  listenerCannotSeeScript: string;
  scriptHeading: string;
  backToTopicsBtn: string;
  finishIntroBtn: string;
  listenerIntroBadge: (team: string) => string;
  listenerIntroHint: string;

  // Q&A phase
  qaModeBadge: string;
  qaInstruction: string;
  toggleScriptPeek: string;
  hideScriptPeek: string;
  questionLabel: (num: number) => string;
  askingNowBadge: string;
  askedBadge: string;
  clickToShowOnPartner: string;
  markAnsweredBtn: string;
  hideQuestionBtn: string;
  endTopicAndSwapBtn: (nextTeam: string) => string;
  endTopicFinishBtn: string;
  askedProgress: (count: number, total: number) => string;

  // Listener Q&A
  listenerQaWaitingTitle: string;
  listenerQaWaitingDesc: (team: string) => string;
  listenerAnsweredBanner: string;
  listenerQuestionEyebrow: (num: number) => string;
  listenerQuestionHint: string;

  // All done
  allDoneTitle: string;
  allDoneDesc: string;
  resetSessionBtn: string;

  // Errors & Toasts
  errInvalidCode: string;
  errTeamFull: (team: string) => string;
  errConnection: string;
  toastTurnSwapped: (team: string) => string;
  toastTopicEnded: (nextTeam: string) => string;
}

export const UI: Record<Lang, UIStrings> = {
  'zh-TW': {
    appName: '台韓文化視訊交流指南',
    appSubtitle: '台灣 1–6 人 × 韓國 1–6 人即時同步聊天小幫手',
    teamName: { tw: '台灣組', kr: '韓國組' },
    teamShort: { tw: '台灣', kr: '韓國' },
    cultureLabel: { tw: '台灣文化', kr: '韓國文化' },

    lobbyBadge: '視訊交流互動指南',
    lobbyTitle: '用生活文化開啟台韓對話',
    lobbyDesc:
      '同組同學點選同一間房即可即時同步。輪到介紹時，介紹方看得到講稿與圖片，對方只看得到圖片，接著再透過提問卡一問一答！',
    videoCallNote:
      '視訊與語音請使用老師提供的會議（如 Meet / Zoom），本網頁只負責同步圖片、講稿與提問卡。',
    roomCodeLabel: '小組房間代碼',
    officialRoomsTab: '正式房間 (1–16)',
    testRoomsTab: '測試房間 (1–16)',
    officialRoomName: (n) => `正式 ${n}`,
    testRoomName: (n) => `測試 ${n}`,
    selectRoomLabel: '點選要進入的房間（同組點同一間即可，免密碼）',
    selectedRoomStatus: (label, tw, kr) => `已選「${label}」：台灣組 ${tw}/6 人・韓國組 ${kr}/6 人`,
    roomCodePlaceholder: '例如 GROUP1 或點右側隨機產生',
    generateCode: '隨機產生',
    nicknameLabel: '你的名字或暱稱',
    nicknamePlaceholder: '例如：小明 / 민수 / Alex',
    selectTeamLabel: '選擇你的組別（每組 1–6 人）',
    step1CountryLabel: '1. 選擇你的國家（每組 1–6 人）',
    step2RoleLabel: '2. 選擇你的身分',
    roleMemberLabel: '組員',
    roleMemberHint: '一般參與交流與提問',
    roleLeaderLabel: '組長',
    roleLeaderHint: '可移出斷線回不來的帳號',
    needRoleBtn: '請先選擇「組員」或「組長」',
    step2NameLabel: '2. 輸入你的名字',
    step3NameLabel: '3. 輸入你的名字',
    step3RoomLabel: '3. 選擇要進入的房間（同組點同一間即可）',
    requiredBadge: '必填',
    needCountryBtn: '請先選擇國家（台灣 / 韓國）',
    needNameBtn: '請先輸入你的名字',
    teamCapacity: (count, max) => `目前 ${count} / ${max} 人`,
    teamFullBadge: '已滿 6 人',
    firstTurnLabel: '新房間預設先介紹的組別',
    joinRoomBtn: '進入交流房間',
    joiningBtn: '連線中...',
    roomExistsNote: (tw, kr) => `房間已開啟：台灣組 ${tw} 人・韓國組 ${kr} 人`,
    roomNewNote: '這是一個新房間，進入後可將連結傳給同組與對方同學',
    howItWorksTitle: '交流三步驟',
    howItWorksSteps: [
      '介紹組自由挑選尚未介紹的文化主題，照著講稿分享，對方畫面只會顯示插圖。',
      '介紹完按下「進入提問」，點選 5 個問題之一，對方螢幕會即時跳出該題目。',
      '對方回答完按「回答完了」，可續問下一題，或「結束這題」換對方介紹！',
    ],
    teacherAdminBtn: '教師後台管理',
    teacherPreviewBtn: '教師雙視角測試',

    roomLabel: '房間',
    copyLink: '複製邀請連結',
    copied: '已複製連結！',
    leaveRoom: '離開房間',
    switchTeam: '切換組別',
    onlineRoster: '線上成員',
    connected: '已即時同步',
    reconnecting: '重新連線中...',
    disconnected: '連線中斷',
    membersCount: (count) => `${count}/6 人`,
    noMembersYet: '等待同學加入...',
    youBadge: '你',
    progressLabel: (done, total) => `已完成 ${done} / ${total} 個主題`,
    dualLangLabel: '雙語',
    dualLangOff: '無',
    resetThisRoomBtn: '重置本房進度',
    resetThisRoomConfirm: '確定要清空這個房間目前的進度，重新從 0 / 14 個主題開始嗎？',
    wrongTeamHint: '選錯組別了嗎？',
    lockedByTeammateBanner: (name, num) =>
      `「${name}」正在提問問題 ${num}，等他按下「這一問答完了」後才能選下一題`,
    askingByBadge: (name) => `${name} 提問中`,
    pushedToPartnerNotice: (num) => `問題 ${num} 已顯示在對方螢幕，答完請按下方按鈕（不需全問完）`,

    leaderBadge: '組長',
    claimLeaderBtn: '接任組長',
    kickMemberBtn: '移出',
    kickMemberConfirm: (name) => `確定要將「${name}」移出這個房間嗎？（適合用來清理斷線回不來的帳號）`,
    kickedNotice: '你已被組長移出房間，若不小心被移出可以隨時重新加入。',

    assignResponderLabel: '指定對方回答',
    anyoneResponder: '自由回答',
    listenerCalledOnYou: (name) => `🎯 輪到你回答囉！（${name}）`,
    listenerCalledOnOther: (name) => `🎯 請「${name}」回答這一題`,

    endSessionBtn: '結束今日交流',
    endSessionConfirm: '確定要結束今天所有問題，並顯示今日交流回顧畫面嗎？（按錯還是可以返回喔！）',
    summaryTitle: '今天的台韓文化交流圓滿結束！',
    summarySubtitle: '謝謝台灣組與韓國組每一位同學熱情的分享與聆聽，希望今天的對話成為大家美好的回憶 💛',
    summaryParticipantsHeading: '今天參與的夥伴',
    summaryTopicsHeading: (count) => `今天一起聊過的文化主題（共 ${count} 個）`,
    summaryQuestionsCount: (count) => `共討論了 ${count} 個問題`,
    summaryNoTopicsYet: '今天剛見面暖身！期待下次再一起探索更多台韓日常文化。',
    summaryIntroOnlyNote: '完成了這個主題的文化介紹',
    summaryUndoBtn: '不小心按錯了？回到剛才的畫面',
    summaryThankYouFooter: '再次感謝大家的參與，下次再見！다시 만나요! See you next time!',

    yourTurnToPresent: '輪到你們組介紹囉！',
    pickTopicTitle: '請挑選一個尚未介紹的主題',
    pickTopicDesc: (remaining) =>
      `還有 ${remaining} 個主題尚未介紹，點選任一張卡片即可開始，對方畫面會同步顯示主題插圖。`,
    swapTurnBeforePick: (otherTeam) => `先讓${otherTeam}介紹`,
    unpresentedSection: '尚未介紹的主題',
    completedSection: '已經介紹過的主題',
    completedBadge: '已介紹',
    startThisTopic: '選擇此主題',
    waitingForSelectionTitle: (team) => `正在等待${team}挑選主題…`,
    waitingForSelectionDesc: (team) =>
      `這一回合由${team}擔任介紹人。對方選好主題後，你的畫面會自動顯示對應的文化插圖！`,

    presenterModeBadge: '介紹人視角',
    listenerCannotSeeScript: '對方目前只看得到插圖，看不到這段講稿',
    scriptHeading: '介紹講稿',
    backToTopicsBtn: '重選主題',
    finishIntroBtn: '介紹完畢，進入提問',
    listenerIntroBadge: (team) => `${team}正在介紹中`,
    listenerIntroHint: '介紹組看得到講稿，你只需要看圖、專心聽對方說（沒有文字是正常的喔！）',

    qaModeBadge: '提問互動中',
    qaInstruction: '點選想問的問題即可顯示給對方（不需 5 問全問完，隨時可結束本主題）。',
    toggleScriptPeek: '查看講稿',
    hideScriptPeek: '收起講稿',
    questionLabel: (num) => `問題 ${num}`,
    askingNowBadge: '對方螢幕顯示中',
    askedBadge: '已問過',
    clickToShowOnPartner: '點此顯示給對方',
    markAnsweredBtn: '這一問答完了',
    hideQuestionBtn: '收回',
    endTopicAndSwapBtn: (nextTeam) => `結束本主題，換${nextTeam}介紹`,
    endTopicFinishBtn: '完成最後一個主題',
    askedProgress: (count, total) => `已討論 ${count} / ${total} 問`,

    listenerQaWaitingTitle: '介紹完畢！準備回答問題',
    listenerQaWaitingDesc: (team) => `${team}正在挑選問題，選好後題目會直接跳出來喔。`,
    listenerAnsweredBanner: '剛剛那題已完成回答！等待下一題或換你們組介紹…',
    listenerQuestionEyebrow: (num) => `互動提問 #${num}`,
    listenerQuestionHint: '請直接透過視訊用口語回答對方！',

    allDoneTitle: '太棒了！14 個台韓文化主題全部完成！',
    allDoneDesc: '謝謝台灣組與韓國組的精彩分享，希望你們透過今天的對話更認識彼此的日常文化！',
    resetSessionBtn: '重新開始新一輪交流',

    errInvalidCode: '請輸入至少 2 碼的房間代碼（英文或數字）',
    errTeamFull: (team) => `${team}已滿 6 人，請確認組別或選其他房間`,
    errConnection: '無法連線到同步伺服器，請確認伺服器已啟動',
    toastTurnSwapped: (team) => `現在換${team}擔任介紹人！`,
    toastTopicEnded: (nextTeam) => `這題結束囉！現在換${nextTeam}介紹他們的文化。`,
  },

  ko: {
    appName: '한-대만 화상 문화 교류 가이드',
    appSubtitle: '한국 1–6명 × 대만 1–6명 실시간 동기화 대화 도우미',
    teamName: { tw: '대만 팀', kr: '한국 팀' },
    teamShort: { tw: '대만', kr: '한국' },
    cultureLabel: { tw: '대만 문화', kr: '한국 문화' },

    lobbyBadge: '화상 교류 인터랙티브 가이드',
    lobbyTitle: '일상 문화로 여는 한-대만 대화',
    lobbyDesc:
      '같은 조 친구들과 같은 방을 누르면 화면이 실시간 동기화됩니다. 발표 팀은 대본과 그림을 보고, 듣는 팀은 그림만 본 뒤 질문 카드로 대화해요!',
    videoCallNote:
      '화상 통화는 선생님이 안내한 회의(Zoom/Meet 등)로 진행하세요. 이 페이지는 그림·대본·질문 동기화 전용입니다.',
    roomCodeLabel: '모둠 방 코드',
    officialRoomsTab: '정식 방 (1–16)',
    testRoomsTab: '테스트 방 (1–16)',
    officialRoomName: (n) => `정식 ${n}`,
    testRoomName: (n) => `테스트 ${n}`,
    selectRoomLabel: '입장할 방을 선택하세요 (같은 조끼리 같은 방 클릭)',
    selectedRoomStatus: (label, tw, kr) => `「${label}」 선택됨: 대만 팀 ${tw}/6명 · 한국 팀 ${kr}/6명`,
    roomCodePlaceholder: '예: GROUP1 또는 랜덤 생성 클릭',
    generateCode: '랜덤 생성',
    nicknameLabel: '이름 또는 닉네임',
    nicknamePlaceholder: '예: 민수 / 小明 / Alex',
    selectTeamLabel: '소속 팀 선택 (팀당 1–6명)',
    step1CountryLabel: '1. 국가를 선택하세요 (팀당 1–6명)',
    step2RoleLabel: '2. 역할 선택',
    roleMemberLabel: '조원',
    roleMemberHint: '일반 참여 및 질문',
    roleLeaderLabel: '조장',
    roleLeaderHint: '연결 끊긴 계정 정리 가능',
    needRoleBtn: '먼저 조원 또는 조장을 선택하세요',
    step2NameLabel: '2. 이름을 입력하세요',
    step3NameLabel: '3. 이름을 입력하세요',
    step3RoomLabel: '3. 입장할 방 선택 (같은 조는 같은 방 클릭)',
    requiredBadge: '필수',
    needCountryBtn: '먼저 국가(대만 / 한국)를 선택하세요',
    needNameBtn: '이름을 입력해 주세요',
    teamCapacity: (count, max) => `현재 ${count} / ${max}명`,
    teamFullBadge: '정원 마감 (6명)',
    firstTurnLabel: '새 방에서 먼저 발표할 팀',
    joinRoomBtn: '교류 방 입장하기',
    joiningBtn: '연결 중...',
    roomExistsNote: (tw, kr) => `열려 있는 방: 대만 팀 ${tw}명 · 한국 팀 ${kr}명`,
    roomNewNote: '새로운 방입니다. 입장 후 초대 링크를 친구들에게 공유해 주세요.',
    howItWorksTitle: '교류 진행 3단계',
    howItWorksSteps: [
      '발표 팀이 아직 소개하지 않은 문화 주제를 고르면, 상대방 화면에는 그림만 표시됩니다.',
      '소개가 끝나면 「질문 시작」을 누르고 5개의 질문 중 하나를 선택해 상대방 화면에 띄웁니다.',
      '상대방이 대답을 마치면 「답변 완료」를 누르고, 다음 질문을 하거나 「주제 마치기」로 차례를 바꿉니다!',
    ],
    teacherAdminBtn: '교사 관리 페이지',
    teacherPreviewBtn: '교사 양쪽 화면 테스트',

    roomLabel: '방',
    copyLink: '초대 링크 복사',
    copied: '링크 복사됨!',
    leaveRoom: '방 나가기',
    switchTeam: '팀 변경',
    onlineRoster: '접속 중인 멤버',
    connected: '실시간 동기화 중',
    reconnecting: '다시 연결 중...',
    disconnected: '연결 끊김',
    membersCount: (count) => `${count}/6명`,
    noMembersYet: '친구들의 입장을 기다리는 중...',
    youBadge: '나',
    progressLabel: (done, total) => `완료 ${done} / ${total}개 주제`,
    dualLangLabel: '자막',
    dualLangOff: '없음',
    resetThisRoomBtn: '이 방 진행 초기화',
    resetThisRoomConfirm: '이 방의 진행 기록을 초기화하고 0 / 14개 주제부터 다시 시작할까요?',
    wrongTeamHint: '팀을 잘못 선택했나요?',
    lockedByTeammateBanner: (name, num) =>
      `「${name}」님이 질문 ${num}을 진행 중입니다. 「이 질문 답변 완료」를 누른 뒤 다음 질문을 고를 수 있어요.`,
    askingByBadge: (name) => `${name} 질문 중`,
    pushedToPartnerNotice: (num) => `질문 ${num}이 상대방 화면에 표시 중이에요 (다 묻지 않아도 언제든 주제 종료 가능)`,

    leaderBadge: '조장',
    claimLeaderBtn: '조장 맡기',
    kickMemberBtn: '내보내기',
    kickMemberConfirm: (name) => `「${name}」님을 방에서 내보낼까요? (연결이 끊겨 돌아오지 않는 계정을 정리할 때 사용하세요)`,
    kickedNotice: '조장에 의해 방에서 나갔습니다. 실수였다면 언제든 다시 입장할 수 있어요.',

    assignResponderLabel: '답변할 친구 지정',
    anyoneResponder: '자유 답변',
    listenerCalledOnYou: (name) => `🎯 지금 대답할 차례예요! (${name})`,
    listenerCalledOnOther: (name) => `🎯 「${name}」님이 대답해 주세요!`,

    endSessionBtn: '오늘 교류 마치기',
    endSessionConfirm: '모든 질문을 마치고 오늘의 교류 마무리 화면으로 이동할까요? (실수로 눌러도 다시 돌아갈 수 있어요!)',
    summaryTitle: '오늘의 한-대만 문화 교류가 마무리되었어요!',
    summarySubtitle: '열정적으로 이야기를 나누어 준 대만 팀과 한국 팀 모두 정말 고마워요. 오늘의 대화가 멋진 추억이 되었길 바라요 💛',
    summaryParticipantsHeading: '함께 참여한 친구들',
    summaryTopicsHeading: (count) => `오늘 함께 나눈 문화 주제 (총 ${count}개)`,
    summaryQuestionsCount: (count) => `총 ${count}개 질문 토론`,
    summaryNoTopicsYet: '오늘 반갑게 인사했어요! 다음에는 더 많은 문화 이야기를 함께 나눠요.',
    summaryIntroOnlyNote: '이 주제의 문화 소개를 함께 들었어요',
    summaryUndoBtn: '실수로 눌렀나요? 방금 화면으로 돌아가기',
    summaryThankYouFooter: '참여해 주셔서 진심으로 감사합니다! 下次再見！See you next time!',

    yourTurnToPresent: '우리 팀이 소개할 차례예요!',
    pickTopicTitle: '아직 소개하지 않은 주제를 선택하세요',
    pickTopicDesc: (remaining) =>
      `남은 주제가 ${remaining}개 있어요. 카드를 누르면 상대방 화면에 주제 그림이 자동으로 나타납니다.`,
    swapTurnBeforePick: (otherTeam) => `${otherTeam} 먼저 발표하기`,
    unpresentedSection: '아직 소개하지 않은 주제',
    completedSection: '이미 소개한 주제',
    completedBadge: '소개 완료',
    startThisTopic: '이 주제 선택',
    waitingForSelectionTitle: (team) => `${team}이 주제를 고르고 있어요…`,
    waitingForSelectionDesc: (team) =>
      `이번 차례는 ${team}이 소개합니다. 주제를 선택하면 화면에 문화 일러스트가 바로 나타나요!`,

    presenterModeBadge: '발표자 화면',
    listenerCannotSeeScript: '상대방 화면에는 그림만 보이고 이 대본은 보이지 않아요',
    scriptHeading: '소개 대본',
    backToTopicsBtn: '주제 다시 고르기',
    finishIntroBtn: '소개 완료, 질문으로 이동',
    listenerIntroBadge: (team) => `${team} 소개 중`,
    listenerIntroHint: '발표 팀만 대본을 볼 수 있어요. 그림을 보며 이야기를 들어 주세요 (글이 없는 것이 정상이에요!).',

    qaModeBadge: '질문 시간',
    qaInstruction: '질문을 누르면 상대방 화면에 바로 뜹니다 (5개를 다 묻지 않아도 언제든 끝낼 수 있어요).',
    toggleScriptPeek: '대본 보기',
    hideScriptPeek: '대본 접기',
    questionLabel: (num) => `질문 ${num}`,
    askingNowBadge: '상대방 화면에 표시 중',
    askedBadge: '질문 완료',
    clickToShowOnPartner: '눌러서 상대방에게 띄우기',
    markAnsweredBtn: '이 질문 답변 완료',
    hideQuestionBtn: '내리기',
    endTopicAndSwapBtn: (nextTeam) => `이 주제 끝내기 (${nextTeam} 차례)`,
    endTopicFinishBtn: '마지막 주제 완료하기',
    askedProgress: (count, total) => `${count} / ${total}개 질문 완료`,

    listenerQaWaitingTitle: '소개 끝! 질문을 기다려 주세요',
    listenerQaWaitingDesc: (team) => `${team}이 질문을 고르고 있어요. 고르면 화면에 바로 나타납니다.`,
    listenerAnsweredBanner: '방금 질문에 답변 완료! 다음 질문이나 차례 교대를 기다리는 중…',
    listenerQuestionEyebrow: (num) => `질문 #${num}`,
    listenerQuestionHint: '화상 통화로 상대방에게 직접 대답해 주세요!',

    allDoneTitle: '멋져요! 14개의 한-대만 문화 주제를 모두 마쳤습니다!',
    allDoneDesc: '대만 팀과 한국 팀 모두 수고했어요. 오늘의 대화가 서로의 일상을 이해하는 즐거운 시간이 되었길 바라요!',
    resetSessionBtn: '새로운 라운드 다시 시작',

    errInvalidCode: '2자 이상의 방 코드(영문 또는 숫자)를 입력해 주세요.',
    errTeamFull: (team) => `${team} 정원(6명)이 모두 찼습니다.`,
    errConnection: '서버에 연결할 수 없습니다. 서버 실행 상태를 확인해 주세요.',
    toastTurnSwapped: (team) => `이제 ${team}이 소개할 차례예요!`,
    toastTopicEnded: (nextTeam) => `주제를 마쳤어요! 이제 ${nextTeam}의 문화를 소개해 주세요.`,
  },

  en: {
    appName: 'TW–KR Cultural Exchange Guide',
    appSubtitle: 'Live synced video-call companion for 1–6 Taiwan & 1–6 Korea students',
    teamName: { tw: 'Taiwan Team', kr: 'Korea Team' },
    teamShort: { tw: 'Taiwan', kr: 'Korea' },
    cultureLabel: { tw: 'Taiwanese Culture', kr: 'Korean Culture' },

    lobbyBadge: 'Video Call Exchange Companion',
    lobbyTitle: 'Spark Everyday Cultural Conversations',
    lobbyDesc:
      'Tap the same room as your partners to sync live. Presenters see the full script while listeners see only the illustration, then chat with interactive question cards!',
    videoCallNote:
      'Use your teacher’s video call (Zoom/Meet) for camera & voice — this page only syncs illustrations, scripts, and Q&A cards.',
    roomCodeLabel: 'Group Room Code',
    officialRoomsTab: 'Official Rooms (1–16)',
    testRoomsTab: 'Test Rooms (1–16)',
    officialRoomName: (n) => `Room ${n}`,
    testRoomName: (n) => `Test ${n}`,
    selectRoomLabel: 'Tap a room to join (same room as your partners, no password)',
    selectedRoomStatus: (label, tw, kr) => `${label} selected: Taiwan ${tw}/6 · Korea ${kr}/6`,
    roomCodePlaceholder: 'e.g. GROUP1 or click Generate',
    generateCode: 'Generate',
    nicknameLabel: 'Your Name / Nickname',
    nicknamePlaceholder: 'e.g. Alex / 小明 / 민수',
    selectTeamLabel: 'Choose Your Team (1–6 students per team)',
    step1CountryLabel: '1. Choose Your Country (1–6 per team)',
    step2RoleLabel: '2. Choose Your Role',
    roleMemberLabel: 'Member',
    roleMemberHint: 'Join & ask questions',
    roleLeaderLabel: 'Leader',
    roleLeaderHint: 'Can remove disconnected users',
    needRoleBtn: 'Please choose Member or Leader first',
    step2NameLabel: '2. Enter Your Name',
    step3NameLabel: '3. Enter Your Name',
    step3RoomLabel: '3. Tap a Room to Join (same room as partners)',
    requiredBadge: 'Required',
    needCountryBtn: 'Please select your country first',
    needNameBtn: 'Please enter your name first',
    teamCapacity: (count, max) => `${count} / ${max} joined`,
    teamFullBadge: 'Full (6/6)',
    firstTurnLabel: 'First presenting team (for new room)',
    joinRoomBtn: 'Enter Exchange Room',
    joiningBtn: 'Connecting...',
    roomExistsNote: (tw, kr) => `Active room: Taiwan ${tw} · Korea ${kr}`,
    roomNewNote: 'New room — share the invite link with teammates and partners once inside.',
    howItWorksTitle: 'How It Works',
    howItWorksSteps: [
      'Presenters pick an unpresented topic and read the script while partners see only the illustration.',
      'Click "Start Q&A" and tap any of the 5 questions to pop it up on your partners’ screens.',
      'Click "Answered" once they reply, ask another question, or end the topic to swap turns!',
    ],
    teacherAdminBtn: 'Teacher Admin',
    teacherPreviewBtn: 'Teacher Dual-View Test',

    roomLabel: 'Room',
    copyLink: 'Copy Invite Link',
    copied: 'Link Copied!',
    leaveRoom: 'Leave Room',
    switchTeam: 'Switch Team',
    onlineRoster: 'Online Members',
    connected: 'Live Synced',
    reconnecting: 'Reconnecting...',
    disconnected: 'Disconnected',
    membersCount: (count) => `${count}/6`,
    noMembersYet: 'Waiting for teammates...',
    youBadge: 'You',
    progressLabel: (done, total) => `${done} / ${total} Topics`,
    dualLangLabel: 'Sub',
    dualLangOff: 'Off',
    resetThisRoomBtn: 'Reset Room Progress',
    resetThisRoomConfirm: 'Reset all completed topics in this room back to 0 / 14?',
    wrongTeamHint: 'Picked the wrong team?',
    lockedByTeammateBanner: (name, num) =>
      `${name} is asking Question ${num} — wait until they click "Done with This Question" to pick the next one.`,
    askingByBadge: (name) => `${name} asking`,
    pushedToPartnerNotice: (num) => `Question ${num} is live on partners’ screens (you can finish the topic anytime)`,

    leaderBadge: 'Leader',
    claimLeaderBtn: 'Become Leader',
    kickMemberBtn: 'Remove',
    kickMemberConfirm: (name) => `Remove "${name}" from this room? (Useful if someone disconnected and cannot return.)`,
    kickedNotice: 'You were removed from the room by the team leader. You can rejoin anytime if needed.',

    assignResponderLabel: 'Call on Partner',
    anyoneResponder: 'Anyone',
    listenerCalledOnYou: (name) => `🎯 Your turn to answer! (${name})`,
    listenerCalledOnOther: (name) => `🎯 Calling on ${name} to answer`,

    endSessionBtn: 'Wrap Up Session',
    endSessionConfirm: 'End all questions now and show today’s warm recap screen? (You can still go back if clicked by mistake!)',
    summaryTitle: 'Today’s Taiwan–Korea Exchange is Complete!',
    summarySubtitle: 'Thank you to everyone on both the Taiwan and Korea teams for sharing your stories and listening warmly 💛',
    summaryParticipantsHeading: 'Today’s Participants',
    summaryTopicsHeading: (count) => `Cultural Topics Shared Today (${count})`,
    summaryQuestionsCount: (count) => `${count} questions discussed`,
    summaryNoTopicsYet: 'Great warm-up meeting today! Looking forward to exploring more daily culture next time.',
    summaryIntroOnlyNote: 'Shared the cultural introduction for this topic',
    summaryUndoBtn: 'Clicked by mistake? Go back to where we were',
    summaryThankYouFooter: 'Thank you all for participating! 下次再見！다시 만나요!',

    yourTurnToPresent: 'Your Team’s Turn to Present!',
    pickTopicTitle: 'Choose an Unpresented Topic',
    pickTopicDesc: (remaining) =>
      `${remaining} topics left. Pick any card below to reveal its illustration on your partners’ screens.`,
    swapTurnBeforePick: (otherTeam) => `Let ${otherTeam} go first`,
    unpresentedSection: 'Available Topics',
    completedSection: 'Already Presented',
    completedBadge: 'Done',
    startThisTopic: 'Select Topic',
    waitingForSelectionTitle: (team) => `Waiting for ${team} to pick a topic…`,
    waitingForSelectionDesc: (team) =>
      `It’s ${team}’s turn to present. As soon as they choose a topic, the illustration will appear here!`,

    presenterModeBadge: 'Presenter View',
    listenerCannotSeeScript: 'Partners only see the illustration — this script is hidden from them',
    scriptHeading: 'Presenter Script',
    backToTopicsBtn: 'Pick Another Topic',
    finishIntroBtn: 'Finish Intro & Start Q&A',
    listenerIntroBadge: (team) => `${team} is presenting`,
    listenerIntroHint: 'Only presenters see the script — just look at the illustration and listen (no text here is normal!).',

    qaModeBadge: 'Q&A Session',
    qaInstruction: 'Tap a question to show it to partners (no need to ask all 5 — finish the topic anytime).',
    toggleScriptPeek: 'Show Script',
    hideScriptPeek: 'Hide Script',
    questionLabel: (num) => `Question ${num}`,
    askingNowBadge: 'Showing on Partner Screen',
    askedBadge: 'Asked',
    clickToShowOnPartner: 'Click to show partner',
    markAnsweredBtn: 'Done with This Question',
    hideQuestionBtn: 'Hide',
    endTopicAndSwapBtn: (nextTeam) => `Finish Topic → ${nextTeam}’s Turn`,
    endTopicFinishBtn: 'Complete Final Topic',
    askedProgress: (count, total) => `${count} / ${total} Questions`,

    listenerQaWaitingTitle: 'Intro Finished! Ready for Questions',
    listenerQaWaitingDesc: (team) => `${team} is picking a question — it will pop up here shortly.`,
    listenerAnsweredBanner: 'Answer recorded! Waiting for the next question or turn swap…',
    listenerQuestionEyebrow: (num) => `Question #${num}`,
    listenerQuestionHint: 'Share your answer out loud on the video call!',

    allDoneTitle: 'Awesome! All 14 Cultural Topics Completed!',
    allDoneDesc: 'Thank you both for sharing stories about daily life in Taiwan and Korea!',
    resetSessionBtn: 'Start a Fresh Round',

    errInvalidCode: 'Please enter a room code with at least 2 letters or numbers.',
    errTeamFull: (team) => `${team} is already full (max 6 students).`,
    errConnection: 'Cannot connect to sync server. Please make sure the server is running.',
    toastTurnSwapped: (team) => `It’s now ${team}’s turn to present!`,
    toastTopicEnded: (nextTeam) => `Topic complete! Now it’s ${nextTeam}’s turn to share.`,
  },
};
