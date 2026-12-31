extends Control

var _stick_touch := -1
var _stick_origin := Vector2.ZERO
var _stick_vector := Vector2.ZERO
var _look_touch := -1
var _last_look := Vector2.ZERO
var _player: Node = null

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_player = get_parent().get_node_or_null("Player")

func get_move_vector() -> Vector2:
	return _stick_vector

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed:
			if event.position.x < get_viewport_rect().size.x * 0.48 and _stick_touch == -1:
				_stick_touch = event.index
				_stick_origin = event.position
				_stick_vector = Vector2.ZERO
			elif event.position.x >= get_viewport_rect().size.x * 0.48 and _look_touch == -1:
				_look_touch = event.index
				_last_look = event.position
		else:
			if event.index == _stick_touch:
				_stick_touch = -1
				_stick_vector = Vector2.ZERO
			if event.index == _look_touch:
				_look_touch = -1
	elif event is InputEventScreenDrag:
		if event.index == _stick_touch:
			var offset: Vector2 = event.position - _stick_origin
			_stick_vector = Vector2(clampf(offset.x / 75.0, -1.0, 1.0), clampf(-offset.y / 75.0, -1.0, 1.0))
		elif event.index == _look_touch and _player and _player.has_method("add_look_input"):
			_player.add_look_input(event.relative)
