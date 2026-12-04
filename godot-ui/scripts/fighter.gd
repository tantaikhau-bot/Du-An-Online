class_name ArenaFighter
extends CharacterBody2D

signal strike_started(attacker: ArenaFighter, damage: float, range: float, knockback: Vector2, tag: String)
signal defeated(fighter: ArenaFighter)

const FLOOR_Y := 560.0
const GRAVITY := 1800.0
const BASE_SPEED := 350.0
const JUMP_SPEED := -720.0

var controlled := false
var player_two := false
var ai_enabled := false
var character: Dictionary = {}
var tint := Color.WHITE
var facing := 1.0
var state_name := "idle"
var health := 100.0
var energy := 0.0
var jumps_left := 2
var action_time := 0.0
var hit_time := -1.0
var attack_step := 0
var attack_queued := false
var dash_cooldown := 0.0
var invulnerable := 0.0
var guard_held := false
var hit_flash := 0.0
var opponent: ArenaFighter

var sprite: AnimatedSprite2D
var state_label: Label
var body: Polygon2D

func configure(data: Dictionary) -> void:
	character = data.duplicate(true)
	tint = character.get("color", Color.WHITE)

func _ready() -> void:
	build_nodes()
	build_ignis_animations()
	set_state("idle")

func build_nodes() -> void:
	body = Polygon2D.new()
	body.polygon = PackedVector2Array([Vector2(-23, -82), Vector2(23, -82), Vector2(30, -12), Vector2(-30, -12)])
	body.color = tint.darkened(0.32)
	body.visible = character.get("id", "ignis") != "ignis"
	add_child(body)
	sprite = AnimatedSprite2D.new()
	sprite.centered = true
	sprite.scale = Vector2(1.38, 1.38)
	sprite.modulate = tint if character.get("id", "ignis") == "ignis" else Color(1, 1, 1, 0.0)
	add_child(sprite)
	state_label = Label.new()
	state_label.position = Vector2(-90, 26)
	state_label.size = Vector2(180, 22)
	state_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	state_label.add_theme_font_size_override("font_size", 12)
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
	add_frames(frames, "run", numbered("Fire_Run_Animation/Run_Loop", "run_loop_", 8), 14.0)
	add_frames(frames, "jump", numbered("04_Jump= space", "jump_", 12), 14.0, false)
	add_frames(frames, "land", numbered("05_Land", "land_", 8), 16.0, false)
	add_frames(frames, "dash", numbered("06_Dash/01_prepare", "fire_dodge_", 0), 19.0, false)
	# Dash files do not have a sequential number-only pattern; use the verified list.
	add_frames(frames, "attack", numbered("02_Walk", "walk_", 12), 20.0, false)
	sprite.sprite_frames = frames

func _physics_process(delta: float) -> void:
	dash_cooldown = maxf(0.0, dash_cooldown - delta)
	invulnerable = maxf(0.0, invulnerable - delta)
	hit_flash = maxf(0.0, hit_flash - delta)
	if hit_flash <= 0.0:
		body.color = tint.darkened(0.32)
	if health <= 0.0:
		return
	if ai_enabled:
		read_ai_input()
	elif controlled:
		read_input()
	update_action(delta)
	update_motion(delta)

func read_input() -> void:
	var left := KEY_A if not player_two else KEY_LEFT
	var right := KEY_D if not player_two else KEY_RIGHT
	var jump := KEY_W if not player_two else KEY_UP
	var down := KEY_S if not player_two else KEY_DOWN
	var normal := KEY_J if not player_two else KEY_KP_1
	var dodge := KEY_K if not player_two else KEY_KP_2
	var air_attack := KEY_L if not player_two else KEY_KP_3
	var guard := KEY_O if not player_two else KEY_KP_5
	var skill := KEY_U if not player_two else KEY_KP_4
	var ultimate := KEY_I if not player_two else KEY_KP_6
	var direction := (1.0 if Input.is_key_pressed(right) else 0.0) - (1.0 if Input.is_key_pressed(left) else 0.0)
	if direction != 0.0:
		facing = direction
	if can_move():
		velocity.x = move_toward(velocity.x, direction * move_speed(), move_speed() * 9.0 * get_physics_process_delta_time())
	if Input.is_key_pressed(guard) and can_guard():
		guard_held = true
		set_state("guard")
	else:
		guard_held = false
	if Input.is_key_pressed(jump) and jumps_left > 0 and can_move() and not guard_held:
		jumps_left -= 1
		velocity.y = JUMP_SPEED * float(character.get("jump", 1.0))
		set_state("jump")
	if Input.is_key_pressed(normal) and can_attack():
		if Input.is_key_pressed(down):
			start_attack("guard_break", 15.0, 75.0, 0.38)
		elif Input.is_key_pressed(jump):
			start_attack("grab", 12.0, 64.0, 0.34)
		else:
			start_combo()
	elif Input.is_key_pressed(normal) and state_name == "attack":
		attack_queued = true
	if Input.is_key_pressed(dodge) and can_move() and dash_cooldown <= 0.0:
		start_dash()
	if Input.is_key_pressed(air_attack) and global_position.y < FLOOR_Y - 3.0 and can_attack():
		start_attack("air", 13.0, 72.0, 0.42)
	if Input.is_key_pressed(skill) and can_attack() and energy >= 20.0:
		energy -= 20.0
		start_attack("skill", 19.0, 112.0, 0.52)
	if Input.is_key_pressed(ultimate) and can_attack() and energy >= 70.0:
		energy -= 70.0
		start_attack("ultimate", 34.0, 180.0, 0.88)

