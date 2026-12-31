extends Node3D

const PLAYER_SCRIPT = preload("res://scripts/player_controller.gd")
const TOUCH_UI_SCRIPT = preload("res://scripts/touch_controls.gd")

func _ready() -> void:
	_build_environment()
	var player := CharacterBody3D.new()
	player.name = "Player"
	player.set_script(PLAYER_SCRIPT)
	player.position = Vector3(0, 1.1, 5)
	add_child(player)
	var touch_ui := CanvasLayer.new()
	touch_ui.name = "TouchControls"
	touch_ui.set_script(TOUCH_UI_SCRIPT)
	add_child(touch_ui)

func _build_environment() -> void:
	var world_env := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.58, 0.66, 0.78)
	env.ambient_light_energy = 0.7
	world_env.environment = env
	add_child(world_env)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -25, 0)
	sun.light_energy = 1.0
	add_child(sun)

	_add_box("Ground", Vector3(0, -0.25, 0), Vector3(100, 0.5, 100), Color(0.18, 0.25, 0.2))
	_add_box("MainRoad", Vector3(0, 0.01, 0), Vector3(12, 0.04, 100), Color(0.09, 0.1, 0.12))
	_add_box("CrossRoad", Vector3(0, 0.02, 0), Vector3(100, 0.05, 10), Color(0.09, 0.1, 0.12))

	for i in range(6):
		var height := 5.0 + float((i * 7) % 4) * 2.0
		var x := -22.0 if i % 2 == 0 else 22.0
		var z := -24.0 + float(i) * 9.0
		_add_box("Building_%02d" % i, Vector3(x, height * 0.5, z), Vector3(12, height, 10), Color(0.28 + i * 0.025, 0.31, 0.36))
		_add_box("BuildingAccent_%02d" % i, Vector3(x, height + 0.15, z), Vector3(12.2, 0.3, 10.2), Color(0.08, 0.72, 0.78))

func _add_box(label: String, at: Vector3, dimensions: Vector3, tint: Color) -> void:
	var body := StaticBody3D.new()
	body.name = label
	body.position = at
	var mesh_instance := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = dimensions
	mesh_instance.mesh = mesh
	var material := StandardMaterial3D.new()
	material.albedo_color = tint
	mesh_instance.material_override = material
	body.add_child(mesh_instance)
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = dimensions
	collision.shape = shape
	body.add_child(collision)
	add_child(body)
