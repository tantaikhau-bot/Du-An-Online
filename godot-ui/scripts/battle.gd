extends Node2D

const FighterScript = preload("res://scripts/fighter.gd")

var player: ArenaFighter
var opponent: ArenaFighter

func _ready() -> void:
	build_arena()
	spawn_fighters()
	build_hud()

func build_arena() -> void:
	var backdrop := ColorRect.new()
	backdrop.color = Color("#08142a")
	backdrop.position = Vector2.ZERO
	backdrop.size = Vector2(1280, 720)
	add_child(backdrop)
	var horizon := ColorRect.new()
	horizon.color = Color("#17345b")
	horizon.position = Vector2(0, 360)
	horizon.size = Vector2(1280, 200)
	add_child(horizon)
	var ground := ColorRect.new()
	ground.color = Color("#101c32")
	ground.position = Vector2(0, 560)
	ground.size = Vector2(1280, 160)
	add_child(ground)
	for step in 9:
		var platform := ColorRect.new()
		platform.color = Color("#2c507f")
		platform.position = Vector2(96 + step * 135, 555)
		platform.size = Vector2(116, 6)
		add_child(platform)

func spawn_fighters() -> void:
	player = FighterScript.new()
	player.controlled = true
	player.position = Vector2(350, ArenaFighter.FLOOR_Y)
	add_child(player)
	opponent = FighterScript.new()
	opponent.tint = Color("#79b8ff")
	opponent.position = Vector2(930, ArenaFighter.FLOOR_Y)
	opponent.facing = -1.0
	add_child(opponent)

func build_hud() -> void:
	var ui := CanvasLayer.new()
	add_child(ui)
	var player_label := hud_label("%s  -  %s" % [GameState.selected_character.name, GameState.selected_character.element], GameState.selected_character.color)
	player_label.position = Vector2(36, 28)
	player_label.size = Vector2(430, 28)
	ui.add_child(player_label)
	var player_health := health_bar(GameState.selected_character.color)
	player_health.position = Vector2(36, 58)
	ui.add_child(player_health)
	var enemy_label := hud_label("AQUARIS  -  WATER", Color("#8fc8ff"))
	enemy_label.position = Vector2(814, 28)
	enemy_label.size = Vector2(430, 28)
	enemy_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	ui.add_child(enemy_label)
	var enemy_health := health_bar(Color("#5caeff"))
	enemy_health.position = Vector2(854, 58)
	ui.add_child(enemy_health)
	var round := hud_label("ROUND 1        90", Color("#f6d687"))
	round.position = Vector2(500, 28)
	round.size = Vector2(280, 38)
	round.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	round.add_theme_font_size_override("font_size", 22)
	ui.add_child(round)
	var hint := hud_label("Arrows: move   W: jump   L: dash", Color("#bdd0ed"))
	hint.position = Vector2(180, 665)
	hint.size = Vector2(920, 28)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ui.add_child(hint)
	var back := Button.new()
	back.text = "BACK TO LOBBY"
	back.position = Vector2(1080, 660)
	back.size = Vector2(160, 38)
	back.pressed.connect(func() -> void: get_tree().change_scene_to_file("res://Main.tscn"))
	ui.add_child(back)

func hud_label(value: String, color: Color) -> Label:
	var label := Label.new()
	label.text = value
	label.add_theme_font_size_override("font_size", 16)
	label.add_theme_color_override("font_color", color)
	return label

func health_bar(color: Color) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.value = 100.0
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(390, 22)
	var fill := StyleBoxFlat.new()
	fill.bg_color = color
	fill.corner_radius_top_left = 10
	fill.corner_radius_top_right = 10
	fill.corner_radius_bottom_left = 10
	fill.corner_radius_bottom_right = 10
	bar.add_theme_stylebox_override("fill", fill)
	return bar
