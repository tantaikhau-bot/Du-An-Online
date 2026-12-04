extends Control

const CharacterCatalogData = preload("res://scripts/character_catalog.gd")

var characters: Array[Dictionary] = CharacterCatalogData.all()
var selected_index := 0
var selected_name: Label
var selected_element: Label
var selected_role: Label
var selected_description: Label
var portrait: TextureRect
var crest: Label
var card_buttons: Array[Button] = []

func _ready() -> void:
	build_interface()
	select_character(0)

func panel_style(color: Color, radius := 18, border_color := Color.TRANSPARENT, border_width := 0) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.corner_radius_top_left = radius
	style.corner_radius_top_right = radius
	style.corner_radius_bottom_left = radius
	style.corner_radius_bottom_right = radius
	style.border_width_left = border_width
	style.border_width_right = border_width
	style.border_width_top = border_width
	style.border_width_bottom = border_width
	style.border_color = border_color
	style.content_margin_left = 18
	style.content_margin_right = 18
	style.content_margin_top = 12
	style.content_margin_bottom = 12
	return style

func text_label(value: String, size: int, color: Color = Color.WHITE) -> Label:
	var label := Label.new()
	label.text = value
	label.add_theme_font_size_override("font_size", size)
	label.add_theme_color_override("font_color", color)
	return label

func build_interface() -> void:
	var background := ColorRect.new()
	background.color = Color("#071020")
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(background)

	var glow := ColorRect.new()
	glow.color = Color("#182b57")
	glow.position = Vector2(0, 0)
	glow.size = Vector2(1280, 150)
	background.add_child(glow)

	var root := MarginContainer.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.add_theme_constant_override("margin_left", 48)
	root.add_theme_constant_override("margin_right", 48)
	root.add_theme_constant_override("margin_top", 30)
	root.add_theme_constant_override("margin_bottom", 30)
	add_child(root)

	var layout := VBoxContainer.new()
	layout.add_theme_constant_override("separation", 18)
	root.add_child(layout)

	var header := HBoxContainer.new()
	layout.add_child(header)
	var title_block := VBoxContainer.new()
	header.add_child(title_block)
	var eyebrow := text_label("ELEMENTAL FIGHTER  •  GODOT EDITION", 14, Color("#8bd3ff"))
	title_block.add_child(eyebrow)
	var title := text_label("ELEMENTAL ARENA", 38, Color("#f7fbff"))
	title.add_theme_color_override("font_shadow_color", Color("#0b152b"))
	title.add_theme_constant_override("shadow_offset_x", 3)
	title.add_theme_constant_override("shadow_offset_y", 4)
	title_block.add_child(title)
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(spacer)
	var version := text_label("ALPHA • 10 CHIẾN BINH", 14, Color("#b7c9e8"))
	version.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	header.add_child(version)

	var main_area := HBoxContainer.new()
	main_area.size_flags_vertical = Control.SIZE_EXPAND_FILL
	main_area.add_theme_constant_override("separation", 24)
	layout.add_child(main_area)

	var preview_panel := PanelContainer.new()
	preview_panel.custom_minimum_size = Vector2(470, 0)
	preview_panel.add_theme_stylebox_override("panel", panel_style(Color("#101d36"), 24, Color("#2a4875"), 1))
	main_area.add_child(preview_panel)
	var preview_content := VBoxContainer.new()
	preview_content.add_theme_constant_override("separation", 10)
	preview_panel.add_child(preview_content)
	selected_element = text_label("", 15, Color("#8bd3ff"))
	preview_content.add_child(selected_element)
	selected_name = text_label("", 42)
	preview_content.add_child(selected_name)
	selected_role = text_label("", 17, Color("#d7e5ff"))
	preview_content.add_child(selected_role)
	var art_holder := CenterContainer.new()
	art_holder.custom_minimum_size = Vector2(0, 250)
	art_holder.size_flags_vertical = Control.SIZE_EXPAND_FILL
	preview_content.add_child(art_holder)
	crest = text_label("✦", 170, Color("#ff6b3d"))
	crest.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	art_holder.add_child(crest)
	portrait = TextureRect.new()
	portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	portrait.custom_minimum_size = Vector2(230, 230)
	portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	portrait.visible = false
	art_holder.add_child(portrait)
	selected_description = text_label("", 17, Color("#b9c8df"))
	selected_description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	preview_content.add_child(selected_description)
	var mode_row := HBoxContainer.new()
	mode_row.add_child(text_label("MODE", 14, Color("#8bd3ff")))
	var mode_picker := OptionButton.new()
	mode_picker.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	mode_picker.add_item("VS AI")
	mode_picker.add_item("LOCAL 2 PLAYER")
	mode_picker.add_item("TRAINING")
	mode_picker.selected = ["ai", "local", "training"].find(GameState.game_mode)
	mode_picker.item_selected.connect(func(index: int) -> void: GameState.game_mode = ["ai", "local", "training"][index])
	mode_row.add_child(mode_picker)
	preview_content.add_child(mode_row)
	var map_row := HBoxContainer.new()
	map_row.add_child(text_label("ARENA", 14, Color("#8bd3ff")))
	var map_picker := OptionButton.new()
	map_picker.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for map_data in GameState.maps():
		map_picker.add_item(map_data.name)
	map_picker.selected = GameState.selected_map
	map_picker.item_selected.connect(func(index: int) -> void: GameState.select_map(index))
	map_row.add_child(map_picker)
	preview_content.add_child(map_row)
	var play_button := Button.new()
	play_button.text = "START MATCH"
	play_button.custom_minimum_size = Vector2(0, 52)
	play_button.add_theme_font_size_override("font_size", 18)
	play_button.add_theme_stylebox_override("normal", panel_style(Color("#e87b36"), 14))
	play_button.add_theme_stylebox_override("hover", panel_style(Color("#ff9857"), 14))
	play_button.pressed.connect(start_battle)
	preview_content.add_child(play_button)

	var roster_panel := PanelContainer.new()
	roster_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	roster_panel.add_theme_stylebox_override("panel", panel_style(Color("#0c172b"), 24, Color("#263b61"), 1))
	main_area.add_child(roster_panel)
	var roster_content := VBoxContainer.new()
	roster_content.add_theme_constant_override("separation", 14)
	roster_panel.add_child(roster_content)
	roster_content.add_child(text_label("CHỌN CHIẾN BINH NGUYÊN TỐ", 22, Color("#eef5ff")))
	roster_content.add_child(text_label("Mỗi thẻ đã có palette và thông tin riêng, sẵn sàng thay bằng sprite Godot của từng nhân vật.", 14, Color("#94aacb")))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	roster_content.add_child(scroll)
	var grid := GridContainer.new()
	grid.columns = 2
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	scroll.add_child(grid)
	for index in characters.size():
		var card := make_card(index)
		grid.add_child(card)
		card_buttons.append(card)

