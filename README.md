# Hộ chiếu Đại Đoàn Kết · Live Ranking Edition

## Luồng dùng trên lớp
1. Admin mở `ranking.html`, nhập mật khẩu mặc định: `MLN131`.
2. Các nhóm mở `game.html`, nhập tên nhóm và bấm **Tham gia phòng chờ**.
3. Admin theo dõi danh sách nhóm đã tham gia.
4. Khi đủ nhóm, admin bấm **Bắt đầu toàn bộ nhóm**.
5. Game của các nhóm đang chờ sẽ tự khởi động.
6. Nhóm hoàn thành 25 câu và nối thông đường ống.
7. Kết quả được gửi tự động qua Socket.IO và xuất hiện ngay trên bảng xếp hạng admin.

Không cần tải hoặc upload file PDF kết quả.

## Chạy để đồng bộ nhiều máy

```bash
npm install
npm start
```

Mở trên máy admin:

```txt
http://localhost:3000/ranking.html
```

Các nhóm mở link trong cùng Wi-Fi/LAN:

```txt
http://IP-MAY-ADMIN:3000/game.html
```

## Chạy nhanh trên Windows
Double-click:

```txt
CHAY_SERVER_LAN.cmd
```

File này sẽ kiểm tra Node.js, cài thư viện nếu cần, chạy server và mở trang admin.

## Bảng xếp hạng trực tiếp
- Kết quả được gửi tự động khi nhóm hoàn thành màn ống nước.
- Ranking tự sắp theo: điểm cao hơn, thời gian thấp hơn, ít lỗi hơn, combo cao hơn. Số lượt xoay ống chỉ để tham khảo và không ảnh hưởng thứ hạng.
- Top 3 được hiển thị dạng podium.
- Admin có thể xuất CSV hoặc xóa bảng xếp hạng.
- Khi admin **Reset phòng chờ**, toàn bộ phòng chơi và bảng xếp hạng của trận hiện tại được xóa.

## Reconnect
- Tiến trình được lưu theo tên nhóm trên server.
- Nếu rớt mạng, nhóm nhập lại đúng tên cũ để tiếp tục.
- Một tên nhóm đang online không thể được thiết bị khác sử dụng.

## Dữ liệu
Server lưu bản sao bảng xếp hạng vào `data/leaderboard.json` để tránh mất dữ liệu khi chỉ tải lại trang hoặc khởi động lại server trên máy local.

Khi deploy bằng gói Render không có persistent disk, file hệ thống có thể bị mất khi dịch vụ được tạo lại hoặc redeploy. Trong một buổi thi đang chạy trên cùng instance, bảng xếp hạng vẫn hoạt động bình thường.

## Mật khẩu admin
Mật khẩu mặc định là `MLN131`. Có thể đổi bằng biến môi trường `ADMIN_PASSWORD`.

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

## Lưu ý
- Không mở trực tiếp file HTML; phải chạy bằng `npm start` để Socket.IO hoạt động.
- Không tắt cửa sổ server khi các nhóm đang thi.
- Nếu thiết bị khác không mở được link IP, kiểm tra cùng Wi-Fi/LAN và Windows Firewall.


## Chế độ kiểm thử đường ống

Đăng ký tên nhóm chính xác `MLN131 ADMIN`. Sau khi admin bắt đầu trận và người kiểm thử vào toàn màn hình, hệ thống bỏ qua 25 câu hỏi, mở đủ 25 mảnh ống và chuyển thẳng tới màn cứu cá. Phiên này không được ghi vào bảng xếp hạng.

Màn đường ống chỉ có một tuyến thắng duy nhất và bắt buộc đi qua ba van theo thứ tự: Tôn trọng khác biệt, Tuân thủ pháp luật, Đại đoàn kết.
