# HomeVision Local – Trợ lý Kiến trúc & Xây nhà Thông minh

Ứng dụng Web App chạy local trên máy tính giúp chủ nhà khám phá mẫu kiến trúc hiện đại Việt Nam, dự toán chi phí & vật liệu, phác thảo mặt bằng công năng 2D (SVG) và tạo Prompt phối cảnh 3D.

## Cài đặt & chạy local

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`.

## Đưa icon khởi động ra Desktop

- **Windows:** Chuột phải vào `start-homevision.bat` → **Send to** → **Desktop (create shortcut)**.
- **macOS:** Kéo `start-homevision.command` ra Desktop (hoặc chạy `chmod +x start-homevision.command` một lần nếu cần cấp quyền).
- **Linux:** Copy `HomeVision-Local.desktop` vào `~/Desktop` và chỉnh đường dẫn `Exec=` / `Icon=` cho đúng vị trí thư mục trên máy.

## Tính năng chính

1. **Khám phá & Xu hướng:** Bộ lọc theo diện tích đất, ngân sách, số tầng, phòng ngủ, hướng đất, phong cách & chỗ đậu ô tô; 9 mẫu nhà hiện đại có sẵn kèm ảnh phối cảnh 3D và modal xem chi tiết.
2. **Dự toán & Vật liệu:** Tính diện tích quy đổi, tùy chỉnh đơn giá vùng miền, biểu đồ phân bổ ngân sách (Recharts) và bảng so sánh vật liệu 3 mức (*Tiết kiệm / Tiêu chuẩn / Cao cấp*).
3. **Studio 2D/3D:** Vẽ mặt bằng công năng 2D dạng SVG tương tác (Tầng 1/2/3), xuất SVG/PNG và tạo Prompt 3D (Tiếng Việt & Tiếng Anh).
4. **Bộ sưu tập & So sánh:** Lưu trữ trong `localStorage`, thêm ghi chú cá nhân và so sánh song song tối đa 3 mẫu nhà.
5. **Tùy chọn Gemini API Key:** Nhấn **Cài đặt API** trên Header để nhập khóa cá nhân (chỉ lưu cục bộ trong `localStorage`).
