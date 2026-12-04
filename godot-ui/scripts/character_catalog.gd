class_name CharacterCatalog

static func all() -> Array[Dictionary]:
	return [
		fighter("ignis", "IGNIS", "FIRE", "Rushdown", "Close pressure, flame shield and explosive chains.", "#ff6b3d", "#ffd166", 1.00, 1.00, 1.00, "res://assets/ignis/idle_01.png"),
		fighter("aquaris", "AQUARIS", "WATER", "Flow", "Long reach, fluid retreats and wave control.", "#4f9dff", "#b7e4ff", 0.93, 1.12, 1.04),
		fighter("zephyr", "ZEPHYR", "WIND", "Aerial", "Fast movement and superior air control.", "#9cf4e5", "#e9fffc", 1.16, 0.90, 1.10),
		fighter("terron", "TERRON", "EARTH", "Bruiser", "Heavy hits, armor and strong knockback.", "#c88a54", "#ffe0a6", 0.82, 1.35, 0.90),
		fighter("voltar", "VOLTAR", "LIGHTNING", "Speed", "Quick confirms and electric bursts.", "#ffd64a", "#fff4a3", 1.20, 0.88, 1.02),
		fighter("sylvar", "SYLVAR", "PLANT", "Control", "Vines create space and control lanes.", "#79df77", "#d3ff9b", 0.94, 1.08, 1.02),
		fighter("lumion", "LUMION", "LIGHT", "Balanced", "Safe pressure, healing light and counters.", "#fff1a6", "#ffffff", 1.02, 0.98, 1.00),
		fighter("noctis", "NOCTIS", "DARK", "Trickster", "Feints, teleports and evasive pressure.", "#b987ff", "#ead5ff", 1.10, 0.94, 1.06),
		fighter("cryon", "CRYON", "ICE", "Zoner", "Slows movement and controls the ground.", "#63d8ff", "#c4f5ff", 0.90, 1.05, 0.96),
		fighter("venom", "VENOM", "POISON", "Attrition", "Damage over time and lingering traps.", "#c474e8", "#f0c3ff", 0.98, 1.00, 0.98)
	]

static func fighter(id: String, name: String, element: String, role: String, description: String, color: String, accent: String, speed: float, power: float, jump: float, portrait := "") -> Dictionary:
	return {"id": id, "name": name, "element": element, "role": role, "description": description, "color": Color(color), "accent": Color(accent), "speed": speed, "power": power, "jump": jump, "portrait": portrait}
