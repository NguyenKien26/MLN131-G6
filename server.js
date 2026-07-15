const express = require("express");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "MLN131";

const state = { started: false, startedAt: null, participants: [] };

function cleanName(name) {
  return String(name || "").trim().replace(/\s+/g, " ").slice(0, 32);
}
function publicState() {
  return { started: state.started, startedAt: state.startedAt, participants: state.participants };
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
    const duplicate = state.participants.find(p => p.teamName.toLocaleLowerCase("vi") === teamName.toLocaleLowerCase("vi") && p.socketId !== socket.id && p.online);
    if (duplicate) return socket.emit("team-join-error", { message: "Tên nhóm này đang được sử dụng." });

    const existing = state.participants.find(p => p.socketId === socket.id || p.teamName.toLocaleLowerCase("vi") === teamName.toLocaleLowerCase("vi"));
    if (existing) Object.assign(existing, { socketId: socket.id, teamName, lastSeenAt: new Date().toISOString(), online: true });
    else state.participants.push({ socketId: socket.id, teamName, joinedAt: new Date().toISOString(), lastSeenAt: new Date().toISOString(), online: true });

    socket.emit("team-join-ok", { teamName });
    socket.emit("competition-state", { started: state.started, startedAt: state.startedAt });
    emitAdminState();
  });

  socket.on("admin-start", () => requireAdmin(socket, () => {
    if (state.started) return;
    state.started = true;
    state.startedAt = Date.now();
    io.emit("competition-start", { startedAt: state.startedAt });
    emitAdminState();
  }));

  socket.on("admin-reset", () => requireAdmin(socket, () => {
    state.started = false;
    state.startedAt = null;
    state.participants = [];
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
