import type { MapZoneConfig, ZoneId } from "@/data/portfolio";
import type { Camera } from "./Camera";
import type { PlayerState, Vector2 } from "./types";

interface ConduitSegment {
  points: Vector2[];
  color: string;
  phaseOffset: number;
}

const PLANTER_TILES: readonly { col: number; row: number }[] = [
  { col: 15, row: 7 },
  { col: 29, row: 7 },
  { col: 15, row: 21 },
  { col: 29, row: 21 },
  { col: 17, row: 11 },
  { col: 27, row: 11 },
  { col: 17, row: 17 },
  { col: 27, row: 17 },
  { col: 3, row: 14 },
  { col: 41, row: 14 },
];

/**
 * Procedural top-down 2D architectural renderer for the Tech District.
 * Zero external image/spritesheet dependencies for instant cold load and razor-sharp HiDPI visuals.
 */
export class MapRenderer {
  private readonly conduits: ConduitSegment[];

  constructor(
    private readonly worldWidth: number,
    private readonly worldHeight: number,
    private readonly tileSize: number,
    private readonly zones: MapZoneConfig[],
  ) {
    const plazaCenter = { x: 22.5 * tileSize, y: 14 * tileSize };
    this.conduits = zones
      .filter((z) => z.id !== "central-plaza")
      .map((zone, idx) => {
        const ex = (zone.entrance.col + 0.5) * tileSize;
        const ey = (zone.entrance.row + 0.5) * tileSize;
        return {
          points: [
            plazaCenter,
            { x: ex, y: plazaCenter.y },
            { x: ex, y: ey },
          ],
          color: zone.accent,
          phaseOffset: idx * 0.27,
        };
      });
  }

  public render(
    ctx: CanvasRenderingContext2D,
    camera: Camera,
    player: PlayerState,
    nearbyZoneId: ZoneId | null,
    hoveredZoneId: ZoneId | null,
    elapsed: number,
  ): void {
    const { viewportWidth, viewportHeight } = camera;

    // 1. Deep dark slate backdrop
    ctx.fillStyle = "#0b0f0b";
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);

    ctx.save();
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

    this.drawGroundAndGrid(ctx);
    this.drawBoulevardsAndPlaza(ctx, elapsed);
    this.drawConduits(ctx, elapsed);
    this.drawPlanters(ctx);
    this.drawPathPreview(ctx, player, elapsed);

    for (const zone of this.zones) {
      this.drawZoneBuilding(
        ctx,
        zone,
        zone.id === nearbyZoneId,
        zone.id === hoveredZoneId,
        elapsed,
      );
    }

    this.drawPlayer(ctx, player, elapsed);

    if (nearbyZoneId) {
      const zone = this.zones.find((z) => z.id === nearbyZoneId);
      if (zone) {
        this.drawWorldInspectPrompt(ctx, zone, elapsed);
      }
    }

