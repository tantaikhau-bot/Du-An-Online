# Elemental Arena — Godot UI

Project Godot 4 cho giao diện sảnh và chọn nhân vật. Nó nằm riêng với bản web hiện tại trong `elemental-arena/`.

## Mở project

1. Cài Godot 4.x.
2. Mở thư mục `godot-ui/` bằng **Import** trong Godot Project Manager.
3. Chạy `Main.tscn` bằng phím F6 hoặc nhấn Play Project.

Giao diện có dữ liệu riêng cho 10 chiến binh. Ignis dùng ảnh Idle Lua hiện có; chín nhân vật còn lại đã có card/palette riêng và có thể thay biểu tượng bằng sprite khi asset được thêm vào.

## Bản chuyển đổi đang có

- Sảnh Godot → chọn nhân vật → vào `Battle.tscn`.
- Ignis có sprite Lua cho Idle, đi, chạy, nhảy, tiếp đất và Dash.
- Điều khiển ở màn đấu: mũi tên trái/phải để di chuyển, `W` để nhảy, `L` để Dash.

Đây là nền tảng chuyển đổi đầu tiên. Những kỹ năng, hitbox, AI, âm thanh và sprite riêng của chín nhân vật còn lại sẽ được chuyển tiếp trên kiến trúc này.
