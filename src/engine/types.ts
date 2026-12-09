import type { ZoneId } from "@/data/portfolio";

export interface Vector2 {
  x: number;
  y: number;
}

export interface GridTile {
  col: number;
  row: number;
}

export interface PlayerState {
  pos: Vector2;
  facing: Vector2;
  walkPhase: number;
  isMoving: boolean;
  path: Vector2[];
  pendingZoneInteraction: ZoneId | null;
}

export interface EngineHudSnapshot {
  playerNormalized: Vector2;
  nearbyZoneId: ZoneId | null;
  hoveredZoneId: ZoneId | null;
  isAutoWalking: boolean;
  isPaused: boolean;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: EngineHudSnapshot) => void;
  onInspectZone: (zoneId: ZoneId) => void;
}