func make_card(index: int) -> Button:
	var data := characters[index]
	var card := Button.new()
	card.custom_minimum_size = Vector2(0, 88)
	card.alignment = HORIZONTAL_ALIGNMENT_LEFT
	card.tooltip_text = data.description
	var normal := panel_style(Color("#13233f"), 16, data.color.darkened(0.25), 1)
	var hover := panel_style(data.color.darkened(0.55), 16, data.accent, 2)
	card.add_theme_stylebox_override("normal", normal)
	card.add_theme_stylebox_override("hover", hover)
	card.add_theme_stylebox_override("pressed", hover)
	card.text = "  %s\n  %s" % [data.name, data.element]
	card.add_theme_font_size_override("font_size", 17)
	card.add_theme_color_override("font_color", Color("#f8fbff"))
	card.pressed.connect(func() -> void: select_character(index))
	return card

func select_character(index: int) -> void:
	selected_index = index
	var data := characters[index]
	selected_name.text = data.name
	selected_name.add_theme_color_override("font_color", data.color)
	selected_element.text = data.element
	selected_element.add_theme_color_override("font_color", data.accent)
	selected_role.text = data.role
	selected_description.text = data.description
	crest.text = "✦"
	crest.add_theme_color_override("font_color", data.color)
	if data.has("portrait") and ResourceLoader.exists(data.portrait):
		portrait.texture = load(data.portrait)
		portrait.visible = true
		crest.visible = false
	else:
		portrait.visible = false
		crest.visible = true
	for card_index in card_buttons.size():
		var card := card_buttons[card_index]
		var card_data := characters[card_index]
		var border: Color = card_data.accent if card_index == index else card_data.color.darkened(0.25)
		card.add_theme_stylebox_override("normal", panel_style(Color("#1b3157") if card_index == index else Color("#13233f"), 16, border, 2 if card_index == index else 1))

func start_battle() -> void:
	GameState.select_character(characters[selected_index])
	get_tree().change_scene_to_file("res://scenes/Battle.tscn")
