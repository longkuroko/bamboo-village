-- Chạy MỘT LẦN khi volume dữ liệu còn trống (cơ chế docker-entrypoint-initdb.d của image postgres).
-- Game v1.0 chưa dùng database; chỉ tạo sẵn schema rỗng cho tài khoản/đồng bộ tiến trình ở bản sau.
-- Chưa có thiết kế bảng nghiệp vụ nên KHÔNG tạo bảng nào ở đây.
CREATE SCHEMA IF NOT EXISTS app;