    ctx.restore();
  }

  private drawGroundAndGrid(ctx: CanvasRenderingContext2D): void {
    // District ground slab
    ctx.fillStyle = "#111711";
    this.roundRect(ctx, 20, 20, this.worldWidth - 40, this.worldHeight - 40, 22);
    ctx.fill();

    ctx.strokeStyle = "rgba(200, 242, 132, 0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle blueprint tile grid
    ctx.strokeStyle = "rgba(177, 189, 173, 0.045)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = this.tileSize; x < this.worldWidth; x += this.tileSize) {
      ctx.moveTo(x, 24);
      ctx.lineTo(x, this.worldHeight - 24);
    }
    for (let y = this.tileSize; y < this.worldHeight; y += this.tileSize) {
      ctx.moveTo(24, y);
      ctx.lineTo(this.worldWidth - 24, y);
    }
    ctx.stroke();
  }

  private drawBoulevardsAndPlaza(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const ts = this.tileSize;
    const centerX = 22.5 * ts;
    const centerY = 14 * ts;

    // Horizontal & vertical campus walkways
    ctx.fillStyle = "#182118";
    // Main east-west boulevard
    this.roundRect(ctx, 4 * ts, 12.2 * ts, 37 * ts, 3.6 * ts, 16);
    ctx.fill();
    // Main north-south boulevard
    this.roundRect(ctx, 20.5 * ts, 3.2 * ts, 4 * ts, 22.6 * ts, 16);
    ctx.fill();
    // Quadrant spurs to entrances
    this.roundRect(ctx, 8 * ts, 10 * ts, 3 * ts, 8 * ts, 12);
    ctx.fill();
    this.roundRect(ctx, 34 * ts, 10 * ts, 3 * ts, 8 * ts, 12);
    ctx.fill();

    // Central Plaza octagonal/circular courtyard apron
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4.7 * ts, 0, Math.PI * 2);
    ctx.fillStyle = "#1b251b";
    ctx.fill();
    ctx.strokeStyle = "rgba(200, 242, 132, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Decorative Tech Radar sweep on plaza floor
    for (const r of [2.5, 3.6, 4.4]) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, r * ts, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(200, 242, 132, 0.09)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const sweepAngle = (elapsed * 0.45) % (Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, 4.4 * ts, sweepAngle, sweepAngle + 0.42);
    ctx.closePath();
    const grad = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, 4.4 * ts);
    grad.addColorStop(0, "rgba(200, 242, 132, 0.14)");
    grad.addColorStop(1, "rgba(200, 242, 132, 0.0)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  private drawConduits(ctx: CanvasRenderingContext2D, elapsed: number): void {
    for (const conduit of this.conduits) {
      const [p0, p1, p2] = conduit.points;
      ctx.save();
      ctx.strokeStyle = `${conduit.color}30`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated traveling signal pulse along conduit
      const t = (elapsed * 0.22 + conduit.phaseOffset) % 1;
      const pulsePos = this.samplePolyline(conduit.points, t);
      ctx.fillStyle = conduit.color;
      ctx.shadowColor = conduit.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(pulsePos.x, pulsePos.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawPlanters(ctx: CanvasRenderingContext2D): void {
    const ts = this.tileSize;
    for (const p of PLANTER_TILES) {
      const cx = (p.col + 0.5) * ts;
      const cy = (p.row + 0.5) * ts;

      ctx.fillStyle = "#202b1f";
      this.roundRect(ctx, cx - 14, cy - 14, 28, 28, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(140, 154, 135, 0.2)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#2f5732";
      ctx.beginPath();
      ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#4d7f46";
      ctx.beginPath();
      ctx.arc(cx - 2.5, cy - 2.5, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPathPreview(ctx: CanvasRenderingContext2D, player: PlayerState, elapsed: number): void {
    if (player.path.length === 0) return;

    ctx.save();
    ctx.strokeStyle = "rgba(200, 242, 132, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -elapsed * 28;
    ctx.beginPath();
    ctx.moveTo(player.pos.x, player.pos.y);
    for (const wp of player.path) {
      ctx.lineTo(wp.x, wp.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const goal = player.path[player.path.length - 1];
    const pulse = 7 + Math.sin(elapsed * 5) * 2.5;
    ctx.strokeStyle = "#c8f284";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawZoneBuilding(
    ctx: CanvasRenderingContext2D,
    zone: MapZoneConfig,
    isNearby: boolean,
    isHovered: boolean,
    elapsed: number,
  ): void {
    const ts = this.tileSize;
    const x = zone.footprint.col * ts;
    const y = zone.footprint.row * ts;
    const w = zone.footprint.cols * ts;
    const h = zone.footprint.rows * ts;
    const ex = (zone.entrance.col + 0.5) * ts;
    const ey = (zone.entrance.row + 0.5) * ts;

    // Entrance interaction pad
    ctx.save();
    const padPulse = 0.5 + 0.5 * Math.sin(elapsed * 3.2);
    ctx.fillStyle = isNearby || isHovered ? `${zone.accent}35` : `${zone.accent}18`;
    ctx.strokeStyle = isNearby || isHovered ? zone.accent : `${zone.accent}66`;
    ctx.lineWidth = isNearby || isHovered ? 2 : 1.25;
    ctx.beginPath();
    ctx.arc(ex, ey, 16 + (isNearby ? padPulse * 3 : 0), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = zone.accent;
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft architectural ground shadow
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    this.roundRect(ctx, x + 8, y + 12, w, h, 14);
    ctx.fill();

    // Extruded building base (2.5D south facade)
    ctx.fillStyle = "#151c16";
    this.roundRect(ctx, x, y + 8, w, h, 14);
    ctx.fill();

    // Roof surface
    const roofGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    roofGrad.addColorStop(0, "#1f2a21");
    roofGrad.addColorStop(1, "#161f17");
    ctx.fillStyle = roofGrad;
    this.roundRect(ctx, x, y, w, h - 6, 14);
    ctx.fill();

    // Highlight border on hover or proximity
    ctx.strokeStyle = isHovered || isNearby ? zone.accent : `${zone.accent}52`;
    ctx.lineWidth = isHovered || isNearby ? 2.5 : 1.5;
    if (isHovered || isNearby) {
      ctx.shadowColor = `${zone.accent}66`;
      ctx.shadowBlur = 16;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Inner recessed roof courtyard panel
    ctx.fillStyle = "#121913";
    this.roundRect(ctx, x + 12, y + 12, w - 24, h - 30, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Bespoke animated motif per zone
    this.drawZoneRoofMotif(ctx, zone, x + w / 2, y + (h - 22) / 2 - 4, elapsed);

    // Building signage plaque
    ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f1f4ec";
    ctx.fillText(zone.name.toUpperCase(), x + w / 2, y + h - 32);

    ctx.font = "500 10px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = zone.accent;
    ctx.fillText(zone.subtitle, x + w / 2, y + h - 18);

    ctx.restore();
  }

  private drawZoneRoofMotif(
    ctx: CanvasRenderingContext2D,
    zone: MapZoneConfig,
    cx: number,
    cy: number,
    elapsed: number,
  ): void {
    ctx.save();
    ctx.strokeStyle = zone.accent;
    ctx.fillStyle = zone.accent;

    switch (zone.id) {
      case "central-plaza": {
        for (const r of [14, 26, 38]) {
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.9;
        const angle = elapsed * 1.1;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * 36, cy + Math.sin(angle) * 36);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "agri-spatial-tower": {
        // PostGIS topographic rings + radar sweep + spatial pins
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 62, 34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, cy, 40, 22, 0.2, 0, Math.PI * 2);
        ctx.stroke();

        // Radar sweep
        ctx.globalAlpha = 0.85;
        const a = elapsed * 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
        ctx.lineWidth = 2;
        ctx.stroke();

        // Spatial nodes
        const pins = [
          { dx: -44, dy: -12 },
          { dx: 36, dy: -18 },
          { dx: 24, dy: 20 },
          { dx: -22, dy: 16 },
        ];
        for (let i = 0; i < pins.length; i++) {
          const pulse = 3 + Math.sin(elapsed * 3 + i) * 1;
          ctx.beginPath();
          ctx.arc(cx + pins[i].dx, cy + pins[i].dy, pulse, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "insurtech-cloud-vault": {
        // Cloud server racks with blinking healthy probe LEDs
        const racks = [-56, -20, 16, 52];
        for (let i = 0; i < racks.length; i++) {
          const rx = cx + racks[i] - 14;
          const ry = cy - 28;
          ctx.globalAlpha = 0.2;
          ctx.fillStyle = "#38bdf8";
          this.roundRect(ctx, rx, ry, 28, 54, 5);
          ctx.fill();
          ctx.globalAlpha = 0.55;
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1;
          ctx.stroke();

          // Blinking status LEDs
          for (let row = 0; row < 4; row++) {
            const on = Math.sin(elapsed * 4 + i * 1.3 + row * 0.9) > -0.2;
            ctx.globalAlpha = on ? 0.95 : 0.2;
            ctx.fillStyle = row === 0 ? "#c8f284" : "#38bdf8";
            ctx.fillRect(rx + 6, ry + 8 + row * 11, 16, 4);
          }
        }
        break;
      }
      case "ai-sim-lab": {
        // Orbiting deterministic physics particles inside containment ring
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.stroke();

        const particles = [
          { r: 42, speed: 1.4, phase: 0, size: 5 },
          { r: 28, speed: -2.1, phase: 1.5, size: 4.5 },
          { r: 16, speed: 2.8, phase: 3.1, size: 3.5 },
        ];
        ctx.globalAlpha = 0.95;
        for (const pt of particles) {
          const px = cx + Math.cos(elapsed * pt.speed + pt.phase) * pt.r;
          const py = cy + Math.sin(elapsed * pt.speed + pt.phase) * pt.r;
          ctx.beginPath();
          ctx.arc(px, py, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "career-comms-hub": {
        // Expanding broadcast beacon waves
        for (let i = 0; i < 3; i++) {
          const wave = ((elapsed * 0.55 + i / 3) % 1);
          ctx.globalAlpha = (1 - wave) * 0.7;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, 10 + wave * 42, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }

    ctx.restore();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, player: PlayerState, elapsed: number): void {
    const { x, y } = player.pos;
    const bob = player.isMoving ? Math.sin(player.walkPhase * 12) * 2.5 : Math.sin(elapsed * 2.5) * 0.8;

    ctx.save();
    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(x, y + 11, 13, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle player locator ring
    ctx.strokeStyle = "rgba(200, 242, 132, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y + 4, 17, 0, Math.PI * 2);
    ctx.stroke();

    // Avatar torso / hoodie
    ctx.fillStyle = "#1d291d";
    ctx.strokeStyle = "#c8f284";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - bob, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Directional visor indicator
    const vx = x + player.facing.x * 5.5;
    const vy = y - bob + player.facing.y * 5.5;
    ctx.fillStyle = "#c8f284";
    ctx.beginPath();
    ctx.arc(vx, vy, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Subtle name tag below avatar
    ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f1f4ec";
    ctx.fillText("PHILLIP", x, y + 27);
    ctx.restore();
  }

  private drawWorldInspectPrompt(
    ctx: CanvasRenderingContext2D,
    zone: MapZoneConfig,
    elapsed: number,
  ): void {
    const ts = this.tileSize;
    const ex = (zone.entrance.col + 0.5) * ts;
    const ey = (zone.entrance.row + 0.5) * ts - 34 + Math.sin(elapsed * 4.5) * 2.5;
    const label = `[E] INSPECT ${zone.shortName.toUpperCase()}`;

    ctx.save();
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    const width = ctx.measureText(label).width + 22;
    const height = 26;

    ctx.fillStyle = "rgba(17, 22, 16, 0.94)";
    ctx.strokeStyle = zone.accent;
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, ex - width / 2, ey - height / 2, width, height, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = zone.accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, ex, ey + 0.5);
    ctx.restore();
  }

  private samplePolyline(points: Vector2[], t: number): Vector2 {
    let totalLen = 0;
    const segLens: number[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
      segLens.push(len);
      totalLen += len;
    }

    let dist = t * totalLen;
    for (let i = 0; i < segLens.length; i++) {
      if (dist <= segLens[i] || i === segLens.length - 1) {
        const localT = segLens[i] === 0 ? 0 : dist / segLens[i];
        return {
          x: points[i].x + (points[i + 1].x - points[i].x) * localT,
          y: points[i].y + (points[i + 1].y - points[i].y) * localT,
        };
      }
      dist -= segLens[i];
    }
    return points[0];
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
