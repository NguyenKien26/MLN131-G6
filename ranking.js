
const leaderboardKey = "vdh-pdf-leaderboard";
const els = {
  leaderBody: document.getElementById("leaderBody"),
  clearLeaderboardBtn: document.getElementById("clearLeaderboardBtn"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  pdfUploadInput: document.getElementById("pdfUploadInput"),
  pdfDropZone: document.getElementById("pdfDropZone"),
  pdfImportStatus: document.getElementById("pdfImportStatus"),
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
let competitionStarted = false;

function setAdminServerStatus(message, mode = "warn") {
  if (!els.adminServerStatus) return;
  els.adminServerStatus.textContent = message;
  els.adminServerStatus.className = `admin-status ${mode}`;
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
function renderParticipants() {
  if (!els.participantList || !els.participantCount) return;
  const rows = participants || [];
  els.participantCount.textContent = `${rows.length} nhóm ${competitionStarted ? "đã sẵn sàng / đang thi" : "đang chờ"}`;
  if (!rows.length) {
    els.participantList.innerHTML = `<p>Chưa có nhóm nào tham gia.</p>`;
    return;
  }
  els.participantList.innerHTML = rows.map((p, i) => `
    <div class="participant-item">
      <strong>${i + 1}. ${escapeHtml(p.teamName || "Ẩn danh")}</strong>
      <span>${p.online === false ? "Mất kết nối" : "Đang trực tuyến"} · ${p.joinedAt ? new Date(p.joinedAt).toLocaleTimeString("vi-VN") : "đã vào"}</span>
    </div>
  `).join("");
}
function bootAdminRealtime(authenticate = false) {
  if (!window.io) {
    setAdminServerStatus("Không thấy realtime server. Hãy chạy npm start rồi mở trang bằng http://localhost:3000", "bad");
    els.adminLoginBtn.disabled = false;
    els.adminLoginBtn.textContent = "Mở trang admin";
    return;
  }
  if (!adminSocket) {
    adminSocket = window.io({ transports: ["websocket", "polling"] });
    adminSocket.on("connect", () => {
      setAdminServerStatus("Đã kết nối máy chủ · chờ xác thực admin", "warn");
      if (pendingAdminPassword) authenticateAdmin();
    });
    adminSocket.on("disconnect", () => setAdminServerStatus("Mất kết nối realtime server", "bad"));
    adminSocket.on("admin-error", payload => showToast(payload?.message || "Thao tác admin bị từ chối."));
    adminSocket.on("admin-state", payload => {
      participants = Array.isArray(payload?.participants) ? payload.participants : [];
      competitionStarted = Boolean(payload?.started);
      setAdminServerStatus(competitionStarted ? "Trận đã bắt đầu" : "Phòng chờ đang mở", "ok");
      renderParticipants();
      if (els.adminStartAllBtn) els.adminStartAllBtn.disabled = competitionStarted;
      if (els.adminResetMatchBtn) els.adminResetMatchBtn.disabled = !competitionStarted && !participants.length;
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
function updatePdfImportStatus(message) {
  if (els.pdfImportStatus) els.pdfImportStatus.textContent = message;
}
function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>'"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[ch]));
}
function formatTime(seconds) {
  seconds = Number(seconds || 0);
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}
function getLeaderboard() {
  try { return JSON.parse(localStorage.getItem(leaderboardKey) || "[]"); }
  catch (_) { return []; }
}
function sortLeaderboard(rows) {
  return [...rows].sort((a, b) =>
    (b.score - a.score) ||
    (a.timeSeconds - b.timeSeconds) ||
    (a.mistakes - b.mistakes) ||
    (b.bestStreak - a.bestStreak) ||
    (a.submittedAt || "").localeCompare(b.submittedAt || "")
  );
}
function renderPodium(rows) {
  if (!els.podium) return;
  const top = rows.slice(0, 3);
  if (!top.length) {
    els.podium.innerHTML = `<div class="podium-empty">Top 3 sẽ xuất hiện sau khi import PDF kết quả.</div>`;
    return;
  }
  const order = top.length === 3 ? [top[1], top[0], top[2]] : top;
  els.podium.innerHTML = order.map(row => {
    const actualRank = top.indexOf(row) + 1;
    const rankClass = actualRank === 1 ? "first" : actualRank === 2 ? "second" : "third";
    return `<article class="podium-card ${rankClass}"><div class="podium-rank">#${actualRank}</div><h3>${escapeHtml(row.teamName)}</h3><strong>${row.score} điểm</strong><p>${formatTime(row.timeSeconds)} · ${row.correct ?? "--"} câu đúng</p></article>`;
  }).join("");
}
function renderLeaderboard() {
  const rows = sortLeaderboard(getLeaderboard());
  renderPodium(rows);
  if (!rows.length) {
    els.leaderBody.innerHTML = `<tr><td colspan="11">Chưa import phiếu kết quả PDF nào.</td></tr>`;
    return;
  }
  els.leaderBody.innerHTML = rows.map((row, index) => `
    <tr>
      <td><strong>#${index + 1}</strong></td>
      <td>${escapeHtml(row.teamName)}</td>
      <td><strong>${row.score}</strong></td>
      <td>${formatTime(row.timeSeconds)}</td>
      <td>${row.correct ?? "--"}</td>
      <td>${row.mistakes}</td>
      <td>${row.bestStreak}</td>
      <td>${row.hints ?? 0}</td>
      <td>${row.timeouts ?? 0}</td>
      <td>${row.awayCount}</td>
      <td>${escapeHtml(row.rank || "--")}</td>
    </tr>
  `).join("");
}
function exportLeaderboardCsv() {
  const rows = sortLeaderboard(getLeaderboard());
  if (!rows.length) return showToast("BXH chưa có dữ liệu để xuất.");
  const headers = ["Hang", "Nhom", "Diem", "Thoi gian giay", "Dung", "Sai", "Combo", "Goi y", "Het gio", "Roi tab", "Rank", "Nop luc"];
  const lines = [headers, ...rows.map((r, i) => [i + 1, r.teamName, r.score, r.timeSeconds, r.correct, r.mistakes, r.bestStreak, r.hints, r.timeouts, r.awayCount, r.rank, r.submittedAt])]
    .map(row => row.map(value => `"${String(value ?? "").replaceAll('"', '""')}"`).join(","));
  const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "bang-xep-hang-pdf-mln131.csv";
  a.click();
  URL.revokeObjectURL(url);
}
function parseResultText(text, fileName = "") {
  const start = text.indexOf("VDH_RESULT_START");
  const end = text.indexOf("VDH_RESULT_END");
  if (start === -1 || end === -1 || end <= start) throw new Error("PDF không phải phiếu kết quả hợp lệ.");
  const block = text.slice(start, end).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const data = {};
  block.forEach(line => {
    const idx = line.indexOf("=");
    if (idx > -1) data[line.slice(0, idx)] = line.slice(idx + 1);
  });
  const row = {
    id: data.RESULT_CODE || `${fileName}-${Date.now()}`,
    teamName: data.TEAM || fileName || "Ẩn danh",
    score: Number(data.SCORE || 0),
    timeSeconds: Number(data.TIME_SECONDS || 0),
    correct: Number(data.CORRECT || 0),
    mistakes: Number(data.MISTAKES || 0),
    bestStreak: Number(data.BEST_STREAK || 0),
    hints: Number(data.HINTS || 0),
    timeouts: Number(data.TIMEOUTS || 0),
    awayCount: Number(data.AWAY_COUNT || 0),
    rank: data.RANK || "--",
    resultCode: data.RESULT_CODE || "--",
    submittedAt: data.SUBMITTED_AT || new Date().toISOString(),
    fileName
  };
  if (!row.score || !row.teamName) throw new Error("Thiếu điểm hoặc tên nhóm trong PDF.");
  return row;
}
async function extractTextFromPdf(file) {
  if (!window.pdfjsLib) throw new Error("Không tải được thư viện đọc PDF. Hãy kiểm tra Internet rồi tải lại trang.");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const buffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
  const texts = [];
  for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
    const page = await pdf.getPage(pageNo);
    const content = await page.getTextContent();
    texts.push(content.items.map(item => item.str).join("\n"));
  }
  return texts.join("\n");
}
async function importPdfFiles(files) {
  const pdfFiles = Array.from(files || []).filter(file => /\.pdf$/i.test(file.name) || file.type === "application/pdf");
  if (!pdfFiles.length) return showToast("Hãy chọn file PDF kết quả.");
  updatePdfImportStatus(`Đang đọc ${pdfFiles.length} file PDF...`);
  const existing = getLeaderboard();
  const byId = new Map(existing.map(row => [row.id, row]));
  let imported = 0;
  let failed = 0;
  for (const file of pdfFiles) {
    try {
      const text = await extractTextFromPdf(file);
      const row = parseResultText(text, file.name);
      byId.set(row.id, row);
      imported += 1;
    } catch (error) {
      failed += 1;
      console.warn("Không import được PDF", file.name, error);
    }
  }
  const rows = sortLeaderboard(Array.from(byId.values())).slice(0, 100);
  localStorage.setItem(leaderboardKey, JSON.stringify(rows));
  renderLeaderboard();
  updatePdfImportStatus(`Đã import ${imported} file PDF${failed ? `, lỗi ${failed} file` : ""}.`);
  showToast(`Đã cập nhật bảng xếp hạng từ ${imported} PDF.`);
}
function setupPdfUpload() {
  if (!els.pdfDropZone || !els.pdfUploadInput) return;
  els.pdfDropZone.addEventListener("click", () => els.pdfUploadInput.click());
  els.pdfUploadInput.addEventListener("change", () => importPdfFiles(els.pdfUploadInput.files));
  ["dragenter", "dragover"].forEach(eventName => {
    els.pdfDropZone.addEventListener(eventName, event => {
      event.preventDefault();
      els.pdfDropZone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach(eventName => {
    els.pdfDropZone.addEventListener(eventName, event => {
      event.preventDefault();
      els.pdfDropZone.classList.remove("dragover");
    });
  });
  els.pdfDropZone.addEventListener("drop", event => importPdfFiles(event.dataTransfer.files));
}
els.clearLeaderboardBtn?.addEventListener("click", () => {
  if (!confirm("Xóa toàn bộ bảng xếp hạng đã import trên trình duyệt này?")) return;
  localStorage.removeItem(leaderboardKey);
  renderLeaderboard();
  updatePdfImportStatus("Đã xóa danh sách PDF đã import.");
});
els.exportCsvBtn?.addEventListener("click", exportLeaderboardCsv);
setupPdfUpload();
renderLeaderboard();


// Admin control events
updateAdminVisibility();
els.adminLoginBtn?.addEventListener("click", unlockAdmin);
els.adminPassword?.addEventListener("keydown", (event) => {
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
  if (!confirm("Reset phòng chờ và yêu cầu các nhóm tham gia lại?")) return;
  adminSocket.emit("admin-reset");
  showToast("Đã reset phòng chờ.");
});
