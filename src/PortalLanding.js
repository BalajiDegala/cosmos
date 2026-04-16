import React from 'react';
import './PortalLanding.css';
import { siteNodes } from './siteNodesConfig';

const SITE_META = {
  'registry-ui': {
    title: 'Registry UI',
    section: 'gateway',
    eyebrow: 'Image Access',
  },
  'hb-registry': {
    title: 'HB Registry',
    section: 'gateway',
    eyebrow: 'Container Store',
  },
  kong: {
    title: 'Kong',
    section: 'gateway',
    eyebrow: 'API Edge',
  },
  supastudio: {
    title: 'SupaStudio',
    section: 'gateway',
    eyebrow: 'Data Console',
  },
  grafana: {
    title: 'Grafana',
    section: 'observability',
    eyebrow: 'Dashboards',
  },
  prometheus: {
    title: 'Prometheus',
    section: 'observability',
    eyebrow: 'Metrics',
  },
  alertmanager: {
    title: 'Alertmanager',
    section: 'observability',
    eyebrow: 'Alerts',
  },
  ayon: {
    title: 'HB Inorg',
    section: 'gateway',
    eyebrow: 'API Edge',
  },
  keycloak: {
    title: 'HB IAM',
    section: 'workspace',
    eyebrow: 'Identity',
  },
  matrix: {
    title: 'Matrix',
    section: 'workspace',
    eyebrow: 'Collaboration',
  },
};

const SECTION_ORDER = ['gateway', 'observability', 'workspace'];

const SECTION_META = {
  gateway: {
    id: 'gateway',
    kicker: '01',
    title: 'Gateway Layer',
    display: 'GATEWAY',
    subtitle: 'Registry, gateway, and platform entry points.',
    description: 'Your browser entry surface for registry, API edge, and platform control.',
    accent: 'var(--portal-accent-gateway)',
  },
  observability: {
    id: 'observability',
    kicker: '02',
    title: 'Observability',
    display: 'OBSERVE',
    subtitle: 'Monitoring surfaces grouped into one browser section.',
    description: 'Metrics, dashboards, and alerting grouped into one operational strip.',
    accent: 'var(--portal-accent-observe)',
  },
  workspace: {
    id: 'workspace',
    kicker: '03',
    title: 'Workspace',
    display: 'WORKSPACE',
    subtitle: 'Internal operations, identity, and collaboration endpoints.',
    description: 'Identity, collaboration, and internal control surfaces in one place.',
    accent: 'var(--portal-accent-workspace)',
  },
};

function getSiteMeta(siteNode) {
  return SITE_META[siteNode.id] || {
    title: siteNode.id
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' '),
    section: 'workspace',
    eyebrow: 'Portal',
  };
}

function getHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function buildSections() {
  const grouped = {
    gateway: [],
    observability: [],
    workspace: [],
  };

  siteNodes.forEach((siteNode) => {
    const siteMeta = getSiteMeta(siteNode);
    grouped[siteMeta.section].push({
      id: siteNode.id,
      title: siteMeta.title,
      eyebrow: siteMeta.eyebrow,
      url: siteNode.url,
      hostname: getHostname(siteNode.url),
    });
  });

  return SECTION_ORDER.map((sectionKey) => ({
    ...SECTION_META[sectionKey],
    sites: grouped[sectionKey],
  }));
}

const portalSections = buildSections();

export default function PortalLanding() {
  return (
    <div className="portal-shell">
      <header className="portal-topbar">
        <a className="portal-brand" href="#top">Grid Portal</a>
        <nav className="portal-nav" aria-label="Portal sections">
          {portalSections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>
      </header>

      <main id="top">
        <section className="portal-hero">
          <div className="portal-hero__backdrop" aria-hidden="true">
            <span className="portal-hero__orbit portal-hero__orbit--one" />
            <span className="portal-hero__orbit portal-hero__orbit--two" />
            <span className="portal-hero__grid" />
            <span className="portal-hero__sun-glow" />
            <span className="portal-hero__sun-halo" />
            <span className="portal-hero__sun-core" />
            <span className="portal-hero__horizon" />
            <span className="portal-hero__mountain portal-hero__mountain--far" />
            <span className="portal-hero__mountain portal-hero__mountain--mid" />
            <span className="portal-hero__mountain portal-hero__mountain--near" />
          </div>

          <div className="portal-hero__content">
            <p className="portal-overline">Internal Browser Surface</p>
            <h1>Horizon style portal for your live internal websites.</h1>
            <p className="portal-summary">
              A cinematic launcher surface built for the browser only. The websites are split into
              three full-screen zones so the portal stays readable now and scales cleanly as you
              add more later.
            </p>

            <div className="portal-stats" aria-label="Portal overview">
              <div>
                <strong>{siteNodes.length}</strong>
                <span>Websites</span>
              </div>
              <div>
                <strong>{portalSections.length}</strong>
                <span>Sections</span>
              </div>
              <div>
                <strong>Browser</strong>
                <span>Only</span>
              </div>
            </div>

            <div className="portal-hero__actions">
              <a href="#gateway">Enter Portal</a>
              <span>Scroll through sections to launch the systems you need.</span>
            </div>
          </div>
        </section>

        {portalSections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="portal-section"
            style={{ '--portal-section-accent': section.accent }}
          >
            <div className="portal-section__scene" aria-hidden="true">
              <span className="portal-section__glow" />
              <span className="portal-section__ring" />
              <span className="portal-section__line" />
            </div>

            <div className="portal-section__header">
              <div className="portal-section__copy">
                <span className="portal-section__kicker">{section.kicker}</span>
                <p className="portal-section__eyebrow">{section.title}</p>
                <h2>{section.display}</h2>
                <p>{section.subtitle}</p>
                <p className="portal-section__description">{section.description}</p>
              </div>

              <div className="portal-card-grid">
                {section.sites.map((site) => (
                  <a
                    key={site.id}
                    className="portal-card"
                    href={site.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ '--portal-card-accent': section.accent }}
                  >
                    <span className="portal-card__eyebrow">{site.eyebrow}</span>
                    <strong>{site.title}</strong>
                    <span className="portal-card__host">{site.hostname}</span>
                    <span className="portal-card__action">Open</span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
