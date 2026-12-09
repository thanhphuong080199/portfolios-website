"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Cpu,
  FileDown,
  Github,
  Layers,
  Linkedin,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  portfolioData,
  type CaseStudy,
  type TechRadarItem,
  type ZoneId,
} from "@/data/portfolio";
import { AgriSpatialSimulator } from "./AgriSpatialSimulator";
import { CloudVaultSimulator } from "./CloudVaultSimulator";
import { PhysicsLabWidget } from "./PhysicsLabWidget";

interface ZoneModalProps {
  zoneId: ZoneId | null;
  onClose: () => void;
  onDownloadPdf: () => void;
}

type ModalTab = "overview" | "architecture" | "challenges";

export function ZoneModal({ zoneId, onClose, onDownloadPdf }: ZoneModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>("overview");
  const [radarFilter, setRadarFilter] = useState<string>("All");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    portfolioData.projects[0].id,
  );

  useEffect(() => {
    setActiveTab("overview");
    setRadarFilter("All");
  }, [zoneId]);

  useEffect(() => {
    if (!zoneId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoneId, onClose]);

  if (!zoneId) return null;

  const zone = portfolioData.zones.find((z) => z.id === zoneId);
  if (!zone) return null;

  const caseStudy = portfolioData.caseStudies.find((cs) => cs.zoneId === zoneId);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zone-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ borderColor: `${zone.accent}55` }}>
        <header className="modal-header">
          <div>
            <span className="modal-eyebrow" style={{ color: zone.accent }}>
              {zone.eyebrow}
            </span>
            <h2 id="zone-modal-title" className="modal-title">
              {zone.name}
            </h2>
            <p className="modal-subtitle">{zone.subtitle}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="modal-body">
          {caseStudy && (
            <CaseStudyTabs
              caseStudy={caseStudy}
              accent={zone.accent}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              showCertifications={zoneId === "insurtech-cloud-vault"}
            />
          )}

          {zoneId === "central-plaza" && (
            <TechRadarModalContent
              filter={radarFilter}
              onFilterChange={setRadarFilter}
            />
          )}

          {zoneId === "ai-sim-lab" && (
            <AiSimLabModalContent
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          )}

          {zoneId === "career-comms-hub" && (
            <CareerCommsModalContent onDownloadPdf={onDownloadPdf} />
          )}
        </div>
      </div>
    </div>
  );
}

