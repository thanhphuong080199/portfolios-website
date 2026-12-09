"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { portfolioData, WORLD_CONFIG, type ZoneId } from "@/data/portfolio";
import type { EngineHudSnapshot } from "@/engine/types";
import { ClassicView } from "./ClassicView";
import { GameCanvas, type GameCanvasHandle } from "./GameCanvas";
import { HudOverlay } from "./HudOverlay";
import { MobileDistrictView } from "./MobileDistrictView";
import { ZoneModal } from "./ZoneModal";

type ViewMode = "game" | "classic";

const INITIAL_HUD: EngineHudSnapshot = {
  playerNormalized: {
    x: (WORLD_CONFIG.spawnTile.col + 0.5) / WORLD_CONFIG.cols,
    y: (WORLD_CONFIG.spawnTile.row + 0.5) / WORLD_CONFIG.rows,
  },
  nearbyZoneId: "central-plaza",
  hoveredZoneId: null,
  isAutoWalking: false,
  isPaused: false,
};

export function PortfolioShell() {
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<ViewMode>("classic");
  const [isMobile, setIsMobile] = useState(false);
  const [activeZoneId, setActiveZoneId] = useState<ZoneId | null>(null);
  const [hud, setHud] = useState<EngineHudSnapshot>(INITIAL_HUD);
  const [pendingPrint, setPendingPrint] = useState(false);

  const gameCanvasRef = useRef<GameCanvasHandle | null>(null);

  // Determine initial mode strictly BEFORE mounting GameCanvas so ?mode=classic
  // bypasses 2D engine initialization completely.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedClassic = params.get("mode") === "classic";
    setMode(requestedClassic ? "classic" : "game");

    const mq = window.matchMedia("(max-width: 767px)");
    const updateMobile = () => setIsMobile(mq.matches);
    updateMobile();
    mq.addEventListener("change", updateMobile);
    setHydrated(true);

    return () => mq.removeEventListener("change", updateMobile);
  }, []);

  const syncUrlMode = useCallback((nextMode: ViewMode) => {
    const url = new URL(window.location.href);
    if (nextMode === "classic") {
      url.searchParams.set("mode", "classic");
    } else {
      url.searchParams.delete("mode");
    }
    window.history.replaceState({}, "", url.toString());
  }, []);

  const switchToClassic = useCallback(() => {
    setActiveZoneId(null);
    setMode("classic");
    syncUrlMode("classic");
  }, [syncUrlMode]);

  const switchToGame = useCallback(() => {
    setMode("game");
    syncUrlMode("game");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [syncUrlMode]);

  const handleDownloadPdf = useCallback(() => {
    const staticPdf = portfolioData.profile.cvPdfPath;
    if (staticPdf) {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
      const link = document.createElement("a");
      link.href = `${basePath}${staticPdf}`;
      link.download = "Phillip-Le-CV.pdf";
      link.click();
      return;
    }

    // Fallback until updated PDF is placed in /public/cv/:
    // Switch cleanly to print-optimized Classic CV and open Print-to-PDF dialog.
    if (mode !== "classic") {
      setActiveZoneId(null);
      setMode("classic");
      syncUrlMode("classic");
      setPendingPrint(true);
    } else {
      window.print();
    }
  }, [mode, syncUrlMode]);

  useEffect(() => {
    if (!pendingPrint || mode !== "classic") return;
    const timer = window.setTimeout(() => {
      setPendingPrint(false);
      window.print();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [pendingPrint, mode]);

  const handleFastTravel = useCallback((zoneId: ZoneId) => {
    setActiveZoneId(null);
    gameCanvasRef.current?.fastTravelTo(zoneId, true);
  }, []);

  const handleOpenContact = useCallback(() => {
    if (mode === "game" && !isMobile) {
      gameCanvasRef.current?.fastTravelTo("career-comms-hub", true);
    } else {
      setActiveZoneId("career-comms-hub");
    }
  }, [isMobile, mode]);

  // Pre-hydration SSR shell renders lightweight Classic CV so crawlers & instant first paint are fast
  if (!hydrated || mode === "classic") {
    return (
      <ClassicView
        onSwitchToGame={switchToGame}
        onDownloadPdf={handleDownloadPdf}
      />
    );
  }

  return (
    <div className="game-viewport">
      {isMobile ? (
        <MobileDistrictView
          onSelectZone={setActiveZoneId}
          onSwitchToClassic={switchToClassic}
          onDownloadPdf={handleDownloadPdf}
        />
      ) : (
        <>
          <GameCanvas
            ref={gameCanvasRef}
            paused={activeZoneId !== null}
            onHudUpdate={setHud}
            onInspectZone={setActiveZoneId}
          />
          <HudOverlay
            hud={hud}
            onSwitchToClassic={switchToClassic}
            onDownloadPdf={handleDownloadPdf}
            onOpenContact={handleOpenContact}
            onFastTravel={handleFastTravel}
            onInspectNearby={() => gameCanvasRef.current?.inspectNearby()}
          />
        </>
      )}

      <ZoneModal
        zoneId={activeZoneId}
        onClose={() => setActiveZoneId(null)}
        onDownloadPdf={handleDownloadPdf}
      />
    </div>
  );
}