func read_ai_input() -> void:
	if opponent == null or not can_move():
		return
	var distance := opponent.global_position.x - global_position.x
	facing = signf(distance) if distance != 0.0 else facing
	if absf(distance) > 130.0:
		velocity.x = move_toward(velocity.x, signf(distance) * move_speed() * 0.68, move_speed() * 5.0 * get_physics_process_delta_time())
	elif randf() < 0.018:
		start_combo()
	elif randf() < 0.004 and energy >= 20.0:
		energy -= 20.0
		start_attack("skill", 18.0, 112.0, 0.52)

func update_motion(delta: float) -> void:
	if global_position.y < FLOOR_Y:
		velocity.y += GRAVITY * delta
		if state_name in ["idle", "run"]:
			set_state("jump")
	else:
		global_position.y = FLOOR_Y
		velocity.y = maxf(0.0, velocity.y)
		jumps_left = 2
	move_and_slide()
	global_position.x = clampf(global_position.x, 65.0, 1215.0)
	if global_position.y >= FLOOR_Y:
		global_position.y = FLOOR_Y
		velocity.y = 0.0
		if can_move() and not guard_held:
			set_state("run" if absf(velocity.x) > 60.0 else "idle")
	sprite.flip_h = facing < 0.0
	sprite.position = Vector2(-55.0, -119.0) if state_name == "dash" else Vector2(0.0, -121.0)
	body.scale.x = facing

func update_action(delta: float) -> void:
	if action_time <= 0.0:
		return
	action_time -= delta
	if hit_time >= 0.0:
		hit_time -= delta
		if hit_time <= 0.0:
			emit_attack_hit()
	if action_time <= 0.0:
		if state_name == "attack" and attack_queued and attack_step < 3:
			attack_queued = false
			start_combo()
		else:
			attack_queued = false
			attack_step = 0
			if state_name != "hit":
				set_state("idle")

func start_combo() -> void:
	attack_step = clampi(attack_step + 1, 1, 3)
	var damage := 7.0 + attack_step * 3.0
	start_attack("combo_%d" % attack_step, damage, 74.0 + attack_step * 7.0, 0.31 + attack_step * 0.05)

func start_dash() -> void:
	dash_cooldown = 0.60
	invulnerable = 0.20
	action_time = 0.24
	hit_time = -1.0
	velocity.x = facing * 950.0 * float(character.get("speed", 1.0))
	set_state("dash")

func start_attack(tag: String, damage: float, reach: float, duration: float) -> void:
	set_state("attack")
	action_time = duration
	hit_time = duration * 0.42
	velocity.x = facing * 110.0
	set_meta("attack_tag", tag)
	set_meta("attack_damage", damage * float(character.get("power", 1.0)))
	set_meta("attack_range", reach)

func emit_attack_hit() -> void:
	var tag := str(get_meta("attack_tag", "combo"))
	var damage := float(get_meta("attack_damage", 8.0))
	var reach := float(get_meta("attack_range", 70.0))
	var launch := Vector2(facing * (260.0 + damage * 7.0), -150.0 if tag in ["air", "ultimate", "combo_3"] else -45.0)
	strike_started.emit(self, damage, reach, launch, tag)

func receive_hit(damage: float, knockback: Vector2, tag: String) -> void:
	if health <= 0.0 or invulnerable > 0.0:
		return
	if guard_held:
		damage *= 0.23
		knockback *= 0.24
	health = maxf(0.0, health - damage)
	energy = minf(100.0, energy + 8.0)
	velocity = knockback
	hit_flash = 0.13
	body.color = Color.WHITE
	set_state("hit")
	action_time = 0.20 if health > 0.0 else 2.0
	if health <= 0.0:
		state_label.text = "KO"
		defeated.emit(self)

func can_move() -> bool:
	return action_time <= 0.0 and state_name != "hit"

func can_attack() -> bool:
	return action_time <= 0.0 and not guard_held and state_name != "hit"

func can_guard() -> bool:
	return action_time <= 0.0 and global_position.y >= FLOOR_Y - 2.0

func move_speed() -> float:
	return BASE_SPEED * float(character.get("speed", 1.0))

func set_state(next_state: String) -> void:
	if state_name == next_state:
		return
	state_name = next_state
	state_label.text = next_state.to_upper()
	var animation := "attack" if next_state in ["attack", "hit", "guard"] else next_state
	if sprite.sprite_frames and sprite.sprite_frames.has_animation(animation):
		sprite.play(animation)
