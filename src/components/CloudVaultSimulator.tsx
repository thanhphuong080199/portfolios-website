"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Flame, ShieldCheck } from "lucide-react";
import type { LoadTestRow } from "@/data/portfolio";

type SimMode = "before" | "after";

interface Packet {
  lane: "quote-in" | "rating-call" | "callback-deadlock" | "response-ok" | "probe";
  progress: number;
  speed: number;
  failed?: boolean;
}

interface CloudVaultSimulatorProps {
  loadTestRows?: LoadTestRow[];
}

/**
 * Interactive Before/After Quote API Deadlock & Kubernetes Probe Isolation simulator.
 * Reads verified telemetry from portfolio.ts so updating baseline numbers updates
 * both the Classic CV table and this live topology automatically.
 */
export function CloudVaultSimulator({ loadTestRows }: CloudVaultSimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [simMode, setSimMode] = useState<SimMode>("before");
  const [spikeActive, setSpikeActive] = useState(false);
  const [liveStats, setLiveStats] = useState({
    tomcatBusy: 200,
    tomcatMax: 200,
    probeStatus: "TIMEOUT (:8080)",
    restarts: 0,
  });

  const modeRef = useRef<SimMode>(simMode);
  const spikeUntilRef = useRef<number>(0);
  const restartsRef = useRef<number>(0);
  modeRef.current = simMode;

  const baselineRow = loadTestRows?.[0];
  const afterRow = loadTestRows?.[1];

  const handleModeChange = (next: SimMode) => {
    setSimMode(next);
    restartsRef.current = 0;
    setLiveStats({
      tomcatBusy: next === "before" ? 200 : 68,
      tomcatMax: 200,
      probeStatus: next === "before" ? "STARVED (:8080)" : "200 OK (:9090)",
      restarts: 0,
    });
  };

  const triggerSpike = () => {
    spikeUntilRef.current = performance.now() + 4500;
    setSpikeActive(true);
    window.setTimeout(() => {
      if (performance.now() >= spikeUntilRef.current - 50) {
        setSpikeActive(false);
      }
    }, 4550);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number | null = null;
    let lastTime = performance.now();
    let spawnAcc = 0;
    let probeAcc = 0;
    let restartFlash = 0;
    let statsSyncAcc = 0;
    let packets: Packet[] = [];

    const setupSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();
    const ro = new ResizeObserver(setupSize);
    ro.observe(canvas);

    const drawBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      title: string,
      subtitle: string,
      border: string,
      fill: string,
    ) => {
      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f2f5ee";
      ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillText(title, x + w / 2, y + 20);

      ctx.fillStyle = "#9fb09b";
      ctx.font = "500 10px system-ui, -apple-system, sans-serif";
      ctx.fillText(subtitle, x + w / 2, y + 36);
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const isBefore = modeRef.current === "before";
      const spiking = now < spikeUntilRef.current;

      // Spawn request traffic & K8s liveness probes
      const spawnInterval = spiking ? 0.12 : 0.34;
      spawnAcc += dt;
      if (spawnAcc >= spawnInterval) {
        spawnAcc = 0;
        packets.push({
          lane: "quote-in",
          progress: 0,
          speed: isBefore ? 0.72 : 1.15,
        });
      }

      probeAcc += dt;
      if (probeAcc >= 1.15) {
        probeAcc = 0;
        packets.push({
          lane: "probe",
          progress: 0,
          speed: 0.95,
          failed: isBefore,
        });
      }

      // Advance packets
      const nextPackets: Packet[] = [];
      for (const p of packets) {
        p.progress += p.speed * dt;
        if (p.progress < 1) {
          nextPackets.push(p);
          continue;
        }

        if (p.lane === "quote-in") {
          nextPackets.push({
            lane: "rating-call",
            progress: 0,
            speed: isBefore ? 0.65 : 1.35,
          });
        } else if (p.lane === "rating-call") {
          if (isBefore) {
            // Rating calls back into the exact same saturated Tomcat pool -> deadlock!
            nextPackets.push({
              lane: "callback-deadlock",
              progress: 0,
              speed: 0.55,
              failed: true,
            });
          } else {
            nextPackets.push({
              lane: "response-ok",
              progress: 0,
              speed: 1.4,
            });
          }
        } else if (p.lane === "probe" && p.failed) {
          restartsRef.current += 1;
          restartFlash = 1;
        }
      }
      packets = nextPackets.slice(-48);
      restartFlash = Math.max(0, restartFlash - dt * 1.9);

      // Layout coordinates
      const padX = Math.max(18, w * 0.04);
      const boxW = Math.min(144, w * 0.23);
      const partnerX = padX;
      const podX = w / 2 - boxW / 2 - 8;
      const podW = boxW + 24;
      const ratingX = w - padX - boxW;

      const mainY = 26;
      const mainH = 92;
      const actuatorY = 136;
      const actuatorH = 48;

      // Clear canvas
      ctx.fillStyle = "#0b100b";
      ctx.fillRect(0, 0, w, h);

      // Subtle grid lines
      ctx.strokeStyle = "rgba(176, 190, 172, 0.05)";
      ctx.lineWidth = 1;
      for (let gx = 24; gx < w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      // Connector wires
      ctx.save();
      // Partner -> Quote Pod
      ctx.strokeStyle = "rgba(200, 242, 132, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(partnerX + boxW, mainY + 42);
      ctx.lineTo(podX, mainY + 42);
      ctx.stroke();

      // Quote Pod -> Rating Service
      ctx.strokeStyle = isBefore ? "rgba(248, 113, 113, 0.35)" : "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.moveTo(podX + podW, mainY + 34);
      ctx.lineTo(ratingX, mainY + 34);
      ctx.stroke();

      // Return / Callback wire
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = isBefore ? "rgba(248, 113, 113, 0.65)" : "rgba(200, 242, 132, 0.45)";
      ctx.beginPath();
      ctx.moveTo(ratingX, mainY + 62);
      ctx.lineTo(podX + podW, mainY + 62);
      ctx.stroke();
      ctx.setLineDash([]);

      // K8s Probe wire
      const probeStartX = partnerX + boxW / 2;
      const probeStartY = actuatorY + 24;
      ctx.strokeStyle = isBefore ? "rgba(248, 113, 113, 0.5)" : "rgba(56, 189, 248, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(probeStartX + 46, probeStartY);
      if (isBefore) {
        // Shared port: K8s hits :8080 app pool directly
        ctx.lineTo(podX + podW * 0.28, probeStartY);
        ctx.lineTo(podX + podW * 0.28, mainY + mainH);
      } else {
        // Isolated port: K8s hits :8081 Actuator management pool
        ctx.lineTo(podX, probeStartY);
      }
      ctx.stroke();
      ctx.restore();

      // Nodes
      drawBox(
        partnerX,
        mainY + 14,
        boxW,
        56,
        "PARTNER TRAFFIC",
        spiking ? "SPIKE: ~90 req/s" : "Quote API Calls",
        spiking ? "#fbbf24" : "rgba(200, 242, 132, 0.4)",
        "#131c13",
      );

      const podBorder =
        restartFlash > 0.1
          ? "#f87171"
          : isBefore
            ? "rgba(248, 113, 113, 0.72)"
            : "rgba(200, 242, 132, 0.6)";
      const podFill =
        restartFlash > 0.1
          ? "rgba(248, 113, 113, 0.22)"
          : isBefore
            ? "#1e1414"
            : "#131d14";

      drawBox(
        podX,
        mainY,
        podW,
        mainH,
        restartFlash > 0.2 ? "POD RESTARTING!" : "QUOTE API (:8080)",
        isBefore ? "Tomcat Pool: DEADLOCKED" : "Direct Payload + Cache",
        podBorder,
        podFill,
      );

      // Tomcat thread pool slots inside Quote API pod (scaled to real 200 http-nio pool)
      const busySlots = isBefore ? 12 : spiking ? 12 : 4;
      const busyThreads = isBefore ? 200 : spiking ? 200 : 68;
      const slotGap = 3;
      const totalBarW = podW - 24;
      const slotW = (totalBarW - slotGap * 11) / 12;
      for (let i = 0; i < 12; i++) {
        const sx = podX + 12 + i * (slotW + slotGap);
        const sy = mainY + 54;
        ctx.fillStyle =
          i < busySlots
            ? isBefore
              ? "#f87171"
              : spiking
                ? "#fbbf24"
                : "#c8f284"
            : "rgba(255,255,255,0.08)";
        ctx.fillRect(sx, sy, slotW, 13);
      }
      ctx.fillStyle = "#9fb09b";
      ctx.font = "600 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        `HTTP-NIO THREADS: ${busyThreads}/200`,
        podX + podW / 2,
        mainY + 80,
      );

      drawBox(
        ratingX,
        mainY + 8,
        boxW,
        74,
        "RATING + DATA",
        isBefore ? "Callback + Full Scan" : "Indexed DB + Flag Cache",
        isBefore ? "rgba(251, 191, 36, 0.55)" : "rgba(56, 189, 248, 0.55)",
        "#131a1d",
      );

      // K8s Liveness Probe Box (bottom-left)
      drawBox(
        partnerX,
        actuatorY,
        boxW,
        actuatorH,
        "K8S PROBES",
        isBefore ? "Hitting App :8080" : "Isolated to :9090",
        isBefore ? "#f87171" : "#38bdf8",
        "#121820",
      );

      // Spring Actuator Management Port (bottom-center)
      drawBox(
        podX,
        actuatorY,
        podW,
        actuatorH,
        "ACTUATOR (:9090)",
        isBefore ? "Not Configured (Unused)" : "Dedicated Pool · 0/40 Restarts",
        isBefore ? "rgba(255,255,255,0.14)" : "#38bdf8",
        isBefore ? "rgba(255,255,255,0.02)" : "rgba(56, 189, 248, 0.12)",
      );

      // Render moving packets
      for (const p of packets) {
        let px = 0;
        let py = 0;
        let color = "#c8f284";

        if (p.lane === "quote-in") {
          px = partnerX + boxW + (podX - (partnerX + boxW)) * p.progress;
          py = mainY + 42;
          color = spiking ? "#fbbf24" : "#c8f284";
        } else if (p.lane === "rating-call") {
          px = podX + podW + (ratingX - (podX + podW)) * p.progress;
          py = mainY + 34;
          color = isBefore ? "#fbbf24" : "#38bdf8";
        } else if (p.lane === "callback-deadlock") {
          px = ratingX - (ratingX - (podX + podW)) * p.progress;
          py = mainY + 62;
          color = "#f87171";
        } else if (p.lane === "response-ok") {
          px = ratingX - (ratingX - (podX + podW)) * p.progress;
          py = mainY + 62;
          color = "#c8f284";
        } else if (p.lane === "probe") {
          color = isBefore ? "#f87171" : "#38bdf8";
          if (isBefore) {
            const bendX = podX + podW * 0.28;
            if (p.progress < 0.65) {
              const t = p.progress / 0.65;
              px = partnerX + boxW + (bendX - (partnerX + boxW)) * t;
              py = probeStartY;
            } else {
              const t = (p.progress - 0.65) / 0.35;
              px = bendX;
              py = probeStartY - (probeStartY - (mainY + mainH)) * t;
            }
          } else {
            px = partnerX + boxW + (podX - (partnerX + boxW)) * p.progress;
            py = probeStartY;
          }
        }

        ctx.save();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      statsSyncAcc += dt;
      if (statsSyncAcc >= 0.2) {
        statsSyncAcc = 0;
        setLiveStats({
          tomcatBusy: busyThreads,
          tomcatMax: 200,
          probeStatus: isBefore ? "TIMEOUT (:8080)" : "HEALTHY (:9090)",
          restarts: restartsRef.current,
        });
      }

      if (!document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (rafId !== null || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    startLoop();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopLoop();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const displayError =
    simMode === "before" ? (baselineRow?.errorRate ?? "57.7%") : (afterRow?.errorRate ?? "0%");
  const displayP95 =
    simMode === "before" ? (baselineRow?.p95Latency ?? "71 s") : (afterRow?.p95Latency ?? "529 ms");
  const displayThroughput =
    simMode === "before"
      ? `${baselineRow?.throughput ?? "13.13 req/s"} (${baselineRow?.requests ?? "9,000"})`
      : `${afterRow?.throughput ?? "59.92 req/s"} (138.5k ok)`;

  return (
    <div className={`sim-card ${simMode === "before" ? "sim-danger" : "sim-healthy"}`}>
      <div className="sim-header">
        <div>
          <span className="sim-eyebrow">
            <Activity size={12} aria-hidden="true" />
            INTERACTIVE ARCHITECTURE SIMULATOR · BEFORE VS AFTER FIX
          </span>
          <p className="sim-caption">
            Toggle between the original Tomcat callback deadlock and the isolated Actuator fix, then trigger a traffic spike.
          </p>
        </div>

        <div className="sim-controls">
          <div className="sim-segmented" role="group" aria-label="Simulation architecture mode">
            <button
              type="button"
              className={`sim-seg-btn ${simMode === "before" ? "is-before" : ""}`}
              onClick={() => handleModeChange("before")}
            >
              <AlertTriangle size={13} aria-hidden="true" />
              Before Fix
            </button>
            <button
              type="button"
              className={`sim-seg-btn ${simMode === "after" ? "is-after" : ""}`}
              onClick={() => handleModeChange("after")}
            >
              <ShieldCheck size={13} aria-hidden="true" />
              After Fix
            </button>
          </div>

          <button
            type="button"
            className={`mini-toggle ${spikeActive ? "is-on" : ""}`}
            onClick={triggerSpike}
          >
            <Flame size={12} aria-hidden="true" />
            {spikeActive ? "Spiking..." : "Trigger Load Spike"}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="sim-canvas"
        aria-label="Live Quote API and Kubernetes health probe topology simulator"
      />

      <div className="sim-telemetry-bar">
        <div className="sim-stat">
          <span>ERROR RATE</span>
          <strong className={simMode === "before" ? "metric-bad" : "metric-good"}>
            {displayError}
          </strong>
        </div>
        <div className="sim-stat">
          <span>P95 LATENCY</span>
          <strong className={simMode === "before" ? "metric-bad" : "metric-good"}>
            {displayP95}
          </strong>
        </div>
        <div className="sim-stat">
          <span>K8S PROBE</span>
          <strong className={simMode === "before" ? "metric-bad" : "metric-good"}>
            {liveStats.probeStatus}
          </strong>
        </div>
        <div className="sim-stat">
          <span>UAT POD RESTARTS</span>
          <strong className={simMode === "before" ? "metric-bad" : "metric-good"}>
            {simMode === "before"
              ? `8 / 2 pods (${liveStats.restarts} sim)`
              : "0 / 40 pods"}
          </strong>
        </div>
        <div className="sim-stat">
          <span>THROUGHPUT</span>
          <strong>
            {simMode === "after" && <CheckCircle2 size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} aria-hidden="true" />}
            {displayThroughput}
          </strong>
        </div>
      </div>
    </div>
  );
}
