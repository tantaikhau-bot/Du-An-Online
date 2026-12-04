extends Node2D

const FighterScript = preload("res://scripts/fighter.gd")
const CharacterCatalogData = preload("res://scripts/character_catalog.gd")

var player: ArenaFighter
var opponent: ArenaFighter
var player_health: ProgressBar
var enemy_health: ProgressBar
var player_energy: ProgressBar
var enemy_energy: ProgressBar
var center_label: Label
var result_panel: PanelContainer
var round_time := 90.0
var player_rounds := 0
var enemy_rounds := 0
var round_over := false

func _ready() -> void:
	build_arena()
	spawn_fighters()
	build_hud()

func _process(delta: float) -> void:
	if GameState.game_mode == "training" and Input.is_key_pressed(KEY_R):
		reset_training()
	if round_over:
		return
	round_time = maxf(0.0, round_time - delta)
	center_label.text = "ROUND %d   %02d" % [player_rounds + enemy_rounds + 1, ceili(round_time)]
	player_health.value = player.health
	enemy_health.value = opponent.health
	player_energy.value = player.energy
	enemy_energy.value = opponent.energy
	if round_time <= 0.0:
		finish_round(player if player.health >= opponent.health else opponent)

func build_arena() -> void:
	var map := GameState.maps()[GameState.selected_map]
	var backdrop := ColorRect.new()
	backdrop.color = map.sky
	backdrop.position = Vector2.ZERO
	backdrop.size = Vector2(1280, 720)
	add_child(backdrop)
	for index in 5:
		var cloud := Polygon2D.new()
		cloud.polygon = PackedVector2Array([Vector2(0, 42), Vector2(120, 0), Vector2(270, 54), Vector2(208, 104), Vector2(50, 96)])
		cloud.color = map.accent.darkened(0.55)
		cloud.modulate.a = 0.22
		cloud.position = Vector2(30 + index * 290, 120 + (index % 2) * 96)
		add_child(cloud)
	var horizon := ColorRect.new()
	horizon.color = map.ground.lightened(0.14)
	horizon.position = Vector2(0, 390)
	horizon.size = Vector2(1280, 170)
	add_child(horizon)
	var ground := ColorRect.new()
	ground.color = map.ground
	ground.position = Vector2(0, 560)
	ground.size = Vector2(1280, 160)
	add_child(ground)
	for step in 10:
		var tile := ColorRect.new()
		tile.color = map.accent.darkened(0.45)
		tile.position = Vector2(20 + step * 128, 555)
		tile.size = Vector2(110, 6)
		add_child(tile)
	# Decorative multi-tier platforms; physics floor remains deliberately stable in this first vertical slice.
	for platform_data in [Vector4(115, 432, 170, 12), Vector4(940, 432, 170, 12), Vector4(535, 350, 210, 12)]:
		var platform := ColorRect.new()
		platform.color = map.accent.darkened(0.35)
		platform.position = Vector2(platform_data.x, platform_data.y)
		platform.size = Vector2(platform_data.z, platform_data.w)
		add_child(platform)

func spawn_fighters() -> void:
	player = FighterScript.new()
	player.configure(GameState.selected_character)
	player.controlled = true
	player.position = Vector2(350, ArenaFighter.FLOOR_Y)
	add_child(player)
	var opponent_data := CharacterCatalogData.all()[(CharacterCatalogData.all().find(GameState.selected_character) + 1) % 10]
	opponent = FighterScript.new()
	opponent.configure(opponent_data)
	opponent.position = Vector2(930, ArenaFighter.FLOOR_Y)
	opponent.facing = -1.0
	opponent.player_two = true
	opponent.controlled = GameState.game_mode == "local"
	opponent.ai_enabled = GameState.game_mode == "ai"
	add_child(opponent)
	player.opponent = opponent
	opponent.opponent = player
	player.strike_started.connect(resolve_strike)
	opponent.strike_started.connect(resolve_strike)
	player.defeated.connect(func(_fighter: ArenaFighter) -> void: finish_round(opponent))
	opponent.defeated.connect(func(_fighter: ArenaFighter) -> void: finish_round(player))

func resolve_strike(attacker: ArenaFighter, damage: float, reach: float, knockback: Vector2, tag: String) -> void:
	var target := opponent if attacker == player else player
	if target.health <= 0.0:
		return
	var horizontal_gap := absf(target.global_position.x - attacker.global_position.x)
	var correct_side := signf(target.global_position.x - attacker.global_position.x) == attacker.facing
	if horizontal_gap <= reach and correct_side:
		target.receive_hit(damage, knockback, tag)
		spawn_hit_effect(target.global_position + Vector2(attacker.facing * -24.0, -70.0), attacker.character.get("accent", Color.WHITE))

func spawn_hit_effect(position_value: Vector2, color: Color) -> void:
	var effect := Polygon2D.new()
	effect.polygon = PackedVector2Array([Vector2(0, -24), Vector2(10, -8), Vector2(30, 0), Vector2(10, 8), Vector2(0, 24), Vector2(-10, 8), Vector2(-30, 0), Vector2(-10, -8)])
	effect.color = color
	effect.position = position_value
	add_child(effect)
	var tween := create_tween()
	tween.tween_property(effect, "scale", Vector2(2.2, 2.2), 0.12)
	tween.parallel().tween_property(effect, "modulate:a", 0.0, 0.12)
	tween.tween_callback(effect.queue_free)

