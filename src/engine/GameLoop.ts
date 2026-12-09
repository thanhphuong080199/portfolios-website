export type LoopTickCallback = (dtSeconds: number, elapsedSeconds: number) => void;

/**
 * Isolated requestAnimationFrame controller.
 * Cancels the active frame handle immediately on pause so zero CPU/GPU work
 * runs when Classic View is active, a modal is open, or the browser tab is hidden.
 */
export class GameLoop {
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedSeconds = 0;
  private running = false;
  private readonly maxDt = 0.05; // Clamp frame deltas to 50ms to prevent tunneling

  constructor(private readonly onTick: LoopTickCallback) {}

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    this.rafId = window.requestAnimationFrame(this.frame);
  }

  public pause(): void {
    if (!this.running) return;
    this.running = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resume(): void {
    if (this.running) return;
    this.start();
  }

  public destroy(): void {
    this.pause();
  }

  public isRunning(): boolean {
    return this.running;
  }

  private readonly frame = (timestamp: number): void => {
    if (!this.running) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), this.maxDt);
    this.elapsedSeconds += dt;

    this.onTick(dt, this.elapsedSeconds);

    if (this.running) {
      this.rafId = window.requestAnimationFrame(this.frame);
    }
  };
}
