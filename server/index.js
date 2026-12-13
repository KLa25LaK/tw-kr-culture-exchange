import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || (process.env.NODE_ENV === 'production' ? 3000 : 3001);
const MAX_TEAM_SIZE = 5;

const ALL_TOPICS = {
  tw: ['tw-01', 'tw-02', 'tw-03', 'tw-04', 'tw-05', 'tw-06', 'tw-07'],
  kr: ['kr-01', 'kr-02', 'kr-03', 'kr-04', 'kr-05', 'kr-06', 'kr-07'],
};

const app = express();
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

/**
 * Map<roomCode, {
 *   state: RoomState,
 *   clients: Map<clientId, { ws: WebSocket, member: { id: string, name: string, team: 'tw'|'kr' } }>
 * }>
 */
const rooms = new Map();

function normalizeCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);
}

function createInitialState(code, presentingTeam = 'tw') {
  const now = Date.now();
  return {
    code,
    presentingTeam: presentingTeam === 'kr' ? 'kr' : 'tw',
    phase: 'selecting', // 'selecting' | 'introducing' | 'qa' | 'all_done'
    currentTopicId: null,
    completedTopicIds: [],
    activeQuestionIndex: null,
    askedQuestionIndices: [],
    lastAnsweredQuestionIndex: null,
    members: {
      tw: [],
      kr: [],
    },
    lastEvent: null,
    createdAt: now,
    updatedAt: now,
  };
}

function getOrCreateRoom(code, initialPresentingTeam = 'tw') {
  let room = rooms.get(code);
  if (!room) {
    room = {
      state: createInitialState(code, initialPresentingTeam),
      clients: new Map(),
    };
    rooms.set(code, room);
  }
  return room;
}

function syncMembersList(room) {
  const tw = [];
  const kr = [];
  for (const entry of room.clients.values()) {
    if (entry.member.team === 'tw') tw.push(entry.member);
    else kr.push(entry.member);
  }
  room.state.members = { tw, kr };
}

function broadcastState(room, event = null) {
  syncMembersList(room);
  room.state.updatedAt = Date.now();
  if (event) {
    room.state.lastEvent = { ...event, ts: Date.now() };
  }
  const payload = JSON.stringify({ type: 'state', state: room.state });
  for (const entry of room.clients.values()) {
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(payload);
    }
  }
}

function sendError(ws, code, message) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'error', code, message }));
  }
}

function remainingTopicsFor(state, team) {
  const done = new Set(state.completedTopicIds);
  return ALL_TOPICS[team].filter((id) => !done.has(id));
}

function isPresentingTeam(room, clientId) {
  const entry = room.clients.get(clientId);
  return Boolean(entry && entry.member.team === room.state.presentingTeam);
}

