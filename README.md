# 🏛️ Hộ Chiếu Đại Đoàn Kết - MLN131

## 📋 Giới Thiệu Dự Án

**"Sống Tốt Đời, Đẹp Đạo - Tôn Giáo Đồng Hành Cùng Dân Tộc"**

Ứng dụng web giáo dục tương tác dành cho học phần **MLN131 (Chương 6: Tôn Giáo và Xã Hội)**, được thiết kế giúp sinh viên hiểu sâu hơn về các giá trị, quyền lợi và trách nhiệm liên quan đến tôn giáo trong bối cảnh xã hội hiện đại.

### 🎯 Mục Tiêu

- Cung cấp nền tảng học tập interactive về Tôn Giáo, Bình Đẳng và Đại Đoàn Kết
- Tổ chức các cuộc thi nhóm theo hình thức Game Challenge Hardcore
- Khuyến khích sự tham gia và cạnh tranh lành mạnh
- Đánh giá kiến thức và kỹ năng suy luận

---

## 🚀 Các Tính Năng Chính

### 1. **Trang Giới Thiệu (Landing Page)**

- 🎥 Video chào buổi sáng với lời nhắn động viên
- 📊 Giới thiệu chi tiết nội dung học tập
- 🖼️ Modal video và hình ảnh tương tác
- 🌓 Hỗ trợ chế độ sáng/tối (Light/Dark Theme)

### 2. **Game Challenge - Hardcore Mode** ⚡

- **Phòng chờ theo nhóm**: Các nhóm đăng ký tên và chờ admin khởi động
- **60 giây/câu**: Thời gian giới hạn cho mỗi câu hỏi
- **Hệ thống điểm**:
  - ✅ Trả lời đúng = Cộng điểm × Combo
  - ❌ Trả lời sai = Mất combo
  - 🔥 Combo dài = Điểm thưởng cao
- **HUD realtime**: Thời gian, điểm, sai lầm, combo, tiến độ
- **Gợi ý hạn chế**: Sinh viên có thể sử dụng gợi ý

### 3. **Bảng Xếp Hạng (Ranking)**

- 🏆 Hiển thị xếp hạng các nhóm theo điểm
- ⚡ Cập nhật realtime qua WebSocket
- 📄 Upload và quản lý PDF kết quả

### 4. **Quản Trị Admin**

- 🎮 Kiểm soát khởi động thi đấu toàn bộ nhóm
- 📋 Mở phòng chờ mới
- 👁️ Giám sát trạng thái trò chơi realtime

---

## 📁 Cấu Trúc Thư Mục

```
vietnam-dong-hanh-admin-start-one-click-60s/
├── 📄 index.html                    # Landing page chính
├── 🎮 game.html                     # Trang trò chơi
├── 🏆 ranking.html                  # Trang bảng xếp hạng
├── 🎨 style.css                     # Stylesheet chính
├── ⚙️ script.js                     # Dữ liệu câu hỏi + logic chung
├── 🎯 game.js                       # Logic trò chơi
├── 📊 ranking.js                    # Logic bảng xếp hạng
├── 🖥️ server.js                     # Backend Express + Socket.io
├── 📦 package.json                  # Cấu hình dependencies
├── 💾 CHAY_SERVER_LAN.cmd          # Chạy server (Batch)
├── 💾 CHAY_SERVER_LAN.ps1          # Chạy server (PowerShell)
├── 📖 HUONG_DAN_CHAY_NHANH.txt     # Hướng dẫn nhanh
├── 📁 assets/                       # Thư mục tài nguyên
│   ├── 🎬 good_morning.mp4         # Video chào buổi sáng
│   ├── 🎬 cauhoi.mp4               # Video câu hỏi
│   └── 🖼️ cau2.png                 # Hình ảnh câu hỏi 2
└── 📄 README.md                     # File này
```

---

## 🛠️ Cài Đặt và Chạy

### ✅ Yêu Cầu Hệ Thống

