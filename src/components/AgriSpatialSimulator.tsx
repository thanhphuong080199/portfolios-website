"use client";

import { useMemo, useState } from "react";
import { Compass, MapPin, SlidersHorizontal } from "lucide-react";

interface AgroRegion {
  id: string;
  name: string;
  soilType: string;
  coords: { x: number; y: number; lat: string; lng: string };
  polygon: string;
  baselineNpk: { n: number; p: number; k: number };
}

interface Formulation {
  id: string;
  name: string;
  n: number; // % nutrient per 100kg
  p: number;
  k: number;
  costPer100Kg: number;
}

const REGIONS: AgroRegion[] = [
  {
    id: "north-basin",
    name: "Highland Loam Basin",
    soilType: "Clay-Loam · Moderate P Deficit",
    coords: { x: 76, y: 54, lat: "33.89° N", lng: "5.54° W" },
    polygon: "18,18 148,14 134,94 26,88",
    baselineNpk: { n: 90, p: 65, k: 45 },
  },
  {
    id: "coastal-delta",
    name: "Coastal Alluvial Delta",
    soilType: "Alluvial Silt · High-N Demand",
    coords: { x: 204, y: 66, lat: "34.26° N", lng: "6.58° W" },
    polygon: "154,16 266,24 258,108 140,98",
    baselineNpk: { n: 120, p: 45, k: 60 },
  },
  {
    id: "arid-plateau",
    name: "Semi-Arid Plateau",
    soilType: "Calcareous · K-Enriched Target",
    coords: { x: 144, y: 138, lat: "31.63° N", lng: "7.99° W" },
    polygon: "38,98 250,114 236,166 56,162",
    baselineNpk: { n: 75, p: 50, k: 90 },
  },
];

const FORMULATIONS: Formulation[] = [
  { id: "blend-n", name: "Formula A · High-N Core", n: 46, p: 0, k: 0, costPer100Kg: 42 },
  { id: "blend-npk", name: "Formula B · Balanced NPK", n: 15, p: 15, k: 15, costPer100Kg: 54 },
  { id: "blend-p", name: "Formula C · Phosphate Base", n: 18, p: 46, k: 0, costPer100Kg: 62 },
  { id: "blend-k", name: "Formula D · Potash Boost", n: 0, p: 0, k: 50, costPer100Kg: 48 },
];

/**
 * Deterministic constrained LP approximation over 4 agronomic formulations.
 * Mirrors the real NestJS + javascript-lp-solver CNP optimization + slack fallback
 * when regional dosage caps tighten below pure feasibility.
 */
function solveCnpOptimization(targetN: number, targetP: number, targetK: number, maxKgHa: number) {
  let bestCost = Number.POSITIVE_INFINITY;
  let bestSlack = Number.POSITIVE_INFINITY;
  let bestBlend = [0, 0, 0, 0];

  // Discrete deterministic grid search over 25 kg/ha steps (exact LP relaxation bound on small catalog)
  const step = 25;
  const maxUnits = Math.floor(maxKgHa / step);

  for (let a = 0; a <= maxUnits; a++) {
    for (let b = 0; b <= maxUnits - a; b++) {
      for (let c = 0; c <= maxUnits - a - b; c++) {
        const rem = maxUnits - a - b - c;
        // Pick minimum d needed to satisfy K within remaining dosage cap
        const kSoFar = (b * step * FORMULATIONS[1].k) / 100;
        const neededK = Math.max(0, targetK - kSoFar);
        const minD = Math.min(
          rem,
          Math.ceil((neededK * 100) / (FORMULATIONS[3].k * step)),
        );

        const dCandidates = minD === rem ? [minD] : [minD, Math.min(rem, minD + 1)];
        for (const d of dCandidates) {
          const kgA = a * step;
          const kgB = b * step;
          const kgC = c * step;
          const kgD = d * step;

          const gotN =
            (kgA * FORMULATIONS[0].n +
              kgB * FORMULATIONS[1].n +
              kgC * FORMULATIONS[2].n) /
            100;
          const gotP =
            (kgB * FORMULATIONS[1].p + kgC * FORMULATIONS[2].p) / 100;
          const gotK =
            (kgB * FORMULATIONS[1].k + kgD * FORMULATIONS[3].k) / 100;

          const slack =
            Math.max(0, targetN - gotN) +
            Math.max(0, targetP - gotP) +
            Math.max(0, targetK - gotK);

          const cost =
            (kgA * FORMULATIONS[0].costPer100Kg +
              kgB * FORMULATIONS[1].costPer100Kg +
              kgC * FORMULATIONS[2].costPer100Kg +
              kgD * FORMULATIONS[3].costPer100Kg) /
            100;

          if (slack < bestSlack - 0.01 || (Math.abs(slack - bestSlack) <= 0.01 && cost < bestCost)) {
            bestSlack = slack;
            bestCost = cost;
            bestBlend = [kgA, kgB, kgC, kgD];
          }
        }
      }
    }
  }

  const totalKg = bestBlend.reduce((sum, v) => sum + v, 0);
  const delivered = {
    n: Math.round(
      (bestBlend[0] * FORMULATIONS[0].n +
        bestBlend[1] * FORMULATIONS[1].n +
        bestBlend[2] * FORMULATIONS[2].n) /
        100,
    ),
    p: Math.round(
      (bestBlend[1] * FORMULATIONS[1].p + bestBlend[2] * FORMULATIONS[2].p) / 100,
    ),
    k: Math.round(
      (bestBlend[1] * FORMULATIONS[1].k + bestBlend[3] * FORMULATIONS[3].k) / 100,
    ),
  };

  return {
    feasible: bestSlack <= 0.5,
    slack: Math.round(bestSlack),
    costIndex: Math.round(bestCost),
    totalKg,
    delivered,
    plan: FORMULATIONS.map((f, idx) => ({
      ...f,
      kgHa: bestBlend[idx],
    })).filter((p) => p.kgHa > 0),
  };
}