func build_hud() -> void:
	var ui := CanvasLayer.new()
	add_child(ui)
	var player_label := hud_label("%s  -  %s" % [player.character.name, player.character.element], player.character.color)
	player_label.position = Vector2(36, 24)
	player_label.size = Vector2(430, 28)
	ui.add_child(player_label)
	player_health = meter(player.character.color, Vector2(36, 56), Vector2(400, 22))
	ui.add_child(player_health)
	player_energy = meter(player.character.accent, Vector2(36, 84), Vector2(400, 8))
	ui.add_child(player_energy)
	var enemy_label := hud_label("%s  -  %s" % [opponent.character.name, opponent.character.element], opponent.character.color)
	enemy_label.position = Vector2(844, 24)
	enemy_label.size = Vector2(400, 28)
	enemy_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	ui.add_child(enemy_label)
	enemy_health = meter(opponent.character.color, Vector2(844, 56), Vector2(400, 22))
	ui.add_child(enemy_health)
	enemy_energy = meter(opponent.character.accent, Vector2(844, 84), Vector2(400, 8))
	ui.add_child(enemy_energy)
	center_label = hud_label("ROUND 1   90", Color("#f6d687"))
	center_label.position = Vector2(460, 24)
	center_label.size = Vector2(360, 42)
	center_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	center_label.add_theme_font_size_override("font_size", 22)
	ui.add_child(center_label)
	var hint := hud_label("P1 A/D W/S  J combo  K dodge  L air attack  O guard  U skill  I ultimate", Color("#d1e1f6"))
	hint.position = Vector2(110, 658)
	hint.size = Vector2(1060, 22)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ui.add_child(hint)
	var back := Button.new()
	back.text = "LOBBY"
	back.position = Vector2(1162, 682)
	back.size = Vector2(100, 30)
	back.pressed.connect(func() -> void: get_tree().change_scene_to_file("res://Main.tscn"))
	ui.add_child(back)

func meter(color: Color, position_value: Vector2, size_value: Vector2) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.value = 100.0
	bar.show_percentage = false
	bar.position = position_value
	bar.size = size_value
	var background := StyleBoxFlat.new()
	background.bg_color = Color("#07101e")
	background.corner_radius_top_left = 8
	background.corner_radius_top_right = 8
	background.corner_radius_bottom_left = 8
	background.corner_radius_bottom_right = 8
	bar.add_theme_stylebox_override("background", background)
	var fill := StyleBoxFlat.new()
	fill.bg_color = color
	fill.corner_radius_top_left = 8
	fill.corner_radius_top_right = 8
	fill.corner_radius_bottom_left = 8
	fill.corner_radius_bottom_right = 8
	bar.add_theme_stylebox_override("fill", fill)
	return bar

func hud_label(value: String, color: Color) -> Label:
	var label := Label.new()
	label.text = value
	label.add_theme_font_size_override("font_size", 16)
	label.add_theme_color_override("font_color", color)
	return label

func finish_round(winner: ArenaFighter) -> void:
	if round_over:
		return
	round_over = true
	if winner == player:
		player_rounds += 1
	else:
		enemy_rounds += 1
	show_result(winner)

func show_result(winner: ArenaFighter) -> void:
	result_panel = PanelContainer.new()
	result_panel.position = Vector2(390, 235)
	result_panel.size = Vector2(500, 250)
	var box := StyleBoxFlat.new()
	box.bg_color = Color("#0b1730e8")
	box.corner_radius_top_left = 20
	box.corner_radius_top_right = 20
	box.corner_radius_bottom_left = 20
	box.corner_radius_bottom_right = 20
	box.border_color = winner.character.color
	box.border_width_left = 2
	box.border_width_right = 2
	box.border_width_top = 2
	box.border_width_bottom = 2
	result_panel.add_theme_stylebox_override("panel", box)
	var content := VBoxContainer.new()
	content.alignment = BoxContainer.ALIGNMENT_CENTER
	content.add_theme_constant_override("separation", 14)
	result_panel.add_child(content)
	var title := hud_label("%s WINS THE ROUND" % winner.character.name, winner.character.color)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 26)
	content.add_child(title)
	var score := hud_label("FIRST TO 2  •  %d - %d" % [player_rounds, enemy_rounds], Color("#ffffff"))
	score.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	content.add_child(score)
	var rematch := Button.new()
	var match_finished: bool = max(player_rounds, enemy_rounds) >= 2
	rematch.text = "NEXT ROUND" if not match_finished else "PLAY AGAIN"
	rematch.pressed.connect(func() -> void: get_tree().reload_current_scene() if match_finished else next_round())
	content.add_child(rematch)
	var lobby := Button.new()
	lobby.text = "CHANGE FIGHTER"
	lobby.pressed.connect(func() -> void: get_tree().change_scene_to_file("res://Main.tscn"))
	content.add_child(lobby)
	add_child(result_panel)

func next_round() -> void:
	result_panel.queue_free()
	player.health = 100.0
	player.energy = 0.0
	player.global_position = Vector2(350, ArenaFighter.FLOOR_Y)
	player.velocity = Vector2.ZERO
	player.set_state("idle")
	opponent.health = 100.0
	opponent.energy = 0.0
	opponent.global_position = Vector2(930, ArenaFighter.FLOOR_Y)
	opponent.velocity = Vector2.ZERO
	opponent.set_state("idle")
	round_time = 90.0
	round_over = false

func reset_training() -> void:
	if round_over:
		return
	player.health = 100.0
	player.energy = 100.0
	opponent.health = 100.0
	opponent.energy = 100.0
	player.global_position = Vector2(350, ArenaFighter.FLOOR_Y)
	opponent.global_position = Vector2(930, ArenaFighter.FLOOR_Y)
