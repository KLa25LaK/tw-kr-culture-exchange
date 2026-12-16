import { useCallback, useEffect, useRef, useState } from 'react';
import {
  get,
  onDisconnect,
  onValue,
  ref,
  remove,
  runTransaction,
  set,
  update,
  type Unsubscribe,
} from 'firebase/database';
import { getFirebaseDb, isFirebaseConfigured } from '../firebaseConfig';
import type { Member, Phase, PreEndSnapshot, RoomEvent, RoomState, Team } from '../types';

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'error';

export interface JoinParams {
  roomCode: string;
  name: string;
  team: Team;
  isLeader?: boolean;
  initialPresentingTeam: Team;
}

export interface RoomPreview {
  exists: boolean;
  code: string;
  counts: { tw: number; kr: number };
  maxTeamSize: number;
}

const MAX_TEAM_SIZE = 6;

const ALL_TOPICS: Record<Team, string[]> = {
  tw: ['tw-01', 'tw-02', 'tw-03', 'tw-04', 'tw-05', 'tw-06', 'tw-07'],
  kr: ['kr-01', 'kr-02', 'kr-03', 'kr-04', 'kr-05', 'kr-06', 'kr-07'],
};

interface RawRoomData {
  code?: string;
  presentingTeam?: Team;
  phase?: Phase;
  currentTopicId?: string | null;
  completedTopicIds?: Record<string, boolean> | string[];
  discussedHistory?: Record<
    string,
    Record<string, boolean> | (boolean | number | null | undefined)[]
  >;
  activeQuestionIndex?: number | null;
  activeQuestionOwnerId?: string | null;
  activeQuestionOwnerName?: string | null;
  activeResponderId?: string | null;
  activeResponderName?: string | null;
  askedQuestionIndices?: Record<string, boolean> | (boolean | number | null | undefined)[];
  lastAnsweredQuestionIndex?: number | null;
  leaders?: {
    tw?: string | null;
    kr?: string | null;
  };
  members?: {
    tw?: Record<string, Member>;
    kr?: Record<string, Member>;
  };
  preEndSnapshot?: PreEndSnapshot | null;
  lastEvent?: RoomEvent | null;
  createdAt?: number;
  updatedAt?: number;
}