/**
 * Interactive PostGIS Spatial Zone Picker + Deterministic CNP Linear Programming Sandbox.
 */
export function AgriSpatialSimulator() {
  const [regionId, setRegionId] = useState<string>(REGIONS[0].id);
  const [targetN, setTargetN] = useState<number>(REGIONS[0].baselineNpk.n);
  const [targetP, setTargetP] = useState<number>(REGIONS[0].baselineNpk.p);
  const [targetK, setTargetK] = useState<number>(REGIONS[0].baselineNpk.k);
  const [dosageCap, setDosageCap] = useState<number>(450);

  const activeRegion = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];

  const handleSelectRegion = (region: AgroRegion) => {
    setRegionId(region.id);
    setTargetN(region.baselineNpk.n);
    setTargetP(region.baselineNpk.p);
    setTargetK(region.baselineNpk.k);
  };

  const solution = useMemo(
    () => solveCnpOptimization(targetN, targetP, targetK, dosageCap),
    [targetN, targetP, targetK, dosageCap],
  );

  return (
    <div className="sim-card sim-agri">
      <div className="sim-header">
        <div>
          <span className="sim-eyebrow" style={{ color: "#6ee7b7" }}>
            <Compass size={12} aria-hidden="true" />
            INTERACTIVE POSTGIS SPATIAL LOOKUP &amp; CNP LP-SOLVER SANDBOX
          </span>
          <p className="sim-caption">
            Click a geographic polygon to resolve PostGIS soil baselines, or tighten the dosage cap to watch deterministic slack fallback activate.
          </p>
        </div>
        <span
          className={`vis-badge ${solution.feasible ? "vis-public" : "vis-showcase"}`}
        >
          {solution.feasible ? "LP STATUS: OPTIMAL" : `SLACK FALLBACK (-${solution.slack} kg)`}
        </span>
      </div>

      <div className="agri-sim-grid">
        {/* Left: PostGIS Interactive Polygon Map */}
        <div className="agri-map-pane">
          <div className="agri-pane-label">
            <MapPin size={12} aria-hidden="true" />
            PostGIS ST_Contains · Click Region
          </div>
          <svg
            viewBox="0 0 284 180"
            className="agri-svg"
            role="img"
            aria-label="Interactive PostGIS agronomic region polygons"
          >
            {REGIONS.map((region) => {
              const selected = region.id === activeRegion.id;
              return (
                <g
                  key={region.id}
                  onClick={() => handleSelectRegion(region)}
                  style={{ cursor: "pointer" }}
                >
                  <polygon
                    points={region.polygon}
                    fill={selected ? "rgba(110, 231, 183, 0.24)" : "rgba(110, 231, 183, 0.06)"}
                    stroke={selected ? "#6ee7b7" : "rgba(110, 231, 183, 0.34)"}
                    strokeWidth={selected ? 2 : 1.2}
                  />
                  <circle
                    cx={region.coords.x}
                    cy={region.coords.y}
                    r={selected ? 5.5 : 3.5}
                    fill={selected ? "#c8f284" : "#6ee7b7"}
                  />
                  <text
                    x={region.coords.x}
                    y={region.coords.y + 16}
                    textAnchor="middle"
                    className="agri-svg-label"
                  >
                    {region.name.split(" ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="agri-region-meta">
            <strong>{activeRegion.name}</strong>
            <span>
              {activeRegion.coords.lat}, {activeRegion.coords.lng} · {activeRegion.soilType}
            </span>
          </div>
        </div>

        {/* Right: LP Constraints & Solved Formulation Output */}
        <div className="agri-solver-pane">
          <div className="agri-pane-label">
            <SlidersHorizontal size={12} aria-hidden="true" />
            Nutrient Targets &amp; Dosage Cap (kg/ha)
          </div>

          <div className="agri-sliders">
            <label className="agri-slider-row">
              <span>N Target: <strong>{targetN}</strong> (got {solution.delivered.n})</span>
              <input
                type="range"
                min={30}
                max={160}
                step={5}
                value={targetN}
                onChange={(e) => setTargetN(Number(e.target.value))}
              />
            </label>
            <label className="agri-slider-row">
              <span>P Target: <strong>{targetP}</strong> (got {solution.delivered.p})</span>
              <input
                type="range"
                min={20}
                max={120}
                step={5}
                value={targetP}
                onChange={(e) => setTargetP(Number(e.target.value))}
              />
            </label>
            <label className="agri-slider-row">
              <span>K Target: <strong>{targetK}</strong> (got {solution.delivered.k})</span>
              <input
                type="range"
                min={20}
                max={130}
                step={5}
                value={targetK}
                onChange={(e) => setTargetK(Number(e.target.value))}
              />
            </label>
            <label className="agri-slider-row">
              <span>Max Dosage Cap: <strong>{dosageCap} kg/ha</strong></span>
              <input
                type="range"
                min={200}
                max={650}
                step={25}
                value={dosageCap}
                onChange={(e) => setDosageCap(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="agri-solution-box">
            <div className="agri-solution-head">
              <span>Solved Blend ({solution.totalKg} kg/ha)</span>
              <span>Cost Index: <strong>${solution.costIndex}/ha</strong></span>
            </div>
            <div className="agri-plan-rows">
              {solution.plan.map((item) => (
                <div key={item.id} className="agri-plan-row">
                  <span>{item.name}</span>
                  <strong>{item.kgHa} kg/ha</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
