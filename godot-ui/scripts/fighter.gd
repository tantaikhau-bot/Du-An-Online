class_name ArenaFighter
extends CharacterBody2D

const FLOOR_Y := 560.0
const GRAVITY := 1800.0
const MOVE_SPEED := 350.0
const JUMP_SPEED := -720.0
const DASH_SPEED := 1320.0

var controlled := false
var tint := Color.WHITE
var facing := 1.0
var dash_time := 0.0
var dash_cooldown := 0.0
var state_name := ""

var sprite: AnimatedSprite2D
var state_label: Label

func _ready() -> void:
	build_nodes()
	build_ignis_animations()
	set_state("idle")

func build_nodes() -> void:
	sprite = AnimatedSprite2D.new()
	sprite.centered = true
	sprite.scale = Vector2(1.38, 1.38)
	sprite.modulate = tint
	add_child(sprite)
	state_label = Label.new()
	state_label.position = Vector2(-80, 26)
	state_label.size = Vector2(160, 24)
	state_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	state_label.add_theme_font_size_override("font_size", 13)
	state_label.add_theme_color_override("font_color", Color("#d6e6ff"))
	add_child(state_label)

func add_frames(frames: SpriteFrames, animation: String, paths: Array[String], fps: float, loop := true) -> void:
	frames.add_animation(animation)
	frames.set_animation_speed(animation, fps)
	frames.set_animation_loop(animation, loop)
	for path in paths:
		var texture := load(path) as Texture2D
		if texture:
			frames.add_frame(animation, texture)

func numbered(folder: String, prefix: String, count: int) -> Array[String]:
	var paths: Array[String] = []
	for frame in count:
		paths.append("res://assets/ignis/%s/%s%02d.png" % [folder, prefix, frame + 1])
	return paths

func build_ignis_animations() -> void:
	var frames := SpriteFrames.new()
	add_frames(frames, "idle", numbered("01_Idle", "idle_", 13), 10.0)
	add_frames(frames, "walk", numbered("02_Walk", "walk_", 12), 12.0)
	add_frames(frames, "run", numbered("Fire_Run_Animation/Run_Loop", "run_loop_", 8), 14.0)
	add_frames(frames, "jump", numbered("04_Jump= space", "jump_", 12), 14.0, false)
	add_frames(frames, "land", numbered("05_Land", "land_", 8), 16.0, false)
	add_frames(frames, "dash", [
		"res://assets/ignis/06_Dash/01_prepare/fire_dodge_01_ready.png",
		"res://assets/ignis/06_Dash/01_prepare/fire_dodge_02_bend_knees.png",
		"res://assets/ignis/06_Dash/01_prepare/fire_dodge_03_crouch_launch.png",
		"res://assets/ignis/06_Dash/02_high_speed/fire_dodge_04_push_off.png",
		"res://assets/ignis/06_Dash/02_high_speed/fire_dodge_05_dash_ignite.png",
		"res://assets/ignis/06_Dash/02_high_speed/fire_dodge_06_dash_flame_trail.png",
		"res://assets/ignis/06_Dash/02_high_speed/fire_dodge_07_dash_flame_arc.png",
		"res://assets/ignis/06_Dash/03_brake/fire_dodge_08_low_slide.png",
		"res://assets/ignis/06_Dash/03_brake/fire_dodge_09_ground_brake.png",
		"res://assets/ignis/06_Dash/03_brake/fire_dodge_10_crouch_stop.png",
		"res://assets/ignis/06_Dash/04_recover/fire_dodge_11_rise.png",
		"res://assets/ignis/06_Dash/04_recover/fire_dodge_12_straighten.png",
		"res://assets/ignis/06_Dash/04_recover/fire_dodge_13_return_idle.png"
	], 19.0, false)
	sprite.sprite_frames = frames

func _physics_process(delta: float) -> void:
	dash_cooldown = maxf(0.0, dash_cooldown - delta)
	if controlled:
		read_player_input()
	if dash_time > 0.0:
		dash_time -= delta
		velocity.x = facing * DASH_SPEED
		if dash_time <= 0.0:
			velocity.x = 0.0
			set_state("idle")
	elif controlled:
		var direction := Input.get_axis("ui_left", "ui_right")
		if direction != 0.0:
			facing = signf(direction)
			velocity.x = move_toward(velocity.x, direction * MOVE_SPEED, MOVE_SPEED * 8.0 * delta)
			set_state("run" if absf(velocity.x) > 55.0 else "idle")
		else:
			velocity.x = move_toward(velocity.x, 0.0, MOVE_SPEED * 8.0 * delta)
			set_state("idle")
	else:
		velocity.x = move_toward(velocity.x, 0.0, MOVE_SPEED * 5.0 * delta)
	if global_position.y < FLOOR_Y:
		velocity.y += GRAVITY * delta
		if dash_time <= 0.0:
			set_state("jump")
	move_and_slide()
	if global_position.y >= FLOOR_Y:
		global_position.y = FLOOR_Y
		velocity.y = 0.0
	sprite.position = sprite_offset_for_state()
	sprite.flip_h = facing < 0.0

func read_player_input() -> void:
	if Input.is_key_pressed(KEY_W) and global_position.y >= FLOOR_Y and dash_time <= 0.0:
		velocity.y = JUMP_SPEED
		set_state("jump")
	if Input.is_key_pressed(KEY_L) and dash_cooldown <= 0.0 and dash_time <= 0.0:
		dash_time = 0.685
		dash_cooldown = 0.8
		set_state("dash")

func set_state(next_state: String) -> void:
	if state_name == next_state:
		return
	state_name = next_state
	state_label.text = next_state.to_upper()
	if sprite.sprite_frames and sprite.sprite_frames.has_animation(next_state):
		sprite.play(next_state)

func sprite_offset_for_state() -> Vector2:
	if state_name == "dash":
		return Vector2(-55.0, -119.0)
	return Vector2(0.0, -121.0)
