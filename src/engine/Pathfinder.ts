import type { MapZoneConfig } from "@/data/portfolio";
import type { GridTile, Vector2 } from "./types";

interface AStarNode {
  col: number;
  row: number;
  g: number;
  f: number;
  parent: AStarNode | null;
}

const DIRECTIONS: readonly { dc: number; dr: number; cost: number }[] = [
  { dc: 1, dr: 0, cost: 1 },
  { dc: -1, dr: 0, cost: 1 },
  { dc: 0, dr: 1, cost: 1 },
  { dc: 0, dr: -1, cost: 1 },
  { dc: 1, dr: 1, cost: 1.414 },
  { dc: -1, dr: 1, cost: 1.414 },
  { dc: 1, dr: -1, cost: 1.414 },
  { dc: -1, dr: -1, cost: 1.414 },
];

/**
 * Grid-based A* pathfinder with diagonal corner-cutting prevention.
 * Keeps character movement crisp around building footprints during Click-to-Walk.
 */
export class Pathfinder {
  private readonly blocked: Uint8Array;

  constructor(
    private readonly cols: number,
    private readonly rows: number,
    private readonly tileSize: number,
    zones: MapZoneConfig[],
  ) {
    this.blocked = new Uint8Array(cols * rows);
    for (const zone of zones) {
      if (!zone.solid) continue;
      const { col, row, cols: w, rows: h } = zone.footprint;
      for (let r = row; r < row + h; r++) {
        for (let c = col; c < col + w; c++) {
          if (this.inBounds(c, r)) {
            this.blocked[r * this.cols + c] = 1;
          }
        }
      }
    }
  }

  public isWalkableTile(col: number, row: number): boolean {
    if (!this.inBounds(col, row)) return false;
    return this.blocked[row * this.cols + col] === 0;
  }

  public isWalkableWorld(x: number, y: number, radius = 12): boolean {
    const samples: Vector2[] = [
      { x, y },
      { x: x - radius, y: y - radius },
      { x: x + radius, y: y - radius },
      { x: x - radius, y: y + radius },
      { x: x + radius, y: y + radius },
    ];
    for (const pt of samples) {
      const tile = this.worldToTile(pt.x, pt.y);
      if (!this.isWalkableTile(tile.col, tile.row)) return false;
    }
    return true;
  }

  public worldToTile(x: number, y: number): GridTile {
    return {
      col: Math.floor(x / this.tileSize),
      row: Math.floor(y / this.tileSize),
    };
  }

  public tileToWorldCenter(tile: GridTile): Vector2 {
    return {
      x: (tile.col + 0.5) * this.tileSize,
      y: (tile.row + 0.5) * this.tileSize,
    };
  }

  public findPath(startWorld: Vector2, goalWorld: Vector2): Vector2[] {
    const start = this.nearestWalkable(this.worldToTile(startWorld.x, startWorld.y));
    const goal = this.nearestWalkable(this.worldToTile(goalWorld.x, goalWorld.y));

    if (!start || !goal) return [];
    if (start.col === goal.col && start.row === goal.row) {
      return [this.tileToWorldCenter(goal)];
    }

    const key = (c: number, r: number) => r * this.cols + c;
    const open: AStarNode[] = [
      {
        col: start.col,
        row: start.row,
        g: 0,
        f: this.heuristic(start.col, start.row, goal.col, goal.row),
        parent: null,
      },
    ];
    const gScore = new Map<number, number>([[key(start.col, start.row), 0]]);
    const closed = new Set<number>();

    while (open.length > 0) {
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[bestIdx].f) bestIdx = i;
      }
      const current = open.splice(bestIdx, 1)[0];
      const currentKey = key(current.col, current.row);

      if (current.col === goal.col && current.row === goal.row) {
        const tiles: GridTile[] = [];
        let node: AStarNode | null = current;
        while (node) {
          tiles.push({ col: node.col, row: node.row });
          node = node.parent;
        }
        tiles.reverse();
        // Omit starting tile so avatar doesn't backtrack to tile center
        return tiles.slice(1).map((tile) => this.tileToWorldCenter(tile));
      }

      if (closed.has(currentKey)) continue;
      closed.add(currentKey);

      for (const dir of DIRECTIONS) {
        const nc = current.col + dir.dc;
        const nr = current.row + dir.dr;
        if (!this.isWalkableTile(nc, nr)) continue;

        // Prevent squeezing diagonally through building corners
        if (dir.dc !== 0 && dir.dr !== 0) {
          if (
            !this.isWalkableTile(current.col + dir.dc, current.row) ||
            !this.isWalkableTile(current.col, current.row + dir.dr)
          ) {
            continue;
          }
        }

        const nKey = key(nc, nr);
        if (closed.has(nKey)) continue;

        const tentativeG = current.g + dir.cost;
        const prevG = gScore.get(nKey);
        if (prevG === undefined || tentativeG < prevG) {
          gScore.set(nKey, tentativeG);
          open.push({
            col: nc,
            row: nr,
            g: tentativeG,
            f: tentativeG + this.heuristic(nc, nr, goal.col, goal.row),
            parent: current,
          });
        }
      }
    }

    return [];
  }

  private nearestWalkable(tile: GridTile): GridTile | null {
    const clampedCol = Math.min(Math.max(tile.col, 1), this.cols - 2);
    const clampedRow = Math.min(Math.max(tile.row, 1), this.rows - 2);
    if (this.isWalkableTile(clampedCol, clampedRow)) {
      return { col: clampedCol, row: clampedRow };
    }

    for (let radius = 1; radius <= 8; radius++) {
      for (let dr = -radius; dr <= radius; dr++) {
        for (let dc = -radius; dc <= radius; dc++) {
          if (Math.abs(dr) !== radius && Math.abs(dc) !== radius) continue;
          const c = clampedCol + dc;
          const r = clampedRow + dr;
          if (this.isWalkableTile(c, r)) return { col: c, row: r };
        }
      }
    }
    return null;
  }

  private heuristic(c1: number, r1: number, c2: number, r2: number): number {
    const dx = Math.abs(c1 - c2);
    const dy = Math.abs(r1 - r2);
    return dx + dy + (1.414 - 2) * Math.min(dx, dy);
  }

  private inBounds(col: number, row: number): boolean {
    return col >= 1 && col < this.cols - 1 && row >= 1 && row < this.rows - 1;
  }
}
