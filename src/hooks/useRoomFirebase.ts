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
import type { Member, Phase, RoomEvent, RoomState, Team } from '../types';

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'error';

export interface JoinParams {
  roomCode: string;
  name: string;
  team: Team;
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
  activeQuestionIndex?: number | null;
  activeQuestionOwnerId?: string | null;
  activeQuestionOwnerName?: string | null;
  askedQuestionIndices?: Record<string, boolean> | (boolean | number | null | undefined)[];
  lastAnsweredQuestionIndex?: number | null;
  members?: {
    tw?: Record<string, Member>;
    kr?: Record<string, Member>;
  };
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
    .filter((n) => Number.isInteger(n));
}

function toRoomState(code: string, raw: RawRoomData | null): RoomState {
  const twMembers = raw?.members?.tw ? Object.values(raw.members.tw) : [];
  const krMembers = raw?.members?.kr ? Object.values(raw.members.kr) : [];
  return {
    code: raw?.code || code,
    presentingTeam: raw?.presentingTeam === 'kr' ? 'kr' : 'tw',
    phase: raw?.phase || 'selecting',
    currentTopicId: raw?.currentTopicId ?? null,
    completedTopicIds: toStringList(raw?.completedTopicIds),
    activeQuestionIndex:
      typeof raw?.activeQuestionIndex === 'number' ? raw.activeQuestionIndex : null,
    activeQuestionOwnerId: raw?.activeQuestionOwnerId ?? null,
    activeQuestionOwnerName: raw?.activeQuestionOwnerName ?? null,
    askedQuestionIndices: toNumberList(raw?.askedQuestionIndices),
    lastAnsweredQuestionIndex:
      typeof raw?.lastAnsweredQuestionIndex === 'number' ? raw.lastAnsweredQuestionIndex : null,
    members: {
      tw: twMembers,
      kr: krMembers,
    },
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
      setErrorCode(null);
      setErrorDetail(null);
      setStatus('connecting');

      const team = params.team;
      const roomRef = ref(db, `rooms/${code}`);

      try {
        // Atomically initialize room if needed & join team (enforcing max 5 per team)
        let teamFullError = false;
        let finalMember: Member | null = null;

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
                activeQuestionIndex: null,
                activeQuestionOwnerId: null,
                activeQuestionOwnerName: null,
                askedQuestionIndices: {},
                lastAnsweredQuestionIndex: null,
                members: { tw: {}, kr: {} },
                createdAt: now,
                updatedAt: now,
              };

          const twMap: Record<string, Member> = { ...(data.members?.tw || {}) };
          const krMap: Record<string, Member> = { ...(data.members?.kr || {}) };

          // Remove from opposite team if switching/rejoining
          delete twMap[clientId];
          delete krMap[clientId];

          const targetMap = team === 'tw' ? twMap : krMap;
          if (Object.keys(targetMap).length >= MAX_TEAM_SIZE) {
            teamFullError = true;
            return; // abort transaction
          }

          const fallbackName =
            team === 'tw'
              ? `TW-${Object.keys(targetMap).length + 1}`
              : `KR-${Object.keys(targetMap).length + 1}`;

          finalMember = {
            id: clientId,
            name: params.name.trim().slice(0, 24) || fallbackName,
            team,
          };

          targetMap[clientId] = finalMember;
          data.members = { tw: twMap, kr: krMap };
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

        // Register automatic presence cleanup on disconnect + re-register on reconnect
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
            }).catch(() => {});
          } else {
            setStatus('reconnecting');
          }
        });

        // Subscribe to real-time room state changes
        unsubRoomRef.current = onValue(
          roomRef,
          (snap) => {
            if (!snap.exists()) return;
            const nextState = toRoomState(code, snap.val() as RawRoomData);
            setRoomState(nextState);
            setStatus('connected');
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
    setRoomState(null);
    setStatus('idle');
    setErrorCode(null);
    setErrorDetail(null);

    if (db && code && team) {
      try {
        const myMemberRef = ref(db, `rooms/${code}/members/${team}/${clientId}`);
        await onDisconnect(myMemberRef).cancel();
        await remove(myMemberRef);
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
                return; // abort atomically; original team membership stays untouched
              }

              delete sourceMap[clientId];
              targetMap[clientId] = {
                id: clientId,
                name: activeNameRef.current,
                team: targetTeam,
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
              lastAnsweredQuestionIndex: null,
              updatedAt: now,
              lastEvent: { kind: 'qa_started', topicId: state.currentTopicId, ts: now },
            });
            break;
          }

          case 'select_question': {
            if (!isPresenter || state.phase !== 'qa') return;
            const idx = Number(payload.questionIndex);
            if (!Number.isInteger(idx) || idx < 0 || idx > 4) return;
            // Atomically lock question to the student who clicked it; block others until owner clicks "Done"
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

              // If a question is currently active and its owner is online, nobody else (or even re-picking before Done) can steal/switch it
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
            await update(roomRef, {
              [`askedQuestionIndices/q_${answeredIdx}`]: true,
              lastAnsweredQuestionIndex: answeredIdx,
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              updatedAt: now,
              lastEvent: { kind: 'question_answered', questionIndex: answeredIdx, ts: now },
            });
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
            // Do not let another teammate end the topic while the question owner is still active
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
              nextPhase = 'all_done';
            }

            await update(roomRef, {
              [`completedTopicIds/${finishedTopicId}`]: true,
              currentTopicId: null,
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              askedQuestionIndices: {},
              lastAnsweredQuestionIndex: null,
              presentingTeam: nextPresentingTeam,
              phase: nextPhase,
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

          case 'reset_room': {
            // Always start fresh from Taiwan
            await update(roomRef, {
              presentingTeam: 'tw',
              phase: 'selecting',
              currentTopicId: null,
              completedTopicIds: {},
              activeQuestionIndex: null,
              activeQuestionOwnerId: null,
              activeQuestionOwnerName: null,
              askedQuestionIndices: {},
              lastAnsweredQuestionIndex: null,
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
