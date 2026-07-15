# Hộ chiếu Đại Đoàn Kết · Admin Start Edition

## Luồng dùng trên lớp
1. Admin mở `ranking.html`, nhập mật khẩu mặc định: `MLN131`.
2. Các nhóm mở `game.html`, nhập tên nhóm và bấm **Tham gia phòng chờ**.
3. Admin thấy danh sách nhóm đã tham gia.
4. Khi đủ nhóm, admin bấm **Bắt đầu toàn bộ nhóm**.
5. Game của các nhóm đang chờ sẽ tự khởi động.
6. Nhóm hoàn thành thì tải PDF kết quả.
7. Admin upload các PDF ở trang `ranking.html` để xếp hạng.

## Chạy để đồng bộ nhiều máy
Tính năng admin start nhiều máy cần server realtime, không phải database.

```bash
npm install
npm start
```

Mở trên máy admin:

```txt
http://localhost:3000/ranking.html
```

Các nhóm mở link do admin gửi, ví dụ trong cùng Wi-Fi:

```txt
http://IP-MAY-ADMIN:3000/game.html
```

## Lưu ý
- Nếu chỉ mở file HTML trực tiếp, trình duyệt không thể đồng bộ giữa nhiều máy.
- Bảng xếp hạng vẫn dựa trên PDF upload, không cần lưu database.
- Mật khẩu admin mặc định nằm trong `ranking.js`, biến `adminPassword`.


## Chạy nhanh bằng double-click trên Windows

Mở thư mục project và double-click file:

```txt
CHAY_SERVER_LAN.cmd
```

File này sẽ tự:
- kiểm tra Node.js,
- chạy `npm install` lần đầu nếu thiếu thư viện,
- mở trang admin `ranking.html`,
- in ra link cho các nhóm truy cập trong cùng Wi-Fi/LAN.

Nếu Windows chặn PowerShell, dùng file `.cmd` là đủ. File `CHAY_SERVER_LAN.ps1` chỉ là bản PowerShell cho bạn nào muốn chạy trực tiếp bằng PowerShell.

## Link khi chạy server

Admin dùng:

```txt
http://localhost:3000/ranking.html
```

Các nhóm dùng link IP hiện trong cửa sổ server, dạng:

```txt
http://IP-MAY-ADMIN:3000/game.html
```

Ví dụ:

```txt
http://192.168.1.25:3000/game.html
```

## Lưu ý khi thi

- Không tắt cửa sổ server khi các nhóm đang chơi.
- Nếu các nhóm không vào được link IP, hãy kiểm tra cùng Wi-Fi/LAN hoặc Windows Firewall.
- Server chỉ dùng để đồng bộ phòng chờ và nút bắt đầu; kết quả cuối vẫn gom bằng PDF.


## Mật khẩu admin

Mật khẩu mặc định là `MLN131`. Khi chạy server có thể đổi bằng biến môi trường `ADMIN_PASSWORD`.

PowerShell:
```powershell
$env:ADMIN_PASSWORD="MatKhauMoi"
npm start
```

Command Prompt:
```cmd
set ADMIN_PASSWORD=MatKhauMoi
npm start
```
