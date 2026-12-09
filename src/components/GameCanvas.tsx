"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { portfolioData, type ZoneId } from "@/data/portfolio";
import { TechDistrictEngine } from "@/engine/TechDistrictEngine";
import type { EngineHudSnapshot } from "@/engine/types";

export interface GameCanvasHandle {
  fastTravelTo: (zoneId: ZoneId, openOnArrival?: boolean) => void;
  inspectNearby: () => void;
}

interface GameCanvasProps {
  paused: boolean;
  onHudUpdate: (snapshot: EngineHudSnapshot) => void;
  onInspectZone: (zoneId: ZoneId) => void;
}

export const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(
  function GameCanvas({ paused, onHudUpdate, onInspectZone }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const engineRef = useRef<TechDistrictEngine | null>(null);

    const hudCallbackRef = useRef(onHudUpdate);
    const inspectCallbackRef = useRef(onInspectZone);
    hudCallbackRef.current = onHudUpdate;
    inspectCallbackRef.current = onInspectZone;

    useImperativeHandle(
      ref,
      () => ({
        fastTravelTo(zoneId: ZoneId, openOnArrival = true) {
          engineRef.current?.fastTravelTo(zoneId, openOnArrival);
        },
        inspectNearby() {
          engineRef.current?.inspectNearby();
        },
      }),
      [],
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const engine = new TechDistrictEngine(canvas, portfolioData.zones, {
        onHudUpdate: (snapshot) => hudCallbackRef.current(snapshot),
        onInspectZone: (zoneId) => inspectCallbackRef.current(zoneId),
      });
      engineRef.current = engine;

      const resizeObserver = new ResizeObserver(() => engine.resize());
      resizeObserver.observe(canvas);

      return () => {
        resizeObserver.disconnect();
        engine.destroy();
        engineRef.current = null;
      };
    }, []);

    useEffect(() => {
      const engine = engineRef.current;
      if (!engine) return;

      const syncPlayback = () => {
        if (paused || document.hidden) {
          engine.pause();
        } else {
          engine.resume();
        }
      };

      syncPlayback();
      document.addEventListener("visibilitychange", syncPlayback);
      return () => {
        document.removeEventListener("visibilitychange", syncPlayback);
      };
    }, [paused]);

    return (
      <canvas
        ref={canvasRef}
        className="game-canvas"
        aria-label="Interactive 2D Tech District portfolio map"
      />
    );
  },
);
