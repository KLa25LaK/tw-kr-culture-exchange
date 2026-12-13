import { useCallback, useEffect, useRef, useState } from 'react';
import type { RoomState, Team } from '../types';

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'error';

export interface JoinParams {
  roomCode: string;
  name: string;
  team: Team;
  initialPresentingTeam: Team;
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

function buildWsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export function useRoomSocket() {
  const [clientId] = useState<string>(() => getOrCreateClientId());
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const joinParamsRef = useRef<JoinParams | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const pingTimerRef = useRef<number | null>(null);
  const manualLeaveRef = useRef(false);

  const clearTimers = () => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (pingTimerRef.current !== null) {
      window.clearInterval(pingTimerRef.current);
      pingTimerRef.current = null;
    }
  };

  const connectAndJoin = useCallback(
    (params: JoinParams, isReconnect = false) => {
      clearTimers();
      manualLeaveRef.current = false;
      joinParamsRef.current = params;
      setErrorCode(null);
      setErrorDetail(null);
      setStatus(isReconnect ? 'reconnecting' : 'connecting');

      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
        wsRef.current = null;
      }

      const ws = new WebSocket(buildWsUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'join',
            roomCode: params.roomCode,
            clientId,
            name: params.name,
            team: params.team,
            initialPresentingTeam: params.initialPresentingTeam,
          })
        );

        pingTimerRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 20000);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'state' && msg.state) {
            setStatus('connected');
            setRoomState(msg.state as RoomState);
            // Keep joinParamsRef team in sync if user switched teams
            const allMembers = [...msg.state.members.tw, ...msg.state.members.kr];
            const me = allMembers.find((m: { id: string; team: Team }) => m.id === clientId);
            if (me && joinParamsRef.current) {
              joinParamsRef.current = { ...joinParamsRef.current, team: me.team };
            }
          } else if (msg.type === 'error') {
            setErrorCode(msg.code || 'UNKNOWN');
            setErrorDetail(msg.message || '');
            if (msg.code === 'TEAM_FULL' || msg.code === 'INVALID_CODE') {
              manualLeaveRef.current = true;
              setStatus('idle');
              ws.close();
            }
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        if (!manualLeaveRef.current && !roomState) {
          setErrorCode('CONNECTION_ERROR');
        }
      };

      ws.onclose = (evt) => {
        clearTimers();
        if (manualLeaveRef.current || evt.code === 4000) {
          return;
        }
        if (joinParamsRef.current) {
          setStatus('reconnecting');
          reconnectTimerRef.current = window.setTimeout(() => {
            if (joinParamsRef.current && !manualLeaveRef.current) {
              connectAndJoin(joinParamsRef.current, true);
            }
          }, 1800);
        } else {
          setStatus('idle');
        }
      };
    },
    [clientId, roomState]
  );

  const sendAction = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }, []);

  const leaveRoom = useCallback(() => {
    manualLeaveRef.current = true;
    joinParamsRef.current = null;
    clearTimers();
    const ws = wsRef.current;
    if (ws) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'leave' }));
      }
      ws.close();
      wsRef.current = null;
    }
    setRoomState(null);
    setStatus('idle');
    setErrorCode(null);
    setErrorDetail(null);
  }, []);

  useEffect(() => {
    return () => {
      manualLeaveRef.current = true;
      clearTimers();
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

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
    joinRoom: connectAndJoin,
    leaveRoom,
    sendAction,
  };
}
