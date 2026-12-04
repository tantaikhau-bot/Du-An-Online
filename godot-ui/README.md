# Elemental Arena — Godot UI

Project Godot 4 cho giao diện sảnh và chọn nhân vật. Nó nằm riêng với bản web hiện tại trong `elemental-arena/`.

## Mở project

1. Cài Godot 4.x.
2. Mở thư mục `godot-ui/` bằng **Import** trong Godot Project Manager.
3. Chạy `Main.tscn` bằng phím F6 hoặc nhấn Play Project.

Giao diện có dữ liệu riêng cho 10 chiến binh. Ignis dùng ảnh Idle Lua hiện có; chín nhân vật còn lại đã có card/palette riêng và có thể thay biểu tượng bằng sprite khi asset được thêm vào.

## Bản Godot hiện có

- Luồng chơi: sảnh chọn nhân vật/map/chế độ → trận đấu → kết quả hiệp → hiệp tiếp theo hoặc đổi nhân vật.
- Có 10 nhân vật chọn được và 8 theme sân đấu. Ignis dùng sprite gốc đã cung cấp; 9 nhân vật còn lại hiện dùng fighter tạm theo màu/nguyên tố để hệ thống có thể kiểm thử mà không thay đổi asset gốc.
- Đấu với AI, local 2 người và luyện tập. AI hiện là mức cơ bản, chủ động áp sát và dùng combo/kỹ năng.
- Combat có máu, energy, best-of-3, combo J 3 đòn, J+S, J+W, double jump, dash/né, đỡ, đánh trên không, skill và ultimate. Hiệu ứng hit là node tạm được tạo/hủy tự động.

## Điều khiển

P1: `A/D` di chuyển, `W` nhảy đôi, `S` modifier, `J` combo (`J+S` phá thủ, `J+W` bắt), `K` né, `L` đánh trên không, `O` đỡ, `U` kỹ năng, `I` ultimate.

P2 local: mũi tên di chuyển/nhảy/cúi, numpad `1` combo, `2` né, `3` đánh trên không, `5` đỡ, `4` kỹ năng, `6` ultimate.

Trong training, giữ `R` để reset máu, energy và vị trí. Mở project bằng Godot 4.3+ rồi chạy scene `Main.tscn`.

## Việc còn lại

Các bệ hiện được dựng để làm bố cục sân, nhưng va chạm một chiều, bản đồ vẽ riêng, Resource cấu hình chiêu đầy đủ, gamepad/remap, âm thanh, camera zoom và export Windows chưa hoàn thiện. Các mục này cần làm tiếp cùng bộ sprite/hiệu ứng cho 9 nhân vật còn lại.