// REST endpoint to preview room occupancy before joining
app.get('/api/rooms/:code', (req, res) => {
  const code = normalizeCode(req.params.code);
  if (!code) {
    return res.status(400).json({ error: 'Invalid room code' });
  }
  const room = rooms.get(code);
  if (!room) {
    return res.json({
      exists: false,
      code,
      counts: { tw: 0, kr: 0 },
      maxTeamSize: MAX_TEAM_SIZE,
    });
  }
  syncMembersList(room);
  return res.json({
    exists: true,
    code,
    counts: {
      tw: room.state.members.tw.length,
      kr: room.state.members.kr.length,
    },
    maxTeamSize: MAX_TEAM_SIZE,
    presentingTeam: room.state.presentingTeam,
    phase: room.state.phase,
    completedCount: room.state.completedTopicIds.length,
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size });
});

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });

  let currentRoomCode = null;
  let currentClientId = null;

  const leaveCurrentRoom = () => {
    if (!currentRoomCode || !currentClientId) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const existing = room.clients.get(currentClientId);
    if (existing && existing.ws === ws) {
      const leftMember = existing.member;
      room.clients.delete(currentClientId);
      broadcastState(room, { kind: 'member_left', name: leftMember.name, team: leftMember.team });
    }
    currentRoomCode = null;
  };

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return sendError(ws, 'BAD_JSON', 'Invalid JSON message');
    }

    if (msg.type === 'ping') {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'pong' }));
      }
      return;
    }

    if (msg.type === 'join') {
      const code = normalizeCode(msg.roomCode);
      const clientId = String(msg.clientId || '').trim().slice(0, 64);
      const team = msg.team === 'kr' ? 'kr' : msg.team === 'tw' ? 'tw' : null;
      const name = String(msg.name || '').trim().slice(0, 24);
      const initialPresentingTeam = msg.initialPresentingTeam === 'kr' ? 'kr' : 'tw';

      if (!code || code.length < 2) {
        return sendError(ws, 'INVALID_CODE', 'Room code must be at least 2 characters');
      }
      if (!clientId || !team) {
        return sendError(ws, 'INVALID_JOIN', 'Missing clientId or team');
      }

      if (currentRoomCode && currentRoomCode !== code) {
        leaveCurrentRoom();
      }

      const room = getOrCreateRoom(code, initialPresentingTeam);
      const existing = room.clients.get(clientId);

      // Check max team capacity (5 per team), unless reconnecting into same team
      const currentTeamMembers = Array.from(room.clients.values()).filter(
        (c) => c.member.team === team && c.member.id !== clientId
      );
      if (currentTeamMembers.length >= MAX_TEAM_SIZE) {
        return sendError(ws, 'TEAM_FULL', team === 'tw' ? 'TW_FULL' : 'KR_FULL');
      }

      if (existing && existing.ws !== ws && existing.ws.readyState === WebSocket.OPEN) {
        try {
          existing.ws.close(4000, 'Replaced by newer connection');
        } catch {
          // ignore
        }
      }

      const fallbackName =
        team === 'tw'
          ? `TW-${currentTeamMembers.length + 1}`
          : `KR-${currentTeamMembers.length + 1}`;
      const member = {
        id: clientId,
        name: name || fallbackName,
        team,
      };

      room.clients.set(clientId, { ws, member });
      currentRoomCode = code;
      currentClientId = clientId;

      broadcastState(room, { kind: 'member_joined', name: member.name, team: member.team });
      return;
    }

    if (!currentRoomCode || !currentClientId) {
      return sendError(ws, 'NOT_IN_ROOM', 'Join a room first');
    }

    const room = rooms.get(currentRoomCode);
    if (!room) {
      return sendError(ws, 'ROOM_NOT_FOUND', 'Room does not exist');
    }

    const state = room.state;

    switch (msg.type) {
      case 'leave': {
        leaveCurrentRoom();
        break;
      }

      case 'switch_team': {
        const entry = room.clients.get(currentClientId);
        if (!entry) return;
        const targetTeam = entry.member.team === 'tw' ? 'kr' : 'tw';
        const targetCount = Array.from(room.clients.values()).filter(
          (c) => c.member.team === targetTeam
        ).length;
        if (targetCount >= MAX_TEAM_SIZE) {
          return sendError(ws, 'TEAM_FULL', targetTeam === 'tw' ? 'TW_FULL' : 'KR_FULL');
        }
        entry.member = { ...entry.member, team: targetTeam };
        broadcastState(room, {
          kind: 'team_switched',
          name: entry.member.name,
          team: targetTeam,
        });
        break;
      }

      case 'swap_starting_team': {
        if (state.phase !== 'selecting') return;
        const nextTeam = state.presentingTeam === 'tw' ? 'kr' : 'tw';
        if (remainingTopicsFor(state, nextTeam).length === 0) return;
        state.presentingTeam = nextTeam;
        broadcastState(room, { kind: 'turn_changed', presentingTeam: nextTeam });
        break;
      }

      case 'select_topic': {
        if (!isPresentingTeam(room, currentClientId)) {
          return sendError(ws, 'NOT_PRESENTER', 'Only the presenting team can select a topic');
        }
        if (state.phase !== 'selecting') return;
        const topicId = String(msg.topicId || '');
        const allowedTopics = ALL_TOPICS[state.presentingTeam];
        if (!allowedTopics.includes(topicId)) {
          return sendError(ws, 'INVALID_TOPIC', 'Topic does not belong to presenting team');
        }
        if (state.completedTopicIds.includes(topicId)) {
          return sendError(ws, 'TOPIC_COMPLETED', 'Topic already presented');
        }
        state.currentTopicId = topicId;
        state.phase = 'introducing';
        state.activeQuestionIndex = null;
        state.askedQuestionIndices = [];
        state.lastAnsweredQuestionIndex = null;
        broadcastState(room, { kind: 'topic_selected', topicId });
        break;
      }

      case 'back_to_topics': {
        if (!isPresentingTeam(room, currentClientId)) return;
        if (state.phase !== 'introducing') return;
        state.currentTopicId = null;
        state.phase = 'selecting';
        state.activeQuestionIndex = null;
        state.askedQuestionIndices = [];
        state.lastAnsweredQuestionIndex = null;
        broadcastState(room, { kind: 'back_to_topics' });
        break;
      }

      case 'start_qa': {
        if (!isPresentingTeam(room, currentClientId)) return;
        if (state.phase !== 'introducing' || !state.currentTopicId) return;
        state.phase = 'qa';
        state.activeQuestionIndex = null;
        state.lastAnsweredQuestionIndex = null;
        broadcastState(room, { kind: 'qa_started', topicId: state.currentTopicId });
        break;
      }

      case 'back_to_intro': {
        if (!isPresentingTeam(room, currentClientId)) return;
        if (state.phase !== 'qa' || !state.currentTopicId) return;
        state.phase = 'introducing';
        state.activeQuestionIndex = null;
        broadcastState(room, { kind: 'back_to_intro' });
        break;
      }

      case 'select_question': {
        if (!isPresentingTeam(room, currentClientId)) return;
        if (state.phase !== 'qa') return;
        const idx = Number(msg.questionIndex);
        if (!Number.isInteger(idx) || idx < 0 || idx > 4) return;
        state.activeQuestionIndex = idx;
        state.lastAnsweredQuestionIndex = null;
        broadcastState(room, { kind: 'question_selected', questionIndex: idx });
        break;
      }

      case 'clear_question': {
        if (!isPresentingTeam(room, currentClientId)) return;
        if (state.phase !== 'qa') return;
        state.activeQuestionIndex = null;
        broadcastState(room, { kind: 'question_cleared' });
        break;
      }

      case 'mark_answered': {
        if (!isPresentingTeam(room, currentClientId)) return;
        if (state.phase !== 'qa' || state.activeQuestionIndex === null) return;
        const answeredIdx = state.activeQuestionIndex;
        if (!state.askedQuestionIndices.includes(answeredIdx)) {
          state.askedQuestionIndices.push(answeredIdx);
        }
        state.lastAnsweredQuestionIndex = answeredIdx;
        state.activeQuestionIndex = null;
        broadcastState(room, { kind: 'question_answered', questionIndex: answeredIdx });
        break;
      }

      case 'end_topic': {
        if (!isPresentingTeam(room, currentClientId)) return;
        if ((state.phase !== 'qa' && state.phase !== 'introducing') || !state.currentTopicId) {
          return;
        }
        if (!state.completedTopicIds.includes(state.currentTopicId)) {
          state.completedTopicIds.push(state.currentTopicId);
        }
        const finishedTopicId = state.currentTopicId;
        state.currentTopicId = null;
        state.activeQuestionIndex = null;
        state.askedQuestionIndices = [];
        state.lastAnsweredQuestionIndex = null;

        const otherTeam = state.presentingTeam === 'tw' ? 'kr' : 'tw';
        const otherRemaining = remainingTopicsFor(state, otherTeam);
        const currentRemaining = remainingTopicsFor(state, state.presentingTeam);

        if (otherRemaining.length > 0) {
          state.presentingTeam = otherTeam;
          state.phase = 'selecting';
        } else if (currentRemaining.length > 0) {
          state.phase = 'selecting';
        } else {
          state.phase = 'all_done';
        }

        broadcastState(room, {
          kind: 'topic_ended',
          finishedTopicId,
          nextPresentingTeam: state.presentingTeam,
          phase: state.phase,
        });
        break;
      }

      case 'reset_room': {
        const nextFirst = msg.presentingTeam === 'kr' ? 'kr' : 'tw';
        state.presentingTeam = nextFirst;
        state.phase = 'selecting';
        state.currentTopicId = null;
        state.completedTopicIds = [];
        state.activeQuestionIndex = null;
        state.askedQuestionIndices = [];
        state.lastAnsweredQuestionIndex = null;
        broadcastState(room, { kind: 'room_reset' });
        break;
      }

      default:
        break;
    }
  });

  ws.on('close', () => {
    leaveCurrentRoom();
  });
});

// Heartbeat to prune dead sockets
const heartbeatInterval = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }

  // Clean up empty rooms older than 6 hours
  const sixHoursAgo = Date.now() - 6 * 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    if (room.clients.size === 0 && room.state.updatedAt < sixHoursAgo) {
      rooms.delete(code);
    }
  }
}, 30000);

wss.on('close', () => clearInterval(heartbeatInterval));

// Serve built frontend in production
if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(__dirname, '../dist');
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`TW-KR Culture Exchange server listening on http://localhost:${PORT}`);
});
