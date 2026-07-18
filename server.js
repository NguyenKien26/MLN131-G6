const express = require("express");
const path = require("path");
const fs = require("fs");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "MLN131";
const ADMIN_PIPE_TEST_TEAM = "MLN131 ADMIN";
const DATA_DIR = path.join(__dirname, "data");
const RESULT_FILE = path.join(DATA_DIR, "leaderboard.json");

function cleanName(name) {
  return String(name || "").trim().replace(/\s+/g, " ").slice(0, 32);
}

function isAdminPipeTestTeam(name) {
  return cleanName(name).toLocaleUpperCase("vi") === ADMIN_PIPE_TEST_TEAM;
}

function safeNumber(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function safeGameState(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  try {
    const json = JSON.stringify(value);
    if (json.length > 200000) return null;
    return JSON.parse(json);
  } catch (_) {
    return null;
  }
}

function loadResults() {
  try {
    const parsed = JSON.parse(fs.readFileSync(RESULT_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveResults() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(RESULT_FILE, JSON.stringify(state.results, null, 2), "utf8");
  } catch (error) {
    console.warn("Không thể lưu leaderboard.json:", error.message);
  }
}

const state = {
  started: false,
  startedAt: null,
  participants: [],
  results: loadResults()
};

function findTeam(teamName) {
  const key = cleanName(teamName).toLocaleLowerCase("vi");
  return state.participants.find(p => p.teamName.toLocaleLowerCase("vi") === key);
}

function getRank(gameState, score, seconds, mistakes, bestStreak) {
  const hints = safeNumber(gameState?.hints, 0, 1000);
  const awayCount = safeNumber(gameState?.awayCount, 0, 1000);
  const timeouts = safeNumber(gameState?.timeouts, 0, 1000);
  const noSPlus = Boolean(gameState?.noSPlus);
  if (!noSPlus && hints === 0 && awayCount === 0 && timeouts === 0 && seconds <= 720 && mistakes <= 2 && bestStreak >= 12 && score >= 13500) return "S+ · Đại sứ Đại Đoàn Kết";
  if (hints <= 1 && awayCount <= 1 && seconds <= 960 && mistakes <= 4 && score >= 11200) return "S · Công dân Hướng Thiện";
  if (seconds <= 1320 && mistakes <= 7 && score >= 9000) return "A · Người kết nối cộng đồng";
  if (score >= 6500) return "B · Hoàn thành tốt chương 6";
  return "C · Cần ôn lại chương 6";
}

function buildResult(participant, gameState) {
  if (!participant || !gameState || !gameState.finished) return null;
  const teamName = cleanName(participant.teamName || gameState.playerName);
  if (!teamName || isAdminPipeTestTeam(teamName)) return null;

  const score = safeNumber(gameState.score, 0, 1000000);
  const rawTime = safeNumber(gameState.elapsedBeforeFinish, 0, 86400);
  const penalty = safeNumber(gameState.penalty, 0, 86400);
  const timeSeconds = rawTime + penalty;
  const mistakes = safeNumber(gameState.mistakes, 0, 1000);
  const bestStreak = safeNumber(gameState.bestStreak, 0, 1000);
  const resultCode = String(gameState.resultCode || `${teamName}-${state.startedAt || Date.now()}`).slice(0, 80);
  const previous = state.results.find(row => row.teamKey === teamName.toLocaleLowerCase("vi"));

  return {
    id: previous?.id || resultCode,
    teamKey: teamName.toLocaleLowerCase("vi"),
    teamName,
    score,
    timeSeconds,
    correct: safeNumber(gameState.correct, 0, 25),
    mistakes,
    bestStreak,
    hints: safeNumber(gameState.hints, 0, 1000),
    timeouts: safeNumber(gameState.timeouts, 0, 1000),
    awayCount: safeNumber(gameState.awayCount, 0, 1000),
    rank: getRank(gameState, score, timeSeconds, mistakes, bestStreak),
    resultCode,
    submittedAt: previous?.submittedAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function sortResults(rows) {
  return [...rows].sort((a, b) =>
    (b.score - a.score) ||
    (a.timeSeconds - b.timeSeconds) ||
    (a.mistakes - b.mistakes) ||
    (b.bestStreak - a.bestStreak) ||
    (a.submittedAt || "").localeCompare(b.submittedAt || "")
  );
}

function upsertResult(participant, gameState) {
  if (participant?.blockedResultCode && String(gameState?.resultCode || "") === participant.blockedResultCode) return null;
  const row = buildResult(participant, gameState);
  if (!row) return null;
  const index = state.results.findIndex(item => item.teamKey === row.teamKey);
  if (index >= 0) state.results[index] = row;
  else state.results.push(row);
  state.results = sortResults(state.results).slice(0, 100);
  participant.resultSubmitted = true;
  participant.finishedAt = row.submittedAt;
  saveResults();
  return row;
}

function publicParticipants() {
  return state.participants.map(participant => ({
    teamName: participant.teamName,
    joinedAt: participant.joinedAt,
    lastSeenAt: participant.lastSeenAt,
    online: participant.online,
    progress: participant.progress || null,
    violations: participant.violations || { fullscreenExit: 0, hidden: 0, blur: 0 },
    resultSubmitted: Boolean(participant.resultSubmitted),
    finishedAt: participant.finishedAt || null
  }));
}

function publicState() {
  return {
    started: state.started,
    startedAt: state.startedAt,
    participants: publicParticipants(),
    results: sortResults(state.results)
  };
}

function emitAdminState() {
  io.to("admins").emit("admin-state", publicState());
  io.emit("competition-state", { started: state.started, startedAt: state.startedAt });
}

function requireAdmin(socket, callback) {
  if (socket.data.isAdmin) return callback();
  socket.emit("admin-error", { message: "Phiên quản trị không hợp lệ." });
}

app.use(express.static(__dirname));
app.get("/api/state", (_req, res) => res.json({ started: state.started, startedAt: state.startedAt }));

io.on("connection", socket => {
  socket.emit("competition-state", { started: state.started, startedAt: state.startedAt });

  socket.on("admin-auth", (payload, ack) => {
    const ok = String(payload?.password || "") === ADMIN_PASSWORD;
    if (ok) {
      socket.data.isAdmin = true;
      socket.join("admins");
      socket.emit("admin-state", publicState());
    }
    if (typeof ack === "function") ack({ ok });
  });

  socket.on("admin-watch", () => requireAdmin(socket, () => socket.emit("admin-state", publicState())));

  socket.on("team-join", payload => {
    const teamName = cleanName(payload?.teamName);
    if (!teamName) return socket.emit("team-join-error", { message: "Tên nhóm không hợp lệ." });

    const duplicate = state.participants.find(p =>
      p.teamName.toLocaleLowerCase("vi") === teamName.toLocaleLowerCase("vi") &&
      p.socketId !== socket.id && p.online
    );
    if (duplicate) return socket.emit("team-join-error", { message: "Tên nhóm này đang được sử dụng." });

    const existing = state.participants.find(p =>
      p.socketId === socket.id || p.teamName.toLocaleLowerCase("vi") === teamName.toLocaleLowerCase("vi")
    );
    const resumed = Boolean(existing?.gameState);

    if (existing) {
      Object.assign(existing, {
        socketId: socket.id,
        teamName,
        lastSeenAt: new Date().toISOString(),
        online: true
      });
    } else {
      state.participants.push({
        socketId: socket.id,
        teamName,
        joinedAt: new Date().toISOString(),
        lastSeenAt: new Date().toISOString(),
        online: true,
        gameState: null,
        progress: null,
        resultSubmitted: false,
        violations: { fullscreenExit: 0, hidden: 0, blur: 0 }
      });
    }

    socket.data.teamName = teamName;
    const participant = findTeam(teamName);
    socket.emit("team-join-ok", {
      teamName,
      resumed,
      gameState: participant?.gameState || null,
      resultSubmitted: Boolean(participant?.resultSubmitted)
    });
    socket.emit("competition-state", { started: state.started, startedAt: state.startedAt });
    emitAdminState();
  });

  socket.on("team-progress", payload => {
    const teamName = cleanName(payload?.teamName || socket.data.teamName);
    if (!teamName) return;
    const participant = findTeam(teamName);
    if (!participant || participant.socketId !== socket.id) return;

    const gameState = safeGameState(payload?.gameState);
    if (!gameState) return;
    participant.gameState = gameState;
    participant.lastSeenAt = new Date().toISOString();
    participant.progress = {
      score: safeNumber(gameState.score, 0, 1000000),
      correct: safeNumber(gameState.correct, 0, 25),
      currentStation: safeNumber(gameState.currentStation, 0, 4),
      currentChallenge: safeNumber(gameState.currentChallenge, 0, 4),
      pipeMoves: safeNumber(gameState.pipeMoves, 0, 100000),
      finished: Boolean(gameState.finished)
    };

    if (gameState.finished) {
      const row = upsertResult(participant, gameState);
      if (row) socket.emit("team-result-accepted", { resultCode: row.resultCode, submittedAt: row.submittedAt });
    }
    emitAdminState();
  });

  socket.on("team-finish", (payload, ack) => {
    const teamName = cleanName(payload?.teamName || socket.data.teamName);
    const participant = findTeam(teamName);
    if (!participant || participant.socketId !== socket.id) {
      if (typeof ack === "function") ack({ ok: false, message: "Phiên nhóm không hợp lệ." });
      return;
    }
    const gameState = safeGameState(payload?.gameState);
    if (!gameState || !gameState.finished) {
      if (typeof ack === "function") ack({ ok: false, message: "Kết quả chưa hoàn thành." });
      return;
    }
    participant.gameState = gameState;
    const row = upsertResult(participant, gameState);
    emitAdminState();
    if (typeof ack === "function") ack({ ok: Boolean(row), result: row });
  });

  socket.on("anti-cheat-event", payload => {
    const teamName = cleanName(payload?.teamName || socket.data.teamName);
    const participant = findTeam(teamName);
    if (!participant || participant.socketId !== socket.id) return;
    participant.violations ||= { fullscreenExit: 0, hidden: 0, blur: 0 };
    const type = ["fullscreenExit", "hidden", "blur"].includes(payload?.type) ? payload.type : null;
    if (!type) return;
    participant.violations[type] = (participant.violations[type] || 0) + 1;
    participant.lastViolationAt = new Date().toISOString();
    emitAdminState();
  });

  socket.on("admin-start", () => requireAdmin(socket, () => {
    if (state.started) return;
    state.started = true;
    state.startedAt = Date.now();
    io.emit("competition-start", { startedAt: state.startedAt });
    emitAdminState();
  }));

  socket.on("admin-clear-results", () => requireAdmin(socket, () => {
    state.results = [];
    state.participants.forEach(participant => {
      participant.resultSubmitted = false;
      participant.finishedAt = null;
      participant.blockedResultCode = String(participant.gameState?.resultCode || "");
    });
    saveResults();
    emitAdminState();
  }));

  socket.on("admin-reset", () => requireAdmin(socket, () => {
    state.started = false;
    state.startedAt = null;
    state.participants = [];
    state.results = [];
    saveResults();
    io.emit("competition-reset");
    emitAdminState();
  }));

  socket.on("disconnect", () => {
    const participant = state.participants.find(p => p.socketId === socket.id);
    if (participant) {
      participant.lastSeenAt = new Date().toISOString();
      participant.online = false;
    }
    emitAdminState();
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Admin start server running at http://localhost:${PORT}`);
  console.log("Admin password can be changed with the ADMIN_PASSWORD environment variable.");
});