function getOrCreateClientId(): string {
  const params = new URLSearchParams(window.location.search);
  const autoId = params.get('autoId');
  if (autoId) {
    return `auto_${autoId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32)}`;
  }
  const key = 'twkr_client_id';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `c_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

function normalizeCode(raw: string): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);
}

function toStringList(val?: Record<string, boolean> | string[]): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  return Object.keys(val).filter((k) => Boolean(val[k]));
}

function toNumberList(
  val?: Record<string, boolean> | (boolean | number | null | undefined)[]
): number[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    const result: number[] = [];
    val.forEach((entry, idx) => {
      if (entry === true) {
        result.push(idx);
      } else if (typeof entry === 'number' && Number.isInteger(entry)) {
        result.push(entry);
      }
    });
    return result;
  }
  return Object.keys(val)
    .filter((k) => Boolean(val[k]))
    .map((k) => Number(k.replace(/^q_/, '')))
    .filter((n) => Number.isInteger(n))
    .sort((a, b) => a - b);
}

function toDiscussedHistory(
  raw?: Record<string, Record<string, boolean> | (boolean | number | null | undefined)[]>
): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  if (!raw) return out;
  for (const [topicId, entry] of Object.entries(raw)) {
    out[topicId] = toNumberList(entry);
  }
  return out;
}

function sortMembers(members: Member[]): Member[] {
  return [...members].sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
}

function resolveTeamLeader(members: Member[], storedLeaderId?: string | null): string | null {
  if (members.length === 0 || !storedLeaderId) return null;
  // Never auto-assign the first joiner as leader; only respect explicit leader selection
  return members.some((m) => m.id === storedLeaderId) ? storedLeaderId : null;
}

function toRoomState(code: string, raw: RawRoomData | null): RoomState {
  const twMembers = sortMembers(raw?.members?.tw ? Object.values(raw.members.tw) : []);
  const krMembers = sortMembers(raw?.members?.kr ? Object.values(raw.members.kr) : []);
  return {
    code: raw?.code || code,
    presentingTeam: raw?.presentingTeam === 'kr' ? 'kr' : 'tw',
    phase: raw?.phase || 'selecting',
    currentTopicId: raw?.currentTopicId ?? null,
    completedTopicIds: toStringList(raw?.completedTopicIds),
    discussedHistory: toDiscussedHistory(raw?.discussedHistory),
    activeQuestionIndex:
      typeof raw?.activeQuestionIndex === 'number' ? raw.activeQuestionIndex : null,
    activeQuestionOwnerId: raw?.activeQuestionOwnerId ?? null,
    activeQuestionOwnerName: raw?.activeQuestionOwnerName ?? null,
    activeResponderId: raw?.activeResponderId ?? null,
    activeResponderName: raw?.activeResponderName ?? null,
    askedQuestionIndices: toNumberList(raw?.askedQuestionIndices),
    lastAnsweredQuestionIndex:
      typeof raw?.lastAnsweredQuestionIndex === 'number' ? raw.lastAnsweredQuestionIndex : null,
    leaders: {
      tw: resolveTeamLeader(twMembers, raw?.leaders?.tw),
      kr: resolveTeamLeader(krMembers, raw?.leaders?.kr),
    },
    members: {
      tw: twMembers,
      kr: krMembers,
    },
    preEndSnapshot: raw?.preEndSnapshot ?? null,
    lastEvent: raw?.lastEvent ?? null,
    createdAt: raw?.createdAt || Date.now(),
    updatedAt: raw?.updatedAt || Date.now(),
  };
}

function remainingTopicsFor(completed: string[], team: Team): string[] {
  const done = new Set(completed);
  return ALL_TOPICS[team].filter((id) => !done.has(id));
}

export function subscribeRoomCounts(
  codes: string[],
  onUpdate: (countsMap: Record<string, { tw: number; kr: number }>) => void
): () => void {
  const db = getFirebaseDb();
  if (!db) return () => {};

  const countsMap: Record<string, { tw: number; kr: number }> = {};
  for (const c of codes) {
    countsMap[c] = { tw: 0, kr: 0 };
  }

  const unsubs = codes.map((code) =>
    onValue(
      ref(db, `rooms/${code}/members`),
      (snap) => {
        const val = snap.val() as {
          tw?: Record<string, Member>;
          kr?: Record<string, Member>;
        } | null;
        countsMap[code] = {
          tw: val?.tw ? Object.keys(val.tw).length : 0,
          kr: val?.kr ? Object.keys(val.kr).length : 0,
        };
        onUpdate({ ...countsMap });
      },
      () => {
        // ignore read error
      }
    )
  );

  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}

export async function fetchRoomPreview(rawCode: string): Promise<RoomPreview | null> {
  const db = getFirebaseDb();
  const code = normalizeCode(rawCode);
  if (!db || code.length < 2) return null;

  try {
    const snap = await get(ref(db, `rooms/${code}`));
    if (!snap.exists()) {
      return {
        exists: false,
        code,
        counts: { tw: 0, kr: 0 },
        maxTeamSize: MAX_TEAM_SIZE,
      };
    }
    const raw = snap.val() as RawRoomData;
    return {
      exists: true,
      code,
      counts: {
        tw: raw?.members?.tw ? Object.keys(raw.members.tw).length : 0,
        kr: raw?.members?.kr ? Object.keys(raw.members.kr).length : 0,
      },
      maxTeamSize: MAX_TEAM_SIZE,
    };
  } catch {
    return null;
  }
}

export function useRoomFirebase() {
  const [clientId] = useState<string>(() => getOrCreateClientId());
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const activeRoomRef = useRef<string | null>(null);
  const activeTeamRef = useRef<Team | null>(null);
  const activeNameRef = useRef<string>('');
  const activeJoinedAtRef = useRef<number>(Date.now());
  const hasSeenSelfInRoomRef = useRef<boolean>(false);
  const unsubRoomRef = useRef<Unsubscribe | null>(null);
  const unsubConnRef = useRef<Unsubscribe | null>(null);
  const roomStateRef = useRef<RoomState | null>(null);
  roomStateRef.current = roomState;

  const cleanupListeners = useCallback(() => {
    if (unsubRoomRef.current) {
      unsubRoomRef.current();
      unsubRoomRef.current = null;
    }
    if (unsubConnRef.current) {
      unsubConnRef.current();
      unsubConnRef.current = null;
    }
  }, []);

  const joinRoom = useCallback(
    async (params: JoinParams) => {
      const db = getFirebaseDb();
      if (!db || !isFirebaseConfigured()) {
        setErrorCode('FIREBASE_NOT_CONFIGURED');
        setErrorDetail('Firebase 尚未設定完成');
        setStatus('idle');
        return;
      }

      const code = normalizeCode(params.roomCode);
      if (code.length < 2) {
        setErrorCode('INVALID_CODE');
        setErrorDetail('Invalid room code');
        setStatus('idle');
        return;
      }

      cleanupListeners();
      hasSeenSelfInRoomRef.current = false;
      setErrorCode(null);
      setErrorDetail(null);
      setStatus('connecting');

      const team = params.team;
      const roomRef = ref(db, `rooms/${code}`);

      try {
        let teamFullError = false;
        let finalMember: Member | null = null;
        const joinedAt = Date.now();

        // Atomically initialize room if needed & join team (preserving live room phase for mid-session joiners!)
        await runTransaction(roomRef, (current: RawRoomData | null) => {
          const now = Date.now();
          const data: RawRoomData = current
            ? { ...current }
            : {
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
                leaders: { tw: null, kr: null },
                members: { tw: {}, kr: {} },
                preEndSnapshot: null,
                createdAt: now,
                updatedAt: now,
              };

          const twMap: Record<string, Member> = { ...(data.members?.tw || {}) };
          const krMap: Record<string, Member> = { ...(data.members?.kr || {}) };

          delete twMap[clientId];
          delete krMap[clientId];

          const targetMap = team === 'tw' ? twMap : krMap;
          if (Object.keys(targetMap).length >= MAX_TEAM_SIZE) {
            teamFullError = true;
            return;
          }

          const fallbackName =
            team === 'tw'
              ? `TW-${Object.keys(targetMap).length + 1}`
              : `KR-${Object.keys(targetMap).length + 1}`;

          finalMember = {
            id: clientId,
            name: params.name.trim().slice(0, 24) || fallbackName,
            team,
            joinedAt,
          };

          targetMap[clientId] = finalMember;
          data.members = { tw: twMap, kr: krMap };

          // Only assign leader when a Taiwan student explicitly chooses Leader (never auto-assign first joiner!)
          const prevLeaders = { tw: data.leaders?.tw ?? null, kr: null as string | null };
          if (team === 'tw' && params.isLeader) {
            prevLeaders.tw = clientId;
          } else if (prevLeaders.tw === clientId) {
            prevLeaders.tw = null;
          }
          data.leaders = prevLeaders;
          data.updatedAt = now;
          data.lastEvent = {
            kind: 'member_joined',
            name: finalMember.name,
            team,
            ts: now,
          };

          return data;
        });

        if (teamFullError || !finalMember) {
          setErrorCode('TEAM_FULL');
          setErrorDetail(team === 'tw' ? 'TW_FULL' : 'KR_FULL');
          setStatus('idle');
          return;
        }

        const joinedMember: Member = finalMember;
        activeRoomRef.current = code;
        activeTeamRef.current = team;
        activeNameRef.current = joinedMember.name;
        activeJoinedAtRef.current = joinedAt;

        const connRef = ref(db, '.info/connected');
        unsubConnRef.current = onValue(connRef, (snap) => {
          const isConnected = snap.val() === true;
          if (!activeRoomRef.current || !activeTeamRef.current) return;
          if (isConnected) {
            setStatus('connected');
            const myMemberRef = ref(
              db,
              `rooms/${activeRoomRef.current}/members/${activeTeamRef.current}/${clientId}`
            );
            onDisconnect(myMemberRef).remove().catch(() => {});
            set(myMemberRef, {
              id: clientId,
              name: activeNameRef.current,
              team: activeTeamRef.current,
              joinedAt: activeJoinedAtRef.current,
            }).catch(() => {});
          } else {
            setStatus('reconnecting');
          }
        });

        unsubRoomRef.current = onValue(
          roomRef,
          (snap) => {
            if (!snap.exists()) return;
            const nextState = toRoomState(code, snap.val() as RawRoomData);
            const stillInTw = nextState.members.tw.some((m) => m.id === clientId);
            const stillInKr = nextState.members.kr.some((m) => m.id === clientId);
            const inRoom = stillInTw || stillInKr;

            if (inRoom) {
              hasSeenSelfInRoomRef.current = true;
              activeTeamRef.current = stillInTw ? 'tw' : 'kr';
              setRoomState(nextState);
              setStatus('connected');
            } else if (hasSeenSelfInRoomRef.current) {
              // Was kicked by team leader -> cleanly return to Lobby with notice
              cleanupListeners();
              activeRoomRef.current = null;
              activeTeamRef.current = null;
              hasSeenSelfInRoomRef.current = false;
              setRoomState(null);
              setStatus('idle');
              setErrorCode('KICKED');
              setErrorDetail('KICKED');
            }
          },
          (err) => {
            setErrorCode('CONNECTION_ERROR');
            setErrorDetail(err.message);
            setStatus('error');
          }
        );
      } catch (err) {
        setErrorCode('CONNECTION_ERROR');
        setErrorDetail(err instanceof Error ? err.message : 'Connection failed');
        setStatus('idle');
      }
    },
    [clientId, cleanupListeners]
  );

  const leaveRoom = useCallback(async () => {
    const db = getFirebaseDb();
    const code = activeRoomRef.current;
    const team = activeTeamRef.current;

    cleanupListeners();
    activeRoomRef.current = null;
    activeTeamRef.current = null;
    hasSeenSelfInRoomRef.current = false;
    setRoomState(null);
    setStatus('idle');
    setErrorCode(null);
    setErrorDetail(null);

    if (db && code && team) {
      try {
        const myMemberRef = ref(db, `rooms/${code}/members/${team}/${clientId}`);
        await onDisconnect(myMemberRef).cancel();
        await remove(myMemberRef);
        if (team === 'tw' && roomStateRef.current?.leaders.tw === clientId) {
          await update(ref(db, `rooms/${code}`), { 'leaders/tw': null });
        }
      } catch {
        // ignore
      }
    }
  }, [clientId, cleanupListeners]);

  const sendAction = useCallback(
    async (payload: Record<string, unknown>) => {
      const db = getFirebaseDb();
      const code = activeRoomRef.current;
      const state = roomStateRef.current;
      const myTeam = activeTeamRef.current;
      if (!db || !code || !state || !myTeam) return;

      const roomRef = ref(db, `rooms/${code}`);
      const now = Date.now();
      const isPresenter = myTeam === state.presentingTeam;
      const isMyTeamLeader = myTeam === 'tw' && state.leaders.tw === clientId;

      try {
        switch (payload.type) {
          case 'switch_team': {
            const targetTeam: Team = myTeam === 'tw' ? 'kr' : 'tw';
            let targetFull = false;

            const txResult = await runTransaction(roomRef, (current: RawRoomData | null) => {
              if (!current) return current;
              const twMap: Record<string, Member> = { ...(current.members?.tw || {}) };
              const krMap: Record<string, Member> = { ...(current.members?.kr || {}) };
              const targetMap = targetTeam === 'tw' ? twMap : krMap;
              const sourceMap = myTeam === 'tw' ? twMap : krMap;

              if (!targetMap[clientId] && Object.keys(targetMap).length >= MAX_TEAM_SIZE) {
                targetFull = true;
                return;
              }

              delete sourceMap[clientId];
              targetMap[clientId] = {
                id: clientId,
                name: activeNameRef.current,
                team: targetTeam,
                joinedAt: Date.now(),
              };

              return {
                ...current,
                members: { tw: twMap, kr: krMap },
                updatedAt: now,
                lastEvent: {
                  kind: 'team_switched',
                  name: activeNameRef.current,
                  team: targetTeam,
                  ts: now,
                },
              };
            });

            if (targetFull || !txResult.committed) {
              setErrorCode('TEAM_FULL');
              setErrorDetail(targetTeam === 'tw' ? 'TW_FULL' : 'KR_FULL');
              return;
            }

            const oldMemberRef = ref(db, `rooms/${code}/members/${myTeam}/${clientId}`);
            const newMemberRef = ref(db, `rooms/${code}/members/${targetTeam}/${clientId}`);
            activeTeamRef.current = targetTeam;
            await onDisconnect(oldMemberRef).cancel().catch(() => {});
            await onDisconnect(newMemberRef).remove().catch(() => {});
            break;
          }

          case 'claim_leader': {
            if (myTeam !== 'tw') return;
            await update(roomRef, {
              'leaders/tw': clientId,
              updatedAt: now,
            });
            break;
          }

          case 'kick_member': {
            if (!isMyTeamLeader) return;
            const targetId = String(payload.memberId || '');
            const targetTeam: Team = payload.memberTeam === 'kr' ? 'kr' : 'tw';
            if (!targetId || targetId === clientId) return;

            const updates: Record<string, unknown> = {
              [`members/${targetTeam}/${targetId}`]: null,
              updatedAt: now,
            };
            // If the kicked person was holding the active question lock, unlock cleanly
            if (state.activeQuestionOwnerId === targetId) {
              updates.activeQuestionOwnerId = null;
              updates.activeQuestionOwnerName = null;
            }
            // If the kicked person was selected as responder, clear responder
            if (state.activeResponderId === targetId) {
              updates.activeResponderId = null;
              updates.activeResponderName = null;
            }
            // If the kicked person was stored as leader of that team, clear stored leader
            if (state.leaders[targetTeam] === targetId) {
              updates[`leaders/${targetTeam}`] = null;
            }
            await update(roomRef, updates);
            break;
          }

          case 'select_topic': {
            if (!isPresenter || state.phase !== 'selecting') return;
            const topicId = String(payload.topicId || '');
            if (!ALL_TOPICS[state.presentingTeam].includes(topicId)) return;
            if (state.completedTopicIds.includes(topicId)) return;
            await update(roomRef, {
              currentTopicId: topicId,
              phase: 'introducing',
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              activeResponderId: null,
              activeResponderName: null,
              askedQuestionIndices: {},
              lastAnsweredQuestionIndex: null,
              updatedAt: now,
              lastEvent: { kind: 'topic_selected', topicId, ts: now },
            });
            break;
          }

          case 'back_to_topics': {
            if (!isPresenter || state.phase !== 'introducing') return;
            await update(roomRef, {
              currentTopicId: null,
              phase: 'selecting',
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              activeResponderId: null,
              activeResponderName: null,
              askedQuestionIndices: {},
              lastAnsweredQuestionIndex: null,
              updatedAt: now,
              lastEvent: { kind: 'back_to_topics', ts: now },
            });
            break;
          }

          case 'start_qa': {
            if (!isPresenter || state.phase !== 'introducing' || !state.currentTopicId) return;
            await update(roomRef, {
              phase: 'qa',
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              activeResponderId: null,
              activeResponderName: null,
              lastAnsweredQuestionIndex: null,
              updatedAt: now,
              lastEvent: { kind: 'qa_started', topicId: state.currentTopicId, ts: now },
            });
            break;
          }

          case 'select_responder': {
            if (!isPresenter || state.phase !== 'qa') return;
            // If a question is locked by another online teammate, only that owner can change responder
            if (state.activeQuestionIndex !== null) {
              const ownerOnline = Boolean(
                state.activeQuestionOwnerId &&
                  state.members[state.presentingTeam].some(
                    (m) => m.id === state.activeQuestionOwnerId
                  )
              );
              if (ownerOnline && state.activeQuestionOwnerId !== clientId) return;
            }
            const responderId = payload.responderId ? String(payload.responderId) : null;
            const responderName = payload.responderName ? String(payload.responderName) : null;
            await update(roomRef, {
              activeResponderId: responderId,
              activeResponderName: responderName,
              updatedAt: now,
            });
            break;
          }

          case 'select_question': {
            if (!isPresenter || state.phase !== 'qa') return;
            const idx = Number(payload.questionIndex);
            if (!Number.isInteger(idx) || idx < 0 || idx > 4) return;
            await runTransaction(roomRef, (current: RawRoomData | null) => {
              if (!current || current.phase !== 'qa') return;
              const existingIdx =
                typeof current.activeQuestionIndex === 'number'
                  ? current.activeQuestionIndex
                  : null;
              const ownerId = current.activeQuestionOwnerId ?? null;
              const teamMembers =
                current.presentingTeam === 'kr'
                  ? current.members?.kr || {}
                  : current.members?.tw || {};
              const ownerStillOnline = Boolean(ownerId && teamMembers[ownerId]);

              if (existingIdx !== null && ownerStillOnline) {
                return;
              }

              return {
                ...current,
                activeQuestionIndex: idx,
                activeQuestionOwnerId: clientId,
                activeQuestionOwnerName: activeNameRef.current,
                lastAnsweredQuestionIndex: null,
                updatedAt: now,
                lastEvent: { kind: 'question_selected', questionIndex: idx, ts: now },
              };
            });
            break;
          }

          case 'clear_question': {
            if (!isPresenter || state.phase !== 'qa' || state.activeQuestionIndex === null) return;
            const ownerOnline = Boolean(
              state.activeQuestionOwnerId &&
                state.members[state.presentingTeam].some(
                  (m) => m.id === state.activeQuestionOwnerId
                )
            );
            if (ownerOnline && state.activeQuestionOwnerId !== clientId) return;
            await update(roomRef, {
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              activeResponderId: null,
              activeResponderName: null,
              updatedAt: now,
              lastEvent: { kind: 'question_cleared', ts: now },
            });
            break;
          }

          case 'mark_answered': {
            if (!isPresenter || state.phase !== 'qa' || state.activeQuestionIndex === null) return;
            const ownerOnline = Boolean(
              state.activeQuestionOwnerId &&
                state.members[state.presentingTeam].some(
                  (m) => m.id === state.activeQuestionOwnerId
                )
            );
            if (ownerOnline && state.activeQuestionOwnerId !== clientId) return;
            const answeredIdx = state.activeQuestionIndex;
            const updates: Record<string, unknown> = {
              [`askedQuestionIndices/q_${answeredIdx}`]: true,
              lastAnsweredQuestionIndex: answeredIdx,
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              activeResponderId: null,
              activeResponderName: null,
              updatedAt: now,
              lastEvent: { kind: 'question_answered', questionIndex: answeredIdx, ts: now },
            };
            if (state.currentTopicId) {
              updates[`discussedHistory/${state.currentTopicId}/q_${answeredIdx}`] = true;
            }
            await update(roomRef, updates);
            break;
          }

          case 'end_topic': {
            if (
              !isPresenter ||
              (state.phase !== 'qa' && state.phase !== 'introducing') ||
              !state.currentTopicId
            ) {
              return;
            }
            if (state.phase === 'qa' && state.activeQuestionIndex !== null) {
              const ownerOnline = Boolean(
                state.activeQuestionOwnerId &&
                  state.members[state.presentingTeam].some(
                    (m) => m.id === state.activeQuestionOwnerId
                  )
              );
              if (ownerOnline && state.activeQuestionOwnerId !== clientId) return;
            }
            const finishedTopicId = state.currentTopicId;
            const nextCompleted = state.completedTopicIds.includes(finishedTopicId)
              ? state.completedTopicIds
              : [...state.completedTopicIds, finishedTopicId];

            const otherTeam: Team = state.presentingTeam === 'tw' ? 'kr' : 'tw';
            const otherRemaining = remainingTopicsFor(nextCompleted, otherTeam);
            const currentRemaining = remainingTopicsFor(nextCompleted, state.presentingTeam);

            let nextPresentingTeam: Team = state.presentingTeam;
            let nextPhase: Phase = 'selecting';
            if (otherRemaining.length > 0) {
              nextPresentingTeam = otherTeam;
              nextPhase = 'selecting';
            } else if (currentRemaining.length > 0) {
              nextPresentingTeam = state.presentingTeam;
              nextPhase = 'selecting';
            } else {
              nextPhase = 'summary';
            }

            await update(roomRef, {
              [`completedTopicIds/${finishedTopicId}`]: true,
              currentTopicId: null,
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              activeResponderId: null,
              activeResponderName: null,
              askedQuestionIndices: {},
              lastAnsweredQuestionIndex: null,
              presentingTeam: nextPresentingTeam,
              phase: nextPhase,
              preEndSnapshot: null,
              updatedAt: now,
              lastEvent: {
                kind: 'topic_ended',
                finishedTopicId,
                nextPresentingTeam,
                phase: nextPhase,
                ts: now,
              },
            });
            break;
          }

          case 'end_session': {
            if (!isMyTeamLeader || state.phase === 'summary') return;
            const snapshot: PreEndSnapshot = {
              phase: state.phase,
              presentingTeam: state.presentingTeam,
              currentTopicId: state.currentTopicId,
              activeQuestionIndex: state.activeQuestionIndex,
              activeQuestionOwnerId: state.activeQuestionOwnerId,
              activeQuestionOwnerName: state.activeQuestionOwnerName,
              activeResponderId: state.activeResponderId,
              activeResponderName: state.activeResponderName,
            };
            await update(roomRef, {
              phase: 'summary',
              preEndSnapshot: snapshot,
              updatedAt: now,
              lastEvent: { kind: 'session_ended', ts: now },
            });
            break;
          }

          case 'resume_session': {
            if (!isMyTeamLeader || (state.phase !== 'summary' && state.phase !== 'all_done')) {
              return;
            }
            const snap = state.preEndSnapshot;
            if (snap) {
              await update(roomRef, {
                phase: snap.phase,
                presentingTeam: snap.presentingTeam,
                currentTopicId: snap.currentTopicId ?? null,
                activeQuestionIndex: snap.activeQuestionIndex ?? null,
                activeQuestionOwnerId: snap.activeQuestionOwnerId ?? null,
                activeQuestionOwnerName: snap.activeQuestionOwnerName ?? null,
                activeResponderId: snap.activeResponderId ?? null,
                activeResponderName: snap.activeResponderName ?? null,
                preEndSnapshot: null,
                updatedAt: now,
                lastEvent: { kind: 'session_resumed', ts: now },
              });
            } else {
              await update(roomRef, {
                phase: 'selecting',
                preEndSnapshot: null,
                updatedAt: now,
                lastEvent: { kind: 'session_resumed', ts: now },
              });
            }
            break;
          }

          case 'reset_room': {
            if (!isMyTeamLeader) return;
            await update(roomRef, {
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
            break;
          }

          default:
            break;
        }
      } catch (err) {
        setErrorCode('CONNECTION_ERROR');
        setErrorDetail(err instanceof Error ? err.message : 'Sync action failed');
      }
    },
    [clientId]
  );

  useEffect(() => {
    return () => {
      cleanupListeners();
    };
  }, [cleanupListeners]);

  const clearError = useCallback(() => {
    setErrorCode(null);
    setErrorDetail(null);
  }, []);

  return {
    clientId,
    status,
    roomState,
    errorCode,
    errorDetail,
    clearError,
    joinRoom,
    leaveRoom,
    sendAction,
  };
}
