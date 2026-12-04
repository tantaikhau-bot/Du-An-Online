extends Node

var selected_character: Dictionary = {
	"id":"ignis", "name":"IGNIS", "element":"FIRE", "color":Color("#ff6b3d"), "accent":Color("#ffd166"), "role":"Close range fighter", "description":"Close pressure, flame shield and explosive chains.", "portrait":"res://assets/ignis/idle_01.png"
}

func select_character(character: Dictionary) -> void:
	selected_character = character.duplicate(true)
