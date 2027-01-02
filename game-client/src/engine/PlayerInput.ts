export interface MovementInput { x: number; z: number; }

export class PlayerInput {
  private readonly keys = new Set<string>();
  private touchX = 0;
  private touchZ = 0;
  private jumpPending = false;
  private interactPending = false;
  private lookX = 0;
  private lookY = 0;
  private joystickPointer: number | null = null;
  private lookPointer: number | null = null;
  private lastX = 0;
  private lastY = 0;

  constructor(canvas: HTMLCanvasElement, joystick: HTMLElement) {
    const knob = (): HTMLElement | null => document.getElementById('joystick-knob');
    const resetStick = (): void => {
      this.joystickPointer = null;
      this.touchX = 0;
      this.touchZ = 0;
      knob()?.style.setProperty('transform', 'translate(0, 0)');
    };
    const releaseAll = (): void => {
      this.keys.clear();
      this.lookPointer = null;
      this.jumpPending = false;
      this.interactPending = false;
      resetStick();
    };
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
      this.keys.add(event.code);
      if (event.repeat) return;
      if (event.code === 'Space') this.jumpPending = true;
      if (event.code === 'KeyE') this.interactPending = true;
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

    const moveStick = (event: PointerEvent): void => {
      const rect = joystick.getBoundingClientRect();
      const max = rect.width * 0.34;
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const scale = Math.min(1, max / Math.max(1, Math.hypot(dx, dy)));
      this.touchX = (dx * scale) / max;
      this.touchZ = (dy * scale) / max;
      knob()?.style.setProperty('transform', `translate(${dx * scale}px, ${dy * scale}px)`);
    };
    joystick.addEventListener('pointerdown', (event) => {
      if (this.joystickPointer !== null) return;
      this.joystickPointer = event.pointerId;
      joystick.setPointerCapture(event.pointerId);
      moveStick(event);
    });
    joystick.addEventListener('pointermove', (event) => {
      if (event.pointerId === this.joystickPointer) moveStick(event);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      joystick.addEventListener(type, (event) => { if (event.pointerId === this.joystickPointer) resetStick(); });
    }

    canvas.addEventListener('pointerdown', (event) => {
      if (this.lookPointer !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
      this.lookPointer = event.pointerId;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerId !== this.lookPointer) return;
      this.lookX += event.clientX - this.lastX;
      this.lookY += event.clientY - this.lastY;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      canvas.addEventListener(type, (event) => { if (event.pointerId === this.lookPointer) this.lookPointer = null; });
    }
  }

  read(): MovementInput {
    const x = Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) -
      Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft')) + this.touchX;
    const z = Number(this.keys.has('KeyS') || this.keys.has('ArrowDown')) -
      Number(this.keys.has('KeyW') || this.keys.has('ArrowUp')) + this.touchZ;
    const length = Math.max(1, Math.hypot(x, z));
    return { x: x / length, z: z / length };
  }

  /** Consume jump only on a physics step so high-refresh displays cannot drop it. */
  consumeJump(): boolean { const value = this.jumpPending; this.jumpPending = false; return value; }
  consumeInteract(): boolean { const value = this.interactPending; this.interactPending = false; return value; }
  drainLook(): { x: number; y: number } {
    const result = { x: this.lookX, y: this.lookY };
    this.lookX = 0;
    this.lookY = 0;
    return result;
  }
  requestJump(): void { this.jumpPending = true; }
  requestInteract(): void { this.interactPending = true; }
}