function CaseStudyTabs({
  caseStudy,
  accent,
  activeTab,
  onTabChange,
  showCertifications,
}: {
  caseStudy: CaseStudy;
  accent: string;
  activeTab: ModalTab;
  onTabChange: (tab: ModalTab) => void;
  showCertifications: boolean;
}) {
  return (
    <div className="case-modal-stack">
      <div className="case-banner" style={{ borderLeftColor: accent }}>
        <span className="case-banner-badge">{caseStudy.badge}</span>
        <h3>{caseStudy.title}</h3>
        <p className="case-banner-metric" style={{ color: accent }}>
          {caseStudy.summaryMetric}
        </p>
      </div>

      <div className="modal-tabs" role="tablist" aria-label="Case study sections">
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "architecture", label: "Architecture · Live Sim" },
            { id: "challenges", label: "Key Challenges" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`modal-tab ${activeTab === tab.id ? "is-active" : ""}`}
            style={
              activeTab === tab.id
                ? { borderColor: accent, color: accent }
                : undefined
            }
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="tab-panel" role="tabpanel">
          <div className="content-block">
            <h4>Problem Statement</h4>
            <p>{caseStudy.overview.problem}</p>
            <p className="muted-copy">{caseStudy.overview.context}</p>
          </div>
          <div className="content-block">
            <h4>Production Impact</h4>
            <ul className="impact-list">
              {caseStudy.overview.outcomes.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={15} style={{ color: accent }} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="tag-row">
            {caseStudy.tags.map((tag) => (
              <span key={tag} className="tech-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {activeTab === "architecture" && (
        <div className="tab-panel" role="tabpanel">
          {caseStudy.zoneId === "insurtech-cloud-vault" && (
            <CloudVaultSimulator
              loadTestRows={caseStudy.challenges.loadTestResults?.rows}
            />
          )}
          {caseStudy.zoneId === "agri-spatial-tower" && <AgriSpatialSimulator />}

          <p className="muted-copy">{caseStudy.architecture.summary}</p>
          <pre className="arch-diagram" aria-label="System architecture diagram">
            <code>{caseStudy.architecture.diagramLines.join("\n")}</code>
          </pre>
          <div className="component-grid">
            {caseStudy.architecture.components.map((comp) => (
              <div key={comp.name} className="component-card">
                <h4>
                  <Layers size={14} style={{ color: accent }} aria-hidden="true" />
                  {comp.name}
                </h4>
                <p>{comp.detail}</p>
              </div>
            ))}
          </div>

          {showCertifications && (
            <div className="vault-certs">
              <h4>
                <Award size={14} style={{ color: accent }} aria-hidden="true" />
                Verified Multi-Cloud Credentials
              </h4>
              <div className="cert-grid">
                {portfolioData.certifications.map((cert) => (
                  <div key={cert.id} className="cert-card">
                    <span className="cert-code">{cert.badgeCode}</span>
                    <div>
                      <strong>{cert.name}</strong>
                      <span>{cert.issuer}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "challenges" && (
        <div className="tab-panel" role="tabpanel">
          <p className="muted-copy">{caseStudy.challenges.summary}</p>
          <div className="challenge-list">
            {caseStudy.challenges.items.map((item) => (
              <article key={item.challenge} className="challenge-card">
                <div className="challenge-label">Challenge</div>
                <h4>{item.challenge}</h4>
                <p>
                  <strong>Resolution:</strong> {item.resolution}
                </p>
                <p className="challenge-impact" style={{ color: accent }}>
                  <strong>Impact:</strong> {item.impact}
                </p>
              </article>
            ))}
          </div>

          {caseStudy.challenges.loadTestResults && (
            <div className="metrics-table-wrap">
              <h4>{caseStudy.challenges.loadTestResults.caption}</h4>
              <table className="metrics-table">
                <thead>
                  <tr>
                    <th>Run</th>
                    <th>Requests</th>
                    <th>Throughput</th>
                    <th>Errors</th>
                    <th>p95 Latency</th>
                  </tr>
                </thead>
                <tbody>
                  {caseStudy.challenges.loadTestResults.rows.map((row) => (
                    <tr key={row.run}>
                      <td><strong>{row.run}</strong></td>
                      <td>{row.requests}</td>
                      <td>{row.throughput}</td>
                      <td className={row.errorRate === "0%" ? "metric-good" : "metric-bad"}>
                        {row.errorRate}
                      </td>
                      <td>{row.p95Latency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="metrics-note">{caseStudy.challenges.loadTestResults.note}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TechRadarModalContent({
  filter,
  onFilterChange,
}: {
  filter: string;
  onFilterChange: (value: string) => void;
}) {
  const categories = [
    "All",
    "Application & API",
    "Data & Optimization",
    "Distributed & Cloud",
    "AI Tooling & QA",
  ];

  const items =
    filter === "All"
      ? portfolioData.techRadar
      : portfolioData.techRadar.filter((item) => item.category === filter);

  const ringRadius = (ring: TechRadarItem["ring"]) =>
    ring === "Primary Core" ? 42 : ring === "Production" ? 78 : 112;

  return (
    <div className="radar-modal-layout">
      <div className="radar-intro">
        <p>{portfolioData.profile.summary}</p>
        <p className="muted-copy">{portfolioData.profile.rdNote}</p>
        <div className="principle-pills">
          {portfolioData.profile.principles.map((p) => (
            <span key={p} className="principle-pill">
              {p}
            </span>
          ))}
        </div>
      </div>

      <div className="radar-visual-row">
        <div className="radar-svg-card" aria-label="Production Tech Radar visualization">
          <svg viewBox="-140 -140 280 280" className="radar-svg">
            <circle r="122" fill="none" stroke="rgba(200,242,132,0.16)" strokeWidth="1" />
            <circle r="86" fill="none" stroke="rgba(200,242,132,0.22)" strokeWidth="1" />
            <circle r="50" fill="none" stroke="rgba(200,242,132,0.34)" strokeWidth="1.2" />
            <line x1="-124" y1="0" x2="124" y2="0" stroke="rgba(255,255,255,0.08)" />
            <line x1="0" y1="-124" x2="0" y2="124" stroke="rgba(255,255,255,0.08)" />

            <text x="4" y="-36" className="radar-ring-label">PRIMARY CORE</text>
            <text x="4" y="-72" className="radar-ring-label">PRODUCTION</text>
            <text x="4" y="-108" className="radar-ring-label">APPLIED R&amp;D</text>

            {items.map((item, idx) => {
              const angle = (idx / Math.max(items.length, 1)) * Math.PI * 2 - Math.PI / 2;
              const r = ringRadius(item.ring);
              const x = Math.cos(angle) * r;
              const y = Math.sin(angle) * r;
              const fill =
                item.ring === "Primary Core"
                  ? "#c8f284"
                  : item.ring === "Production"
                    ? "#38bdf8"
                    : "#c084fc";
              return (
                <g key={item.name}>
                  <circle cx={x} cy={y} r="5.5" fill={fill} />
                  <title>{`${item.name} (${item.ring}): ${item.usage}`}</title>
                </g>
              );
            })}
          </svg>
          <div className="radar-legend">
            <span><i style={{ background: "#c8f284" }} /> Primary Core</span>
            <span><i style={{ background: "#38bdf8" }} /> Production</span>
            <span><i style={{ background: "#c084fc" }} /> Applied R&amp;D</span>
          </div>
        </div>

        <div className="radar-list-pane">
          <div className="filter-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${filter === cat ? "is-active" : ""}`}
                onClick={() => onFilterChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="radar-items-grid">
            {items.map((item) => (
              <article key={item.name} className="radar-item-card">
                <div className="radar-item-head">
                  <strong>{item.name}</strong>
                  <span className={`ring-badge ring-${item.ring.toLowerCase().replace(/[^a-z]/g, "-")}`}>
                    {item.ring}
                  </span>
                </div>
                <p>{item.usage}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AiSimLabModalContent({
  selectedProjectId,
  onSelectProject,
  activeTab,
  onTabChange,
}: {
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  activeTab: ModalTab;
  onTabChange: (tab: ModalTab) => void;
}) {
  const project =
    portfolioData.projects.find((p) => p.id === selectedProjectId) ??
    portfolioData.projects[0];

  return (
    <div className="lab-modal-stack">
      <div className="project-selector-grid">
        {portfolioData.projects.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`project-selector-card ${p.id === project.id ? "is-selected" : ""}`}
            onClick={() => {
              onSelectProject(p.id);
              onTabChange("overview");
            }}
          >
            <div className="selector-head">
              <strong>{p.name}</strong>
              <div className="selector-badges">
                {p.id === "deterministic-2d-sim-engine" && (
                  <span className="vis-badge vis-sandbox">
                    <Sparkles size={11} aria-hidden="true" />
                    Live Sandbox
                  </span>
                )}
                <span className={`vis-badge vis-${p.visibility}`}>
                  {p.visibility === "public" ? (
                    <Github size={11} aria-hidden="true" />
                  ) : (
                    <Lock size={11} aria-hidden="true" />
                  )}
                  {p.visibility === "public" ? "Public" : "Showcase"}
                </span>
              </div>
            </div>
            <span>{p.tagline}</span>
          </button>
        ))}
      </div>

      <article className="selected-project-detail">
        <div className="selected-project-head">
          <div>
            <span className="modal-eyebrow" style={{ color: "#c084fc" }}>
              {project.category}
            </span>
            <h3>{project.name}</h3>
          </div>
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-btn hud-btn-primary"
            >
              <Github size={15} aria-hidden="true" />
              <span>View Source</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : (
            <span className="showcase-pill">
              <ShieldCheck size={14} aria-hidden="true" />
              {project.visibilityLabel}
            </span>
          )}
        </div>

        <div className="metric-chips">
          {project.metrics.map((m) => (
            <span key={m} className="metric-chip">
              <Cpu size={12} aria-hidden="true" />
              {m}
            </span>
          ))}
        </div>

        <div className="modal-tabs" role="tablist">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "architecture", label: "Architecture" },
              { id: "challenges", label: "Key Challenges" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`modal-tab ${activeTab === tab.id ? "is-active" : ""}`}
              style={
                activeTab === tab.id
                  ? { borderColor: "#c084fc", color: "#c084fc" }
                  : undefined
              }
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && <p className="tab-copy">{project.overview}</p>}
        {activeTab === "architecture" && <p className="tab-copy">{project.architecture}</p>}
        {activeTab === "challenges" && (
          <ul className="impact-list">
            {project.keyChallenges.map((c) => (
              <li key={c}>
                <CheckCircle2 size={15} style={{ color: "#c084fc" }} aria-hidden="true" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="tag-row">
          {project.tags.map((tag) => (
            <span key={tag} className="tech-tag">
              {tag}
            </span>
          ))}
        </div>
      </article>

      {project.id === "deterministic-2d-sim-engine" && <PhysicsLabWidget />}
    </div>
  );
}

function CareerCommsModalContent({
  onDownloadPdf,
}: {
  onDownloadPdf: () => void;
}) {
  const { profile, experience, certifications } = portfolioData;

  return (
    <div className="career-modal-stack">
      <div className="comms-action-bar">
        <a href={`mailto:${profile.contact.email}`} className="hud-btn hud-btn-primary">
          <Mail size={15} aria-hidden="true" />
          <span>{profile.contact.email}</span>
        </a>
        <a
          href={profile.contact.github}
          target="_blank"
          rel="noopener noreferrer"
          className="hud-btn hud-btn-secondary"
        >
          <Github size={15} aria-hidden="true" />
          <span>GitHub</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <a
          href={profile.contact.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="hud-btn hud-btn-secondary"
        >
          <Linkedin size={15} aria-hidden="true" />
          <span>LinkedIn</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <button type="button" className="hud-btn hud-btn-secondary" onClick={onDownloadPdf}>
          <FileDown size={15} aria-hidden="true" />
          <span>Download / Print CV</span>
        </button>
      </div>

      <div className="cert-grid">
        {certifications.map((cert) => (
          <div key={cert.id} className="cert-card">
            <span className="cert-code">{cert.badgeCode}</span>
            <div>
              <strong>{cert.name}</strong>
              <span>{cert.issuer}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="timeline-wall">
        {experience.map((item) => (
          <article key={item.id} className="timeline-entry">
            <div className="timeline-period">{item.period}</div>
            <div className="timeline-content">
              <span className="timeline-domain">{item.domain}</span>
              <h4>{item.role}</h4>
              <p>{item.summary}</p>
              <ul>
                {item.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <div className="tag-row">
                {item.tags.map((t) => (
                  <span key={t} className="tech-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="education-line">
        <strong>Education:</strong> {profile.education} · {profile.location}
      </p>
    </div>
  );
}
