export interface MovementInput {
  x: number;
  z: number;
  jump: boolean;
  interact: boolean;
}

export class PlayerInput {
  private readonly keys = new Set<string>();
  private touchX = 0;
  private touchZ = 0;
  private jumpPending = false;
  private interactPending = false;
  lookX = 0;
  lookY = 0;
  private looking = false;
  private lastX = 0;
  private lastY = 0;

  constructor(private readonly canvas: HTMLCanvasElement, joystick: HTMLElement) {
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
      this.keys.add(event.code);
      if (event.code === 'Space') this.jumpPending = true;
      if (event.code === 'KeyE') this.interactPending = true;
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
    window.addEventListener('blur', () => this.keys.clear());

    joystick.addEventListener('pointerdown', (event) => {
      joystick.setPointerCapture(event.pointerId);
      this.updateJoystick(event, joystick);
    });
    joystick.addEventListener('pointermove', (event) => {
      if (event.buttons > 0) this.updateJoystick(event, joystick);
    });
    const resetJoystick = (): void => {
      this.touchX = 0;
      this.touchZ = 0;
      const knob = document.getElementById('joystick-knob');
      knob?.style.setProperty('transform', 'translate(0, 0)');
    };
    joystick.addEventListener('pointerup', resetJoystick);
    joystick.addEventListener('pointercancel', resetJoystick);

    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      this.looking = true;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!this.looking) return;
      const dx = event.clientX - this.lastX;
      const dy = event.clientY - this.lastY;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      this.lookX += dx;
      this.lookY += dy;
    });
    const stopLook = (): void => { this.looking = false; };
    canvas.addEventListener('pointerup', stopLook);
    canvas.addEventListener('pointercancel', stopLook);
  }

  private updateJoystick(event: PointerEvent, joystick: HTMLElement): void {
    const rect = joystick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const max = rect.width * 0.34;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const length = Math.max(1, Math.hypot(dx, dy));
    const scale = Math.min(1, max / length);
    const x = dx * scale;
    const y = dy * scale;
    this.touchX = x / max;
    this.touchZ = y / max;
    document.getElementById('joystick-knob')?.style.setProperty('transform', `translate(${x}px, ${y}px)`);
  }

  read(): MovementInput {
    const x = Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) -
      Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft')) + this.touchX;
    const z = Number(this.keys.has('KeyS') || this.keys.has('ArrowDown')) -
      Number(this.keys.has('KeyW') || this.keys.has('ArrowUp')) + this.touchZ;
    const len = Math.hypot(x, z);
    return {
      x: len > 1 ? x / len : x,
      z: len > 1 ? z / len : z,
      jump: this.jumpPending,
      interact: this.interactPending,
    };
  }

  consumeActions(): { jump: boolean; interact: boolean } {
    const actions = { jump: this.jumpPending, interact: this.interactPending };
    this.jumpPending = false;
    this.interactPending = false;
    return actions;
  }

  drainLook(): { x: number; y: number } {
    const result = { x: this.lookX, y: this.lookY };
    this.lookX = 0;
    this.lookY = 0;
    return result;
  }

  requestJump(): void { this.jumpPending = true; }
  requestInteract(): void { this.interactPending = true; }
}
