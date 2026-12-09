import { WORLD_CONFIG, type MapZoneConfig, type ZoneId } from "@/data/portfolio";
import { Camera } from "./Camera";
import { GameLoop } from "./GameLoop";
import { InputManager } from "./InputManager";
import { MapRenderer } from "./MapRenderer";
import { Pathfinder } from "./Pathfinder";
import type { EngineCallbacks, PlayerState, Vector2 } from "./types";

/**
 * Decoupled 2D Top-Down Tech District Engine.
 * Orchestrates GameLoop, Camera, Pathfinder, InputManager, and MapRenderer
 * without leaking game-loop state into React renders.
 */
export class TechDistrictEngine {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly camera: Camera;
  private readonly pathfinder: Pathfinder;
  private readonly renderer: MapRenderer;
  private readonly input: InputManager;
  private readonly loop: GameLoop;

  private readonly player: PlayerState;
  private readonly moveSpeed = 245; // world px/s
  private readonly interactRadius = 78;

  private nearbyZoneId: ZoneId | null = null;
  private hoveredZoneId: ZoneId | null = null;
  private lastHudBroadcast = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly zones: MapZoneConfig[],
    private readonly callbacks: EngineCallbacks,
  ) {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not initialize 2D canvas context.");
    }
    this.ctx = context;

    this.camera = new Camera(WORLD_CONFIG.width, WORLD_CONFIG.height);
    this.pathfinder = new Pathfinder(
      WORLD_CONFIG.cols,
      WORLD_CONFIG.rows,
      WORLD_CONFIG.tileSize,
      zones,
    );
    this.renderer = new MapRenderer(
      WORLD_CONFIG.width,
      WORLD_CONFIG.height,
      WORLD_CONFIG.tileSize,
      zones,
    );

    const spawn = this.pathfinder.tileToWorldCenter(WORLD_CONFIG.spawnTile);
    this.player = {
      pos: { ...spawn },
      facing: { x: 0, y: -1 },
      walkPhase: 0,
      isMoving: false,
      path: [],
      pendingZoneInteraction: null,
    };

    this.input = new InputManager(canvas, {
      onInteractKey: () => {
        if (this.nearbyZoneId) {
          this.callbacks.onInspectZone(this.nearbyZoneId);
        }
      },
      onCanvasClick: (screenPos) => this.handleCanvasClick(screenPos),
      onCanvasMove: (screenPos) => this.handleCanvasMove(screenPos),
    });

    this.loop = new GameLoop((dt, elapsed) => this.tick(dt, elapsed));

    this.resize();
    this.camera.snapTo(this.player.pos);
    this.updateProximity();
    this.renderSingleFrame(0);
    this.broadcastHud(true);
  }

  public start(): void {
    this.input.setEnabled(true);
    this.loop.start();
    this.broadcastHud(true);
  }

  public pause(): void {
    this.input.setEnabled(false);
    this.loop.pause();
    this.broadcastHud(true);
  }

  public resume(): void {
    this.input.setEnabled(true);
    this.loop.resume();
    this.broadcastHud(true);
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));

    if (this.canvas.width !== Math.floor(width * dpr) || this.canvas.height !== Math.floor(height * dpr)) {
      this.canvas.width = Math.floor(width * dpr);
      this.canvas.height = Math.floor(height * dpr);
    }

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.camera.setViewport(width, height);
    if (!this.loop.isRunning()) {
      this.renderSingleFrame(0);
    }
  }

  /**
   * Mini-map Fast Travel: smoothly teleports near the destination entrance and
   * opens the zone modal, or smoothly walks in if already close.
   */
  public fastTravelTo(zoneId: ZoneId, openOnArrival = true): void {
    const zone = this.zones.find((z) => z.id === zoneId);
    if (!zone) return;

    const entranceWorld = this.pathfinder.tileToWorldCenter(zone.entrance);
    const dist = Math.hypot(
      entranceWorld.x - this.player.pos.x,
      entranceWorld.y - this.player.pos.y,
    );

    if (dist <= this.interactRadius * 1.2) {
      this.player.path = [];
      this.player.pendingZoneInteraction = null;
      this.nearbyZoneId = zone.id;
      this.broadcastHud(true);
      if (openOnArrival) {
        this.callbacks.onInspectZone(zone.id);
      }
      return;
    }

    // Instant smooth fast-travel to entrance + open modal for zero-friction HUD UX
    this.player.pos = { ...entranceWorld };
    this.player.path = [];
    this.player.isMoving = false;
    this.player.pendingZoneInteraction = null;
    this.camera.snapTo(this.player.pos);
    this.updateProximity();
    this.renderSingleFrame(0);
    this.broadcastHud(true);

    if (openOnArrival) {
      this.callbacks.onInspectZone(zone.id);
    }
  }

  public inspectNearby(): void {
    if (this.nearbyZoneId) {
      this.callbacks.onInspectZone(this.nearbyZoneId);
    }
  }

  public destroy(): void {
    this.loop.destroy();
    this.input.destroy();
  }

  private handleCanvasClick(screenPos: Vector2): void {
    const worldPos = this.camera.screenToWorld(screenPos.x, screenPos.y);
    const clickedZone = this.hitTestZone(worldPos);

    if (clickedZone) {
      const entranceWorld = this.pathfinder.tileToWorldCenter(clickedZone.entrance);
      const dist = Math.hypot(
        entranceWorld.x - this.player.pos.x,
        entranceWorld.y - this.player.pos.y,
      );

      if (dist <= this.interactRadius) {
        this.player.path = [];
        this.player.pendingZoneInteraction = null;
        this.callbacks.onInspectZone(clickedZone.id);
        return;
      }

      const path = this.pathfinder.findPath(this.player.pos, entranceWorld);
      this.player.path = path;
      this.player.pendingZoneInteraction = clickedZone.id;
      this.broadcastHud(true);
      return;
    }

    // Walk to clicked ground tile
    const path = this.pathfinder.findPath(this.player.pos, worldPos);
    if (path.length > 0) {
      this.player.path = path;
      this.player.pendingZoneInteraction = null;
      this.broadcastHud(true);
    }
  }

  private handleCanvasMove(screenPos: Vector2 | null): void {
    if (!screenPos) {
      if (this.hoveredZoneId !== null) {
        this.hoveredZoneId = null;
        this.canvas.style.cursor = "default";
        this.broadcastHud(true);
      }
      return;
    }

    const worldPos = this.camera.screenToWorld(screenPos.x, screenPos.y);
    const zone = this.hitTestZone(worldPos);
    const nextHover = zone?.id ?? null;

    if (nextHover !== this.hoveredZoneId) {
      this.hoveredZoneId = nextHover;
      this.canvas.style.cursor = nextHover ? "pointer" : "crosshair";
      this.broadcastHud(true);
    }
  }

  private hitTestZone(worldPos: Vector2): MapZoneConfig | null {
    const ts = WORLD_CONFIG.tileSize;
    for (const zone of this.zones) {
      const x = zone.footprint.col * ts;
      const y = zone.footprint.row * ts;
      const w = zone.footprint.cols * ts;
      const h = zone.footprint.rows * ts;

      const inBuilding =
        worldPos.x >= x - 6 &&
        worldPos.x <= x + w + 6 &&
        worldPos.y >= y - 6 &&
        worldPos.y <= y + h + 6;

      const ex = (zone.entrance.col + 0.5) * ts;
      const ey = (zone.entrance.row + 0.5) * ts;
      const inEntrance = Math.hypot(worldPos.x - ex, worldPos.y - ey) <= 28;

      if (inBuilding || inEntrance) {
        return zone;
      }
    }
    return null;
  }

  private tick(dt: number, elapsed: number): void {
    const manualDir = this.input.getMovementVector();
    const hasManualInput = manualDir.x !== 0 || manualDir.y !== 0;

    if (hasManualInput) {
      // Manual WASD input cancels auto-walk immediately
      this.player.path = [];
      this.player.pendingZoneInteraction = null;
      this.moveWithSlideCollision(manualDir.x * this.moveSpeed * dt, manualDir.y * this.moveSpeed * dt);
      this.player.facing = { ...manualDir };
      this.player.isMoving = true;
      this.player.walkPhase += dt;
    } else if (this.player.path.length > 0) {
      this.stepAlongPath(dt);
    } else {
      this.player.isMoving = false;
    }

    this.camera.follow(this.player.pos, dt);
    const prevNearby = this.nearbyZoneId;
    this.updateProximity();

    this.renderSingleFrame(elapsed);

    // Throttle React HUD broadcasts to ~15 Hz unless proximity state changes
    if (prevNearby !== this.nearbyZoneId || elapsed - this.lastHudBroadcast > 0.066) {
      this.lastHudBroadcast = elapsed;
      this.broadcastHud(false);
    }
  }

  private stepAlongPath(dt: number): void {
    let remainingDist = this.moveSpeed * dt;
    this.player.isMoving = true;
    this.player.walkPhase += dt;

    while (remainingDist > 0 && this.player.path.length > 0) {
      const target = this.player.path[0];
      const dx = target.x - this.player.pos.x;
      const dy = target.y - this.player.pos.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= remainingDist) {
        this.player.pos.x = target.x;
        this.player.pos.y = target.y;
        remainingDist -= dist;
        this.player.path.shift();
      } else {
        const nx = dx / dist;
        const ny = dy / dist;
        this.player.pos.x += nx * remainingDist;
        this.player.pos.y += ny * remainingDist;
        this.player.facing = { x: nx, y: ny };
        remainingDist = 0;
      }
    }

    if (this.player.path.length === 0) {
      this.player.isMoving = false;
      const pending = this.player.pendingZoneInteraction;
      this.player.pendingZoneInteraction = null;
      if (pending) {
        this.nearbyZoneId = pending;
        this.broadcastHud(true);
        this.callbacks.onInspectZone(pending);
      }
    }
  }

  private moveWithSlideCollision(dx: number, dy: number): void {
    const nextX = this.player.pos.x + dx;
    if (this.pathfinder.isWalkableWorld(nextX, this.player.pos.y)) {
      this.player.pos.x = nextX;
    }
    const nextY = this.player.pos.y + dy;
    if (this.pathfinder.isWalkableWorld(this.player.pos.x, nextY)) {
      this.player.pos.y = nextY;
    }
  }

  private updateProximity(): void {
    let closest: ZoneId | null = null;
    let minDist = this.interactRadius;

    for (const zone of this.zones) {
      const entrance = this.pathfinder.tileToWorldCenter(zone.entrance);
      const dist = Math.hypot(
        entrance.x - this.player.pos.x,
        entrance.y - this.player.pos.y,
      );
      if (dist <= minDist) {
        minDist = dist;
        closest = zone.id;
      }
    }
    this.nearbyZoneId = closest;
  }

  private renderSingleFrame(elapsed: number): void {
    this.renderer.render(
      this.ctx,
      this.camera,
      this.player,
      this.nearbyZoneId,
      this.hoveredZoneId,
      elapsed,
    );
  }

  private broadcastHud(force: boolean): void {
    if (!force && !this.loop.isRunning()) return;
    this.callbacks.onHudUpdate({
      playerNormalized: {
        x: this.player.pos.x / WORLD_CONFIG.width,
        y: this.player.pos.y / WORLD_CONFIG.height,
      },
      nearbyZoneId: this.nearbyZoneId,
      hoveredZoneId: this.hoveredZoneId,
      isAutoWalking: this.player.path.length > 0,
      isPaused: !this.loop.isRunning(),
    });
  }
}
