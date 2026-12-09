import type { Vector2 } from "./types";

/**
 * Smooth follow-camera with world bounds clamping and Screen <-> World transforms.
 */
export class Camera {
  public x = 0;
  public y = 0;
  public viewportWidth = 1;
  public viewportHeight = 1;
  private readonly smoothing = 8.5;

  constructor(
    private readonly worldWidth: number,
    private readonly worldHeight: number,
  ) {}

  public setViewport(width: number, height: number): void {
    this.viewportWidth = Math.max(1, width);
    this.viewportHeight = Math.max(1, height);
    this.clamp();
  }

  public snapTo(target: Vector2): void {
    this.x = target.x - this.viewportWidth / 2;
    this.y = target.y - this.viewportHeight / 2;
    this.clamp();
  }

  public follow(target: Vector2, dt: number): void {
    const desiredX = target.x - this.viewportWidth / 2;
    const desiredY = target.y - this.viewportHeight / 2;
    const alpha = 1 - Math.exp(-this.smoothing * dt);
    this.x += (desiredX - this.x) * alpha;
    this.y += (desiredY - this.y) * alpha;
    this.clamp();
  }

  public screenToWorld(screenX: number, screenY: number): Vector2 {
    return {
      x: screenX + this.x,
      y: screenY + this.y,
    };
  }

  public worldToScreen(worldX: number, worldY: number): Vector2 {
    return {
      x: worldX - this.x,
      y: worldY - this.y,
    };
  }

  private clamp(): void {
    const pad = 64;
    if (this.viewportWidth >= this.worldWidth + pad * 2) {
      this.x = (this.worldWidth - this.viewportWidth) / 2;
    } else {
      const minX = -pad;
      const maxX = this.worldWidth - this.viewportWidth + pad;
      this.x = Math.min(Math.max(this.x, minX), maxX);
    }

    if (this.viewportHeight >= this.worldHeight + pad * 2) {
      this.y = (this.worldHeight - this.viewportHeight) / 2;
    } else {
      const minY = -pad;
      const maxY = this.worldHeight - this.viewportHeight + pad;
      this.y = Math.min(Math.max(this.y, minY), maxY);
    }
  }
}
