export type Lang = 'zh-TW' | 'ko' | 'en';

export type Team = 'tw' | 'kr';

export type Phase = 'selecting' | 'introducing' | 'qa' | 'all_done' | 'summary';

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
  joinedAt?: number;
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

export interface PreEndSnapshot {
  phase: Exclude<Phase, 'summary'>;
  presentingTeam: Team;
  currentTopicId: string | null;
  activeQuestionIndex: number | null;
  activeQuestionOwnerId: string | null;
  activeQuestionOwnerName: string | null;
  activeResponderId: string | null;
  activeResponderName: string | null;
}

export interface RoomState {
  code: string;
  presentingTeam: Team;
  phase: Phase;
  currentTopicId: string | null;
  completedTopicIds: string[];
  discussedHistory: Record<string, number[]>;
  activeQuestionIndex: number | null;
  activeQuestionOwnerId: string | null;
  activeQuestionOwnerName: string | null;
  activeResponderId: string | null;
  activeResponderName: string | null;
  askedQuestionIndices: number[];
  lastAnsweredQuestionIndex: number | null;
  leaders: {
    tw: string | null;
    kr: string | null;
  };
  members: {
    tw: Member[];
    kr: Member[];
  };
  preEndSnapshot: PreEndSnapshot | null;
  lastEvent: RoomEvent | null;
  createdAt: number;
  updatedAt: number;
}
