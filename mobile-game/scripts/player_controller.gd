extends CharacterBody3D

@export var move_speed := 5.0
@export var acceleration := 18.0
@export var gravity := 22.0
@export var look_sensitivity := 0.006

var _camera_yaw := 0.0
var _camera_pitch := -0.18
var _look_delta := Vector2.ZERO

func _ready() -> void:
	_build_player()
	_build_camera()

func _physics_process(delta: float) -> void:
	var input_vector := Vector2.ZERO
	input_vector.x = Input.get_action_strength("move_right") - Input.get_action_strength("move_left")
	input_vector.y = Input.get_action_strength("move_forward") - Input.get_action_strength("move_back")
	if has_node("/root/PrototypeCity/TouchControls"):
		var touch = get_node("/root/PrototypeCity/TouchControls")
		if touch.has_method("get_move_vector"):
			input_vector += touch.get_move_vector()
	input_vector = input_vector.limit_length(1.0)

	var basis_yaw := Basis(Vector3.UP, _camera_yaw)
	var direction := (basis_yaw * Vector3(input_vector.x, 0, -input_vector.y)).normalized()
	var target_velocity := direction * move_speed
	velocity.x = move_toward(velocity.x, target_velocity.x, acceleration * delta)
	velocity.z = move_toward(velocity.z, target_velocity.z, acceleration * delta)
	if not is_on_floor():
		velocity.y -= gravity * delta
	else:
		velocity.y = -0.1
	move_and_slide()
	rotation.y = _camera_yaw

func add_look_input(delta_look: Vector2) -> void:
	_look_delta += delta_look

func _process(_delta: float) -> void:
	if _look_delta.length_squared() > 0.0:
		_camera_yaw -= _look_delta.x * look_sensitivity
		_camera_pitch = clampf(_camera_pitch - _look_delta.y * look_sensitivity, -0.75, 0.25)
		_look_delta = Vector2.ZERO
	var pivot := get_node_or_null("CameraPivot")
	if pivot:
		pivot.rotation = Vector3(_camera_pitch, _camera_yaw, 0)

func _build_player() -> void:
	var collision := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.38
	capsule.height = 1.8
	collision.shape = capsule
	collision.position.y = 0.9
	add_child(collision)

	var visual := MeshInstance3D.new()
	var mesh := CapsuleMesh.new()
	mesh.radius = 0.38
	mesh.height = 1.8
	visual.mesh = mesh
	visual.position.y = 0.9
	var material := StandardMaterial3D.new()
	material.albedo_color = Color(0.05, 0.78, 0.82)
	visual.material_override = material
	add_child(visual)

func _build_camera() -> void:
	var pivot := Node3D.new()
	pivot.name = "CameraPivot"
	pivot.position = Vector3(0, 1.55, 0)
	add_child(pivot)
	var camera := Camera3D.new()
	camera.position = Vector3(0, 1.2, 5.5)
	camera.current = true
	camera.fov = 72
	pivot.add_child(camera)
