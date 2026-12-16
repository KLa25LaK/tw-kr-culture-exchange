export type Lang = 'zh-TW' | 'ko' | 'en';

export type Team = 'tw' | 'kr';

export type Phase = 'selecting' | 'introducing' | 'qa' | 'all_done';

export interface LocalizedText {
  'zh-TW': string;
  ko: string;
  en: string;
}

export interface Topic {
  id: string;
  number: string;
  culture: Team;
  image: string;
  title: LocalizedText;
  script: LocalizedText;
  questions: LocalizedText[];
}

export interface Member {
  id: string;
  name: string;
  team: Team;
}

export interface RoomEvent {
  kind: string;
  name?: string;
  team?: Team;
  presentingTeam?: Team;
  nextPresentingTeam?: Team;
  topicId?: string;
  finishedTopicId?: string;
  questionIndex?: number;
  phase?: Phase;
  ts: number;
}

export interface RoomState {
  code: string;
  presentingTeam: Team;
  phase: Phase;
  currentTopicId: string | null;
  completedTopicIds: string[];
  activeQuestionIndex: number | null;
  activeQuestionOwnerId: string | null;
  activeQuestionOwnerName: string | null;
  askedQuestionIndices: number[];
  lastAnsweredQuestionIndex: number | null;
  members: {
    tw: Member[];
    kr: Member[];
  };
  lastEvent: RoomEvent | null;
  createdAt: number;
  updatedAt: number;
}