- **Node.js** v14 hoặc cao hơn
- **npm** (thường đi kèm với Node.js)
- **Trình duyệt hiện đại** hỗ trợ WebSocket

### 📝 Bước 1: Cài Đặt Dependencies

```bash
npm install
```

Cài đặt:

- `express` ^4.19.2 - Web framework
- `socket.io` ^4.8.1 - Realtime communication

### 🚀 Bước 2: Khởi Động Server

#### ✨ Cách 1: NPM (Khuyến nghị)

```bash
npm start
```

#### ✨ Cách 2: Node.js trực tiếp

```bash
node server.js
```

#### ✨ Cách 3: Batch Script (Windows) - **Nhanh nhất**

```cmd
CHAY_SERVER_LAN.cmd
```

Double-click file này sẽ tự động:

- Kiểm tra Node.js
- Cài thư viện nếu thiếu
- Mở trang admin
- In ra link cho các nhóm

#### ✨ Cách 4: PowerShell (Windows)

```powershell
.\CHAY_SERVER_LAN.ps1
```

### 🌐 Bước 3: Truy Cập Ứng Dụng

**Admin (máy chạy server)**:

```
http://localhost:3000/ranking.html
Mật khẩu: MLN131
```

**Sinh viên (cùng mạng LAN)**:

```
http://IP-MAY-ADMIN:3000/game.html
```

Ví dụ: `http://192.168.1.100:3000/game.html`

---

## 🎓 Hướng Dẫn Sử Dụng

### 👨‍🏫 **Cho Giảng Viên/Admin**

1. **Khởi động server** → Double-click `CHAY_SERVER_LAN.cmd`
2. **Lấy link IP** → Được hiển thị trong cửa sổ server
3. **Mở trang admin** → `http://localhost:3000/ranking.html`
4. **Nhập mật khẩu** → `MLN131`
5. **Chờ các nhóm đăng ký** → Danh sách sẽ cập nhật realtime
6. **Bấm "Bắt đầu toàn bộ nhóm"** → Game sẽ khởi động ở tất cả máy
7. **Giám sát tiến độ** → Xem điểm số các nhóm realtime
8. **Upload PDF kết quả** → Để xếp hạng cuối cùng

### 👨‍🎓 **Cho Sinh Viên**

1. **Truy cập trang chủ** → Xem giới thiệu nội dung
2. **Bấm "Bắt Đầu Khám Phá Ngay"** → Xem video giới thiệu
3. **Chuyển sang trang game** → Nhập tên nhóm
4. **Bấm "Tham gia phòng chờ"** → Chờ admin bắt đầu
5. **Khi thấy "Vào thử thách"** → Bấm để bắt đầu
6. **Trả lời câu hỏi** → 60 giây/câu, chọn đáp án đúng
7. **Xem kết quả** → Nhập tên file PDF để lưu
8. **Xem bảng xếp hạng** → Trên trang ranking

---

## 📊 Nội Dung Học Tập

Dự án tập trung vào **6 trạm (Stations)** chính:

| #   | Trạm                      | Icon | Nội dung chính                   |
| --- | ------------------------- | ---- | -------------------------------- |
| 1   | **Tự Do Tín Ngưỡng**      | 🕊️   | Quyền tự do, không phân biệt     |
| 2   | **Bình Đẳng Tôn Giáo**    | 🤝   | Đại đoàn kết, tôn trọng đa dạng  |
| 3   | **Tôn Giáo & Pháp Luật**  | ⚖️   | Ranh giới quyền hạn, trách nhiệm |
| 4   | **Tôn Giáo & Nhà Nước**   | 🏛️   | Vai trò quản lý Nhà nước         |
| 5   | **Các Tôn Giáo Việt Nam** | 📚   | Kiến thức cơ bản                 |
| 6   | **Xu Hướng Toàn Cầu**     | 🌍   | Bối cảnh quốc tế                 |

Mỗi trạm có **5 câu hỏi** với độ khó tăng dần:

