"use client";

import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Cpu,
  FileDown,
  Gamepad2,
  Github,
  Linkedin,
  Lock,
  Mail,
  MapPin,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";

interface ClassicViewProps {
  onSwitchToGame: () => void;
  onDownloadPdf: () => void;
}

/**
 * Fast View (Classic CV): Designed so busy recruiters and engineering managers
 * can scan experience, certifications, case studies, stack, and R&D in <10 seconds.
 * Strictly renders from the exact same src/data/portfolio.ts source as Game Mode.
 */
export function ClassicView({ onSwitchToGame, onDownloadPdf }: ClassicViewProps) {
  const { profile, certifications, techRadar, experience, caseStudies, projects } =
    portfolioData;

  const radarCategories = [
    "Application & API",
    "Data & Optimization",
    "Distributed & Cloud",
    "AI Tooling & QA",
  ] as const;

  return (
    <div className="classic-shell">
      <header className="classic-header no-print">
        <div className="classic-container classic-header-inner">
          <a href="#top" className="classic-brand">
            <span className="classic-brand-mark">
              PL<span>.</span>
            </span>
            <div>
              <strong>{profile.displayName}</strong>
              <span>{profile.shortRole} · {profile.experienceYears}</span>
            </div>
          </a>

          <nav className="classic-nav" aria-label="CV Sections">
            <a href="#case-studies">Case Studies</a>
            <a href="#stack">Tech Stack</a>
            <a href="#experience">Experience</a>
            <a href="#projects">R&amp;D Projects</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="classic-header-actions">
            <button
              type="button"
              className="hud-btn hud-btn-primary"
              onClick={onSwitchToGame}
            >
              <Gamepad2 size={16} aria-hidden="true" />
              <span>2D Tech District</span>
            </button>
            <button
              type="button"
              className="hud-btn hud-btn-secondary"
              onClick={onDownloadPdf}
            >
              <FileDown size={15} aria-hidden="true" />
              <span>PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="classic-main">
        {/* Hero / Executive Snapshot */}
        <section className="classic-hero classic-container">
          <div className="classic-hero-copy">
            <div className="classic-eyebrow">
              <span className="status-pulse" aria-hidden="true" />
              <span>
                {profile.role} · {profile.experienceYears}
              </span>
            </div>
            <h1>
              {profile.headline}
              <br />
              <em>{profile.headlineAccent}</em>
            </h1>
            <p className="classic-lead">{profile.summary}</p>
            <p className="classic-rd-note">{profile.rdNote}</p>

            <div className="classic-cta-row no-print">
              <a href={`mailto:${profile.contact.email}`} className="hud-btn hud-btn-primary">
                <Mail size={15} aria-hidden="true" />
                <span>Email Phillip</span>
              </a>
              <button
                type="button"
                className="hud-btn hud-btn-secondary"
                onClick={onDownloadPdf}
              >
                <FileDown size={15} aria-hidden="true" />
                <span>Download / Print PDF CV</span>
              </button>
              <button
                type="button"
                className="hud-btn hud-btn-secondary"
                onClick={onSwitchToGame}
              >
                <Gamepad2 size={15} aria-hidden="true" />
                <span>Explore Interactive 2D Map</span>
              </button>
            </div>
          </div>

          <aside className="classic-profile-card">
            <div className="classic-portrait-wrap">
              <img
                src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}${profile.portraitPath}`}
                alt={`${profile.displayName} (${profile.nativeName})`}
                className="classic-portrait"
              />
            </div>

            <div className="classic-facts">
              <div className="classic-fact-row">
                <span>NAME</span>
                <strong>
                  {profile.displayName} ({profile.nativeName})
                </strong>
              </div>
              <div className="classic-fact-row">
                <span>LOCATION</span>
                <strong>
                  <MapPin size={12} aria-hidden="true" /> {profile.location}
                </strong>
              </div>
              <div className="classic-fact-row">
                <span>EDUCATION</span>
                <strong>{profile.education}</strong>
              </div>
            </div>

            <div className="classic-certs-box">
              <span className="classic-certs-label">
                <Award size={12} aria-hidden="true" /> CLOUD CERTIFICATIONS
              </span>
              {certifications.map((cert) => (
                <div key={cert.id} className="classic-cert-line">
                  <span className="cert-code">{cert.badgeCode}</span>
                  <span>{cert.name}</span>
                </div>
              ))}
            </div>
          </aside>
        </section>

        {/* Enterprise Case Studies */}
        <section id="case-studies" className="classic-section">
          <div className="classic-container">
            <div className="classic-section-head">
              <span className="section-kicker">01 / ENTERPRISE ARCHITECTURE</span>
              <h2>Selected Case Studies</h2>
              <p>
                Production engineering outcomes framed as Problem → Architecture → Impact.
                Client names are omitted under NDA.
              </p>
            </div>

            <div className="classic-case-grid">
              {caseStudies.map((cs) => (
                <article key={cs.id} className="classic-case-card">
                  <div className="classic-case-top">
                    <span className="case-banner-badge">{cs.badge}</span>
                    <h3>{cs.title}</h3>
                    <p className="classic-case-metric">{cs.summaryMetric}</p>
                  </div>

                  <div className="classic-case-columns">
                    <div>
                      <h4>Problem</h4>
                      <p>{cs.overview.problem}</p>
                      <h4>Architecture</h4>
                      <p>{cs.architecture.summary}</p>
                      <ul className="classic-bullets">
                        {cs.architecture.components.map((c) => (
                          <li key={c.name}>
                            <strong>{c.name}:</strong> {c.detail}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4>Key Outcomes &amp; Challenges Solved</h4>
                      <ul className="impact-list">
                        {cs.overview.outcomes.map((outcome) => (
                          <li key={outcome}>
                            <CheckCircle2 size={15} className="accent-icon" aria-hidden="true" />
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>

                      {cs.challenges.loadTestResults && (
                        <div className="metrics-table-wrap compact">
                          <table className="metrics-table">
                            <thead>
                              <tr>
                                <th>Run</th>
                                <th>Requests</th>
                                <th>Req/s</th>
                                <th>Errors</th>
                                <th>p95</th>
                              </tr>
                            </thead>
                            <tbody>
                              {cs.challenges.loadTestResults.rows.map((row) => (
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
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="tag-row">
                    {cs.tags.map((tag) => (
                      <span key={tag} className="tech-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Core Stack — Production Usage Matrix (No Fake Percentages) */}
        <section id="stack" className="classic-section">
          <div className="classic-container">
            <div className="classic-section-head">
              <span className="section-kicker">02 / CORE STACK · PRODUCTION USAGE</span>
              <h2>Technical Breadth &amp; Production Depth</h2>
              <p>
                Categorized by real system ownership and production deployment—never arbitrary
                percentage bars.
              </p>
            </div>

            <div className="classic-stack-grid">
              {radarCategories.map((category) => (
                <div key={category} className="classic-stack-group">
                  <h3>{category}</h3>
                  <div className="classic-stack-list">
                    {techRadar
                      .filter((t) => t.category === category)
                      .map((item) => (
                        <div key={item.name} className="classic-stack-item">
                          <div className="radar-item-head">
                            <strong>{item.name}</strong>
                            <span
                              className={`ring-badge ring-${item.ring
                                .toLowerCase()
                                .replace(/[^a-z]/g, "-")}`}
                            >
                              {item.ring}
                            </span>
                          </div>
                          <p>{item.usage}</p>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ~6-Year Experience Timeline */}
        <section id="experience" className="classic-section">
          <div className="classic-container">
            <div className="classic-section-head">
              <span className="section-kicker">03 / CAREER TIMELINE · ~6 YEARS</span>
              <h2>Production Experience</h2>
            </div>

            <div className="timeline-wall">
              {experience.map((item) => (
                <article key={item.id} className="timeline-entry">
                  <div className="timeline-period">{item.period}</div>
                  <div className="timeline-content">
                    <span className="timeline-domain">{item.domain}</span>
                    <h3>{item.role}</h3>
                    <p>{item.summary}</p>
                    <ul>
                      {item.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    <div className="tag-row">
                      {item.tags.map((tag) => (
                        <span key={tag} className="tech-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Personal R&D & Open-Source Systems */}
        <section id="projects" className="classic-section">
          <div className="classic-container">
            <div className="classic-section-head">
              <span className="section-kicker">04 / AI HARNESSES, MCP &amp; SIMULATION R&amp;D</span>
              <h2>Selected Engineering Projects</h2>
              <p>
                Open-source AI developer tooling, static analysis MCP servers, deterministic 2D
                simulation engines, and quantitative backtesting systems.
              </p>
            </div>

            <div className="classic-project-grid">
              {projects.map((project) => (
                <article key={project.id} className="classic-project-card">
                  <div className="classic-project-head">
                    <span className="modal-eyebrow">{project.category}</span>
                    <span className={`vis-badge vis-${project.visibility}`}>
                      {project.visibility === "public" ? (
                        <Github size={11} aria-hidden="true" />
                      ) : (
                        <Lock size={11} aria-hidden="true" />
                      )}
                      {project.visibilityLabel}
                    </span>
                  </div>
                  <h3>{project.name}</h3>
                  <p className="classic-project-tagline">{project.tagline}</p>
                  <p>{project.overview}</p>

                  <div className="metric-chips">
                    {project.metrics.map((m) => (
                      <span key={m} className="metric-chip">
                        <Cpu size={12} aria-hidden="true" />
                        {m}
                      </span>
                    ))}
                  </div>

                  <div className="tag-row">
                    {project.tags.map((tag) => (
                      <span key={tag} className="tech-tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="classic-project-link no-print"
                    >
                      <span>Inspect Repository on GitHub</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="classic-section classic-contact-section">
          <div className="classic-container classic-contact-box">
            <div>
              <span className="section-kicker">05 / CONTACT</span>
              <h2>Open to Senior Full-stack &amp; Technical Lead conversations.</h2>
              <p>
                {profile.location} · {profile.contact.email}
              </p>
            </div>
            <div className="classic-contact-links no-print">
              <a href={`mailto:${profile.contact.email}`} className="hud-btn hud-btn-primary">
                <Mail size={15} aria-hidden="true" />
                <span>Email Me</span>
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
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
