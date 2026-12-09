import type { Vector2 } from "./types";

export interface InputCallbacks {
  onInteractKey: () => void;
  onCanvasClick: (screenPos: Vector2) => void;
  onCanvasMove: (screenPos: Vector2 | null) => void;
}

const MOVEMENT_KEYS = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
]);

/**
 * Handles keyboard movement, contextual [E]/Enter interaction, and canvas pointer events.
 */
export class InputManager {
  private readonly pressed = new Set<string>();
  private enabled = true;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly callbacks: InputCallbacks,
  ) {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
    this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.canvas.addEventListener("pointerleave", this.handlePointerLeave);
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.pressed.clear();
    }
  }

  public getMovementVector(): Vector2 {
    if (!this.enabled) return { x: 0, y: 0 };

    let x = 0;
    let y = 0;
    if (this.pressed.has("KeyW") || this.pressed.has("ArrowUp")) y -= 1;
    if (this.pressed.has("KeyS") || this.pressed.has("ArrowDown")) y += 1;
    if (this.pressed.has("KeyA") || this.pressed.has("ArrowLeft")) x -= 1;
    if (this.pressed.has("KeyD") || this.pressed.has("ArrowRight")) x += 1;

    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  public destroy(): void {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerleave", this.handlePointerLeave);
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.enabled) return;

    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
    ) {
      return;
    }

    if (MOVEMENT_KEYS.has(event.code)) {
      event.preventDefault();
      this.pressed.add(event.code);
      return;
    }

    if (event.code === "KeyE" || event.code === "Enter") {
      if (!event.repeat) {
        this.callbacks.onInteractKey();
      }
    }
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.pressed.delete(event.code);
  };

  private readonly handleBlur = (): void => {
    this.pressed.clear();
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (!this.enabled || event.button !== 0) return;
    const rect = this.canvas.getBoundingClientRect();
    this.callbacks.onCanvasClick({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.enabled) return;
    const rect = this.canvas.getBoundingClientRect();
    this.callbacks.onCanvasMove({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
  };

  private readonly handlePointerLeave = (): void => {
    this.callbacks.onCanvasMove(null);
  };
}