- ✏️ Chọn đúng/sai
- ✅ Chọn nhiều đáp án đúng
- 📖 Lý thuyết chương
- 🎯 Bẫy khái niệm
- 🌟 Tình huống công dân

---

## 🎨 Giao Diện & Thiết Kế

### 🎯 Color Palette

- **Emerald** `#059669` - Màu chính
- **Gold** `#d97706` - Màu nhấn
- **Dark Blue** `#1e3a8a` - Màu phụ
- **Slate** `#0f172a` - Nền tối

### 🔤 Typography

- **Heading**: Outfit font
- **Body**: Inter font

### ✨ Features

- Smooth animations & transitions
- Fade effects & slide-up modals
- Responsive mobile-first design
- Light/Dark theme support

---

## 🔧 Công Nghệ Stack

```
┌─────────────────────────────────────┐
│ Frontend                            │
├─────────────────────────────────────┤
│ • HTML5, CSS3, JavaScript           │
│ • Responsive Design                 │
│ • Local/Dark Theme                  │
│ • Video & Image Modals              │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Backend                             │
├─────────────────────────────────────┤
│ • Node.js Runtime                   │
│ • Express.js Framework              │
│ • Socket.io (WebSocket)             │
│ • Realtime Communication            │
└─────────────────────────────────────┘
```

---

## 🎮 Hệ Thống Điểm Chi Tiết

| Hành động     | Điểm         | Ghi chú              |
| ------------- | ------------ | -------------------- |
| Trả lời đúng  | 1000 × Combo | Combo tăng lên 1     |
| Trả lời sai   | 0            | Combo reset về 0     |
| Combo x2      | +500 bonus   | Thưởng khi combo ≥ 2 |
| Combo x5      | +2000 bonus  | Thưởng khi combo ≥ 5 |
| Trả lời nhanh | +200         | Dưới 30 giây         |
| Dùng gợi ý    | -500         | Phạt mỗi lần dùng    |

**Công thức**: `Points = (1000 × Combo) + Bonus + Speed`

---

## 🔗 Luồng Đồng Bộ Nhiều Máy

```
┌──────────────────┐
│  Máy Admin       │
│  (Server)        │
│  Port: 3000      │
└────────┬─────────┘
         │
         ├─── WebSocket ──→ Máy Nhóm 1
         │
         ├─── WebSocket ──→ Máy Nhóm 2
         │
         └─── WebSocket ──→ Máy Nhóm 3

Admin bấm "Bắt đầu"
  ↓
Server gửi signal
  ↓
Tất cả game khởi động cùng lúc
  ↓
Realtime đồng bộ điểm & timer
```

---

## 🚨 Khắc Phục Sự Cố

### ❌ Lỗi: "Cannot find module 'express'"

```bash
npm install
```

### ❌ Lỗi: "Port 3000 already in use"

**Windows**:

```cmd
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Mac/Linux**:

```bash
lsof -i :3000
kill -9 <PID>
```

### ❌ Lỗi: Các nhóm không vào được link IP

- ✅ Kiểm tra cùng Wi-Fi/LAN
- ✅ Kiểm tra Windows Firewall (mở port 3000)
- ✅ Dùng `ipconfig` (Windows) hoặc `ifconfig` (Mac/Linux) để lấy IP đúng
- ✅ Thử `http://127.0.0.1:3000` trên máy local

### ❌ Lỗi: Game không cập nhật realtime

- ✅ Kiểm tra WebSocket trong browser DevTools (F12)
- ✅ Xóa cache: `Ctrl+Shift+Delete`
- ✅ Tải lại trang: `Ctrl+F5`
- ✅ Kiểm tra console cho lỗi JavaScript

### ❌ Lỗi: Video/hình ảnh không hiển thị

- ✅ Kiểm tra file tồn tại trong thư mục `assets/`
- ✅ Đảm bảo tên file đúng: `good_morning.mp4`, `cauhoi.mp4`, `cau2.png`
- ✅ Kiểm tra đường dẫn trong HTML/JS

