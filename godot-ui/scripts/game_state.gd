extends Node

const CharacterCatalogData = preload("res://scripts/character_catalog.gd")

var selected_character: Dictionary
var selected_map := 0
var game_mode := "ai" # ai, local, training
var ai_level := 2
var settings := {"screen_shake": true, "music_volume": 0.8, "sfx_volume": 0.9}

func _ready() -> void:
	selected_character = CharacterCatalogData.all()[0].duplicate(true)
	load_settings()

func select_character(character: Dictionary) -> void:
	selected_character = character.duplicate(true)

func select_map(index: int) -> void:
	selected_map = posmod(index, maps().size())

func maps() -> Array[Dictionary]:
	return [
		{"name":"Ember Citadel", "theme":"FIRE", "sky":Color("#2d1630"), "ground":Color("#44263a"), "accent":Color("#ff7443")},
		{"name":"Tide Shrine", "theme":"WATER", "sky":Color("#0c2945"), "ground":Color("#173a5d"), "accent":Color("#57b8ff")},
		{"name":"Sky Ruins", "theme":"WIND", "sky":Color("#183653"), "ground":Color("#29526a"), "accent":Color("#9cf4e5")},
		{"name":"Stone Bastion", "theme":"EARTH", "sky":Color("#30283a"), "ground":Color("#514052"), "accent":Color("#e1a66e")},
		{"name":"Storm Array", "theme":"LIGHTNING", "sky":Color("#202555"), "ground":Color("#343b73"), "accent":Color("#ffe05d")},
		{"name":"Verdant Canopy", "theme":"PLANT", "sky":Color("#143a35"), "ground":Color("#275344"), "accent":Color("#81df78")},
		{"name":"Radiant Court", "theme":"LIGHT", "sky":Color("#55432b"), "ground":Color("#5c4a34"), "accent":Color("#fff2a8")},
		{"name":"Nightfall Gate", "theme":"DARK", "sky":Color("#1b1734"), "ground":Color("#312852"), "accent":Color("#c69aff")}
	]

func load_settings() -> void:
	var config := ConfigFile.new()
	if config.load("user://settings.cfg") == OK:
		for key in settings.keys():
			settings[key] = config.get_value("settings", key, settings[key])

func save_settings() -> void:
	var config := ConfigFile.new()
	for key in settings.keys():
		config.set_value("settings", key, settings[key])
	config.save("user://settings.cfg")
