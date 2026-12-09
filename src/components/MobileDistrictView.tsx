"use client";

import { ArrowUpRight, Compass, FileDown, FileText, Mail } from "lucide-react";
import { portfolioData, type ZoneId } from "@/data/portfolio";

interface MobileDistrictViewProps {
  onSelectZone: (zoneId: ZoneId) => void;
  onSwitchToClassic: () => void;
  onDownloadPdf: () => void;
}

/**
 * Mobile (< 768px) Tap-to-Explore Tech District fallback.
 * Intentionally avoids virtual D-pads in favor of instant tactile zone nodes
 * plus a prominent Classic CV toggle.
 */
export function MobileDistrictView({
  onSelectZone,
  onSwitchToClassic,
  onDownloadPdf,
}: MobileDistrictViewProps) {
  const { profile, zones, certifications } = portfolioData;

  return (
    <div className="mobile-district">
      <header className="mobile-header">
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

        <div className="mobile-cert-row">
          {certifications.map((cert) => (
            <span key={cert.id} className="hud-cert-pill">
              {cert.badgeCode}
            </span>
          ))}
        </div>

        <div className="mobile-actions">
          <button
            type="button"
            className="hud-btn hud-btn-primary mobile-classic-cta"
            onClick={onSwitchToClassic}
          >
            <FileText size={16} aria-hidden="true" />
            <span>Fast View (Classic CV)</span>
          </button>
          <button
            type="button"
            className="hud-btn hud-btn-secondary"
            onClick={onDownloadPdf}
          >
            <FileDown size={15} aria-hidden="true" />
            <span>PDF</span>
          </button>
          <a
            href={`mailto:${profile.contact.email}`}
            className="hud-btn hud-btn-secondary"
            aria-label="Email Phillip Le"
          >
            <Mail size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main className="mobile-map-shell">
        <div className="mobile-map-intro">
          <span className="minimap-title">
            <Compass size={14} aria-hidden="true" />
            TAP-TO-EXPLORE TECH DISTRICT
          </span>
          <p>Select any district zone below to inspect architecture, stack, or R&amp;D systems.</p>
        </div>

        <div className="mobile-nodes-grid">
          {zones.map((zone, index) => (
            <button
              key={zone.id}
              type="button"
              className="mobile-zone-node"
              style={{ borderColor: `${zone.accent}55` }}
              onClick={() => onSelectZone(zone.id)}
            >
              <div className="mobile-node-top">
                <span className="mobile-node-index" style={{ color: zone.accent }}>
                  0{index + 1}
                </span>
                <ArrowUpRight size={16} style={{ color: zone.accent }} aria-hidden="true" />
              </div>
              <h3>{zone.name}</h3>
              <p>{zone.subtitle}</p>
              <span className="mobile-node-pill" style={{ color: zone.accent }}>
                Tap to inspect
              </span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
