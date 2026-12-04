FIRE RUN ANIMATION
24 PNG khung chạy, nền trong suốt, 256 x 208 px.
7 Run_Start, 8 Run_Loop, 9 Run_Stop. Ảnh nguồn không có khung mang nhãn 06; không tự tạo khung giả.
Pivot chung (157,184) gần hông theo trục ngang và mặt đất theo trục dọc. Tỷ lệ ước lượng từ sprite gốc 140 x 175 px; không ép mọi tư thế có cùng chiều cao.
Run_Start -> Run_Loop (lặp) -> Run_Stop -> Idle_Reference. Khi chạy trái lật ngang sprite, pivot x đổi thành 99 nếu dùng tọa độ biên canvas.
Thời gian gợi ý: 65 / 72 / 75 ms mỗi frame.
Effect_Run: hiệu ứng bổ sung tách từ dải dưới ảnh, alpha tái tạo từ nền đỏ. Các sprite chạy vẫn có vòng phép, bụi và vệt lửa có sẵn trong nguồn.
Idle_Reference là hình đứng gốc đặt trên canvas chung.
