const els = {
  leaderBody: document.getElementById("leaderBody"),
  clearLeaderboardBtn: document.getElementById("clearLeaderboardBtn"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  liveRankingStatus: document.getElementById("liveRankingStatus"),
  toast: document.getElementById("toast"),
  podium: document.getElementById("podium"),
  adminGate: document.getElementById("adminGate"),
  adminPanel: document.getElementById("adminPanel"),
  adminPassword: document.getElementById("adminPassword"),
  adminLoginBtn: document.getElementById("adminLoginBtn"),
  adminStartAllBtn: document.getElementById("adminStartAllBtn"),
  adminResetMatchBtn: document.getElementById("adminResetMatchBtn"),
  adminServerStatus: document.getElementById("adminServerStatus"),
  participantCount: document.getElementById("participantCount"),
  participantList: document.getElementById("participantList")
};

let adminUnlocked = false;
let pendingAdminPassword = "";
let adminSocket = null;
let participants = [];
let liveResults = [];
let competitionStarted = false;

function setAdminServerStatus(message, mode = "warn") {
  if (!els.adminServerStatus) return;
  els.adminServerStatus.textContent = message;
  els.adminServerStatus.className = `admin-status ${mode}`;
}

function setLiveRankingStatus(message, mode = "pending") {
  if (!els.liveRankingStatus) return;
  els.liveRankingStatus.textContent = message;
  els.liveRankingStatus.dataset.mode = mode;
}

function updateAdminVisibility() {
  els.adminGate?.classList.toggle("hidden", adminUnlocked);
  els.adminPanel?.classList.toggle("hidden", !adminUnlocked);
  document.querySelectorAll(".admin-only").forEach(el => el.classList.toggle("hidden", !adminUnlocked));
}

function unlockAdmin() {
  const typed = (els.adminPassword?.value || "").trim();
  if (!typed) return showToast("Hãy nhập mật khẩu admin.");
  pendingAdminPassword = typed;
  els.adminLoginBtn.disabled = true;
  els.adminLoginBtn.textContent = "Đang xác thực...";
  bootAdminRealtime(true);
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>'"]/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  }[ch]));
}

function formatTime(seconds) {
  seconds = Number(seconds || 0);
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function sortLeaderboard(rows) {
  return [...rows].sort((a, b) =>
    (Number(b.score) - Number(a.score)) ||
    (Number(a.timeSeconds) - Number(b.timeSeconds)) ||
    (Number(a.mistakes) - Number(b.mistakes)) ||
    (Number(b.bestStreak) - Number(a.bestStreak)) ||
    String(a.submittedAt || "").localeCompare(String(b.submittedAt || ""))
  );
}

function renderParticipants() {
  if (!els.participantList || !els.participantCount) return;
  const rows = participants || [];
  const completed = rows.filter(p => p.resultSubmitted || p.progress?.finished).length;
  const online = rows.filter(p => p.online !== false).length;
  els.participantCount.textContent = `${rows.length} nhóm · ${online} trực tuyến · ${completed} hoàn thành`;

  if (!rows.length) {
    els.participantList.innerHTML = `<p>Chưa có nhóm nào tham gia.</p>`;
    return;
  }

  els.participantList.innerHTML = rows.map((p, i) => {
    const progress = p.progress || {};
    const finished = Boolean(p.resultSubmitted || progress.finished);
    const statusText = finished
      ? "Đã hoàn thành · đã gửi kết quả"
      : p.online === false
        ? "Mất kết nối · có thể vào lại bằng tên nhóm"
        : competitionStarted
          ? `Đang thi · ${Number(progress.correct || 0)}/25 câu đúng`
          : "Đang chờ bắt đầu";
    const statusClass = finished ? "finished" : p.online === false ? "offline" : "online";
    return `
      <div class="participant-item ${statusClass}">
        <strong>${i + 1}. ${escapeHtml(p.teamName || "Ẩn danh")}</strong>
        <span>${statusText}${progress.score ? ` · ${Number(progress.score)} điểm` : ""}</span>
      </div>
    `;
  }).join("");
}

function renderPodium(rows) {
  if (!els.podium) return;
  const top = rows.slice(0, 3);
  if (!top.length) {
    els.podium.innerHTML = `<div class="podium-empty">Top 3 sẽ xuất hiện ngay khi có nhóm đầu tiên hoàn thành.</div>`;
    return;
  }
  const order = top.length === 3 ? [top[1], top[0], top[2]] : top;
  els.podium.innerHTML = order.map(row => {
    const actualRank = top.indexOf(row) + 1;
    const rankClass = actualRank === 1 ? "first" : actualRank === 2 ? "second" : "third";
    return `
      <article class="podium-card ${rankClass}">
        <div class="podium-rank">#${actualRank}</div>
        <h3>${escapeHtml(row.teamName)}</h3>
        <strong>${Number(row.score || 0)} điểm</strong>
        <p>${formatTime(row.timeSeconds)} · ${Number(row.correct || 0)} câu đúng</p>
      </article>
    `;
  }).join("");
}

function renderLeaderboard() {
  const rows = sortLeaderboard(liveResults);
  renderPodium(rows);
  setLiveRankingStatus(
    rows.length ? `Đã nhận tự động ${rows.length} kết quả hoàn thành` : "Đang chờ nhóm đầu tiên hoàn thành",
    rows.length ? "ok" : "pending"
  );

  if (els.clearLeaderboardBtn) els.clearLeaderboardBtn.disabled = !rows.length;
  if (els.exportCsvBtn) els.exportCsvBtn.disabled = !rows.length;
  if (!els.leaderBody) return;

  if (!rows.length) {
    els.leaderBody.innerHTML = `<tr><td colspan="11">Chưa có nhóm nào hoàn thành. Bảng sẽ tự cập nhật mà không cần upload PDF.</td></tr>`;
    return;
  }

  els.leaderBody.innerHTML = rows.map((row, index) => `
    <tr class="${index < 3 ? `top-row top-${index + 1}` : ""}">
      <td><strong>#${index + 1}</strong></td>
      <td>${escapeHtml(row.teamName)}</td>
      <td><strong>${Number(row.score || 0)}</strong></td>
      <td>${formatTime(row.timeSeconds)}</td>
      <td>${Number(row.correct || 0)}</td>
      <td>${Number(row.mistakes || 0)}</td>
      <td>${Number(row.bestStreak || 0)}</td>
      <td>${Number(row.hints || 0)}</td>
      <td>${Number(row.timeouts || 0)}</td>
      <td>${Number(row.awayCount || 0)}</td>
      <td>${escapeHtml(row.rank || "--")}</td>
    </tr>
  `).join("");
}

function exportLeaderboardCsv() {
  const rows = sortLeaderboard(liveResults);
  if (!rows.length) return showToast("BXH chưa có dữ liệu để xuất.");
  const headers = ["Hang", "Nhom", "Diem", "Thoi gian giay", "Dung", "Sai", "Combo", "Goi y", "Het gio", "Roi tab", "Rank", "Nop luc"];
  const lines = [
    headers,
    ...rows.map((r, i) => [
      i + 1,
      r.teamName,
      r.score,
      r.timeSeconds,
      r.correct,
      r.mistakes,
      r.bestStreak,
      r.hints,
      r.timeouts,
      r.awayCount,
      r.rank,
      r.submittedAt
    ])
  ].map(row => row.map(value => `"${String(value ?? "").replaceAll('"', '""')}"`).join(","));

  const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "bang-xep-hang-truc-tiep-mln131.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function bootAdminRealtime(authenticate = false) {
  if (!window.io) {
    setAdminServerStatus("Không thấy realtime server. Hãy chạy npm start rồi mở trang bằng http://localhost:3000", "bad");
    setLiveRankingStatus("Không có kết nối realtime", "bad");
    els.adminLoginBtn.disabled = false;
    els.adminLoginBtn.textContent = "Mở trang admin";
    return;
  }

  if (!adminSocket) {
    adminSocket = window.io({ transports: ["websocket", "polling"] });
    adminSocket.on("connect", () => {
      setAdminServerStatus("Đã kết nối máy chủ · chờ xác thực admin", "warn");
      setLiveRankingStatus("Đã kết nối · chờ mở quyền admin", "pending");
      if (pendingAdminPassword) authenticateAdmin();
    });
    adminSocket.on("disconnect", () => {
      setAdminServerStatus("Mất kết nối realtime server", "bad");
      setLiveRankingStatus("Mất kết nối · dữ liệu trên màn hình chưa được cập nhật", "bad");
    });
    adminSocket.on("admin-error", payload => showToast(payload?.message || "Thao tác admin bị từ chối."));
    adminSocket.on("admin-state", payload => {
      participants = Array.isArray(payload?.participants) ? payload.participants : [];
      liveResults = Array.isArray(payload?.results) ? payload.results : [];
      competitionStarted = Boolean(payload?.started);
      setAdminServerStatus(competitionStarted ? "Trận đã bắt đầu · đang nhận kết quả trực tiếp" : "Phòng chờ đang mở", "ok");
      renderParticipants();
      renderLeaderboard();
      if (els.adminStartAllBtn) els.adminStartAllBtn.disabled = competitionStarted;
      if (els.adminResetMatchBtn) els.adminResetMatchBtn.disabled = !competitionStarted && !participants.length && !liveResults.length;
    });
  }

  if (authenticate && adminSocket.connected) authenticateAdmin();
}

function authenticateAdmin() {
  if (!adminSocket?.connected || !pendingAdminPassword) return;
  adminSocket.emit("admin-auth", { password: pendingAdminPassword }, response => {
    els.adminLoginBtn.disabled = false;
    els.adminLoginBtn.textContent = "Mở trang admin";
    if (!response?.ok) {
      pendingAdminPassword = "";
      els.adminPassword?.select();
      return showToast("Sai mật khẩu admin.");
    }
    adminUnlocked = true;
    updateAdminVisibility();
    showToast("Đã xác thực và mở trang admin.");
    adminSocket.emit("admin-watch");
  });
}

function showToast(message) {
  if (!els.toast) return alert(message);
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 2400);
}

updateAdminVisibility();
renderLeaderboard();

els.adminLoginBtn?.addEventListener("click", unlockAdmin);
els.adminPassword?.addEventListener("keydown", event => {
  if (event.key === "Enter") unlockAdmin();
});

els.adminStartAllBtn?.addEventListener("click", () => {
  if (!adminSocket || !adminSocket.connected) return showToast("Chưa kết nối realtime server.");
  if (!participants.length && !confirm("Chưa có nhóm nào trong phòng chờ. Vẫn bắt đầu?")) return;
  adminSocket.emit("admin-start");
  showToast("Đã bấm bắt đầu toàn bộ nhóm.");
});

els.adminResetMatchBtn?.addEventListener("click", () => {
  if (!adminSocket || !adminSocket.connected) return showToast("Chưa kết nối realtime server.");
  if (!confirm("Reset toàn bộ phòng chờ, tiến trình và bảng xếp hạng?")) return;
  adminSocket.emit("admin-reset");
  showToast("Đã reset toàn bộ trận đấu.");
});

els.clearLeaderboardBtn?.addEventListener("click", () => {
  if (!adminSocket || !adminSocket.connected || !adminUnlocked) return showToast("Chưa kết nối hoặc chưa xác thực admin.");
  if (!confirm("Xóa toàn bộ kết quả trên bảng xếp hạng? Tiến trình của các nhóm vẫn được giữ.")) return;
  adminSocket.emit("admin-clear-results");
  showToast("Đã yêu cầu xóa bảng xếp hạng.");
});

els.exportCsvBtn?.addEventListener("click", exportLeaderboardCsv);
