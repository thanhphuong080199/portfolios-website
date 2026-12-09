"use client";

import {
  Compass,
  FileDown,
  FileText,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import { portfolioData, WORLD_CONFIG, type ZoneId } from "@/data/portfolio";
import type { EngineHudSnapshot } from "@/engine/types";

interface HudOverlayProps {
  hud: EngineHudSnapshot;
  onSwitchToClassic: () => void;
  onDownloadPdf: () => void;
  onOpenContact: () => void;
  onFastTravel: (zoneId: ZoneId) => void;
  onInspectNearby: () => void;
}

export function HudOverlay({
  hud,
  onSwitchToClassic,
  onDownloadPdf,
  onOpenContact,
  onFastTravel,
  onInspectNearby,
}: HudOverlayProps) {
  const { profile, zones, certifications } = portfolioData;
  const nearbyZone = zones.find((z) => z.id === hud.nearbyZoneId) ?? null;

  return (
    <div className="hud-layer" aria-label="Tech District HUD">
      {/* Top-Left: Identity Card */}
      <aside className="hud-card hud-top-left" aria-label="Engineer Identity">
        <div className="hud-identity-row">
          <div className="hud-avatar-ring">
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}${profile.portraitPath}`}
              alt={`${profile.displayName} portrait`}
              className="hud-avatar-img"
            />
          </div>
          <div>
            <div className="hud-name-line">
              <span className="hud-name">{profile.displayName}</span>
              <span className="hud-yoe">{profile.experienceYears}</span>
            </div>
            <p className="hud-role">{profile.shortRole}</p>
          </div>
        </div>

        <div className="hud-status-row">
          <span className="status-pulse" aria-hidden="true" />
          <span>{profile.statusBadge}</span>
        </div>

        <div className="hud-cert-pills">
          {certifications.map((cert) => (
            <span key={cert.id} className="hud-cert-pill" title={cert.name}>
              {cert.badgeCode}
            </span>
          ))}
        </div>
      </aside>

      {/* Top-Right: Fast View Escape Hatch + PDF + Contact */}
      <nav className="hud-top-right" aria-label="Quick actions">
        <button
          type="button"
          className="hud-btn hud-btn-primary"
          onClick={onSwitchToClassic}
        >
          <FileText size={16} aria-hidden="true" />
          <span>Fast View (Classic CV)</span>
        </button>

        <button
          type="button"
          className="hud-btn hud-btn-secondary"
          onClick={onDownloadPdf}
          title={
            profile.cvPdfPath
              ? "Download PDF CV"
              : "Open print-ready Classic CV PDF export"
          }
        >
          <FileDown size={16} aria-hidden="true" />
          <span>Download PDF</span>
        </button>

        <button
          type="button"
          className="hud-btn hud-btn-secondary"
          onClick={onOpenContact}
        >
          <Mail size={16} aria-hidden="true" />
          <span>Contact</span>
        </button>
      </nav>

      {/* Bottom-Left: Interactive Mini-map + Fast Travel */}
      <section className="hud-card hud-bottom-left" aria-label="District Mini-map and Fast Travel">
        <div className="minimap-header">
          <span className="minimap-title">
            <Compass size={13} aria-hidden="true" />
            TECH DISTRICT · FAST TRAVEL
          </span>
          <span className="minimap-state">
            {hud.isPaused ? "PAUSED" : hud.isAutoWalking ? "NAVIGATING" : "LIVE"}
          </span>
        </div>

        <div className="minimap-canvas" role="presentation">
          {zones.map((zone) => {
            const left = (zone.footprint.col / WORLD_CONFIG.cols) * 100;
            const top = (zone.footprint.row / WORLD_CONFIG.rows) * 100;
            const width = (zone.footprint.cols / WORLD_CONFIG.cols) * 100;
            const height = (zone.footprint.rows / WORLD_CONFIG.rows) * 100;
            const active = hud.nearbyZoneId === zone.id || hud.hoveredZoneId === zone.id;

            return (
              <button
                key={zone.id}
                type="button"
                className={`minimap-zone-block ${active ? "is-active" : ""}`}
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                  borderColor: zone.accent,
                  backgroundColor: active ? `${zone.accent}55` : `${zone.accent}24`,
                }}
                onClick={() => onFastTravel(zone.id)}
                title={`Fast travel to ${zone.name}`}
                aria-label={`Fast travel to ${zone.name}`}
              />
            );
          })}

          <span
            className="minimap-player-dot"
            style={{
              left: `${hud.playerNormalized.x * 100}%`,
              top: `${hud.playerNormalized.y * 100}%`,
            }}
            aria-hidden="true"
          />
        </div>

        <div className="fast-travel-grid">
          {zones.map((zone) => {
            const isNearby = hud.nearbyZoneId === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                className={`fast-travel-btn ${isNearby ? "is-nearby" : ""}`}
                onClick={() => onFastTravel(zone.id)}
              >
                <span
                  className="fast-travel-dot"
                  style={{ backgroundColor: zone.accent }}
                  aria-hidden="true"
                />
                <span>{zone.shortName}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom-Right: Contextual Controls Hint / [E] Inspect Prompt */}
      <div className="hud-bottom-right">
        {nearbyZone ? (
          <button
            type="button"
            className="hud-inspect-prompt"
            style={{ borderColor: nearbyZone.accent }}
            onClick={onInspectNearby}
          >
            <span
              className="keycap keycap-accent"
              style={{ backgroundColor: nearbyZone.accent }}
            >
              E
            </span>
            <div className="inspect-copy">
              <strong>Inspect {nearbyZone.name}</strong>
              <span>{nearbyZone.subtitle}</span>
            </div>
            <Sparkles size={15} style={{ color: nearbyZone.accent }} aria-hidden="true" />
          </button>
        ) : (
          <div className="hud-card hud-controls-hint">
            <div className="control-line">
              <span className="keycap">W</span>
              <span className="keycap">A</span>
              <span className="keycap">S</span>
              <span className="keycap">D</span>
              <span>Move</span>
            </div>
            <div className="control-divider" aria-hidden="true" />
            <div className="control-line">
              <MapPin size={13} aria-hidden="true" />
              <span>Click any building to auto-walk &amp; inspect</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