---

## 📝 Tùy Chỉnh & Phát Triển

### ➕ Thêm Câu Hỏi Mới

**Sửa trong `script.js`**:

```javascript
const stations = [
  {
    icon: "📌",
    title: "Tiêu đề trạm",
    challenges: [
      {
        type: "Chọn một đáp án đúng",
        mode: "single",
        question: "Câu hỏi?",
        answers: ["Đáp án A", "Đáp án B", "Đáp án C"],
        correct: 0, // Index (0 = A)
        hint: "Gợi ý",
        explain: "Giải thích chi tiết",
      },
    ],
  },
];
```

### ⏱️ Thay Đổi Thời Gian

**`game.js`**:

```javascript
const QUESTION_TIMEOUT = 60000; // 60 giây (milliseconds)
```

### 🎨 Thay Đổi Theme

**`index.html`** - Phần `:root` CSS:

```css
:root {
  --accent-emerald: #059669;
  --accent-gold: #d97706;
  --text-primary: #0f172a;
  /* ... */
}
```

### 🔐 Thay Đổi Mật Khẩu Admin

**`ranking.js`**:

```javascript
const adminPassword = "MLN131"; // Thay đổi ở đây
```

---

## 📱 Responsive Design

- ✅ **Desktop**: Tối ưu 1920px+
- ✅ **Tablet**: 768px - 1024px
- ✅ **Mobile**: 320px - 767px

Tất cả giao diện đều responsive và thích ứng với kích thước màn hình.

---

## ⚡ Performance Tips

- 🚀 CSS được tối ưu hóa với CSS variables
- 🚀 JavaScript được tree-shake để giảm size
- 🚀 Video được lazy-load
- 🚀 WebSocket giảm latency realtime
- 🚀 Smooth animations sử dụng GPU

---

## 📋 Danh Sách Kiểm Tra Trước Khi Thi

- [ ] Server đang chạy
- [ ] Admin vào được `http://localhost:3000/ranking.html`
- [ ] Các nhóm vào được `http://IP:3000/game.html`
- [ ] Tất cả máy cùng mạng LAN
- [ ] Video/hình ảnh trong assets hiển thị đúng
- [ ] Firewall cho phép port 3000
- [ ] Mật khẩu admin nhớ: `MLN131`
- [ ] Backup dữ liệu PDF trước khi chạy

---

## 📄 Thông Tin Phiên Bản

| Thành phần            | Chi tiết            |
| --------------------- | ------------------- |
| **Phiên bản**         | 1.0.0               |
| **Trạng thái**        | ✅ Production Ready |
| **Cập nhật lần cuối** | 2026-07-12          |
| **Node.js**           | v14+                |
| **Express**           | ^4.19.2             |
| **Socket.io**         | ^4.8.1              |

---

## 💡 Ghi Chú Quan Trọng

⚠️ **Khi thi đấu**:

- Không tắt cửa sổ server giữa lúc các nhóm đang chơi
- Đảm bảo mạng LAN ổn định
- Giám sát hệ thống để phát hiện lỗi sớm
- Lưu PDF kết quả ngay sau khi mỗi nhóm hoàn thành

💾 **Lưu trữ dữ liệu**:

- Kết quả được lưu dưới dạng PDF trên máy của sinh viên
- Admin upload PDF vào trang ranking để xếp hạng
- Không có database persistance (tính năng lý tưởng cho học tập)

---

## 📧 Hỗ Trợ & Liên Hệ

Nếu gặp vấn đề:

1. ✅ Kiểm tra file `HUONG_DAN_CHAY_NHANH.txt`
2. ✅ Xem console browser (F12) cho chi tiết lỗi
3. ✅ Thử khởi động lại server
4. ✅ Liên hệ với giảng viên hướng dẫn

---

**Dự án được phát triển với ❤️ cho bộ môn MLN131**

_"Sống tốt đời, đẹp đạo - Tôn giáo đồng hành cùng dân tộc"_ 🇻🇳
