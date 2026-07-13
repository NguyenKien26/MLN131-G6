const express = require("express");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;

const state = {
  started: false,
  startedAt: null,
  participants: []
};

function cleanName(name) {
  return String(name || "Ẩn danh").trim().replace(/\s+/g, " ").slice(0, 32) || "Ẩn danh";
}
function publicState() {
  return {
    started: state.started,
    startedAt: state.startedAt,
    participants: state.participants
  };
}
function emitAdminState() {
  io.emit("admin-state", publicState());
  io.emit("competition-state", { started: state.started, startedAt: state.startedAt });
}

app.use(express.static(__dirname));
app.get("/api/state", (_req, res) => res.json(publicState()));

io.on("connection", socket => {
  socket.emit("competition-state", { started: state.started, startedAt: state.startedAt });
  socket.on("admin-watch", () => {
    socket.emit("admin-state", publicState());
  });
  socket.on("team-join", payload => {
    const teamName = cleanName(payload?.teamName);
    const existing = state.participants.find(p => p.socketId === socket.id || p.teamName === teamName);
    if (existing) {
      existing.socketId = socket.id;
      existing.teamName = teamName;
      existing.lastSeenAt = new Date().toISOString();
    } else {
      state.participants.push({
        socketId: socket.id,
        teamName,
        joinedAt: new Date().toISOString(),
        lastSeenAt: new Date().toISOString()
      });
    }
    socket.emit("competition-state", { started: state.started, startedAt: state.startedAt });
    emitAdminState();
  });
  socket.on("admin-start", () => {
    state.started = true;
    state.startedAt = Date.now();
    io.emit("competition-start", { startedAt: state.startedAt });
    emitAdminState();
  });
  socket.on("admin-reset", () => {
    state.started = false;
    state.startedAt = null;
    state.participants = [];
    io.emit("competition-reset");
    emitAdminState();
  });
  socket.on("disconnect", () => {
    const participant = state.participants.find(p => p.socketId === socket.id);
    if (participant) participant.lastSeenAt = new Date().toISOString();
    emitAdminState();
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Admin start server running at http://localhost:${PORT}`);
});
