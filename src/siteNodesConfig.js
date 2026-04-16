const DEFAULT_SITE_NODES = [
  {
    id: 'ddhub',
    label: 'R E G I S T R Y  U I',
    url: 'http://registryui.d2-india.com',
    order: 1,
    position: { x: 0, y: 360 },
    badge: '↳',
  },
  {
    id: 'DOCS',
    label: 'H B - D O C S',
    url: 'http://hb-docs.d2-india.com',
    order: 2,
    position: { x: 200, y: 460 },
    badge: '✔',
  },
  {
    id: 'kong',
    label: 'K O N G',
    url: 'http://kong.d2-india.com',
    order: 3,
    position: { x: 400, y: 360 },
    badge: '✔',
  },
  {
    id: 'supastudio',
    label: 'S U P A S T U D I O',
    url: 'http://supastudio.d2-india.com',
    order: 4,
    position: { x: 600, y: 460 },
    badge: '✔',
  },
  {
    id: 'grafana',
    label: 'G R A F A N A',
    url: 'http://grafana.d2-india.com',
    order: 5,
    position: { x: 800, y: 360 },
    badge: '✔',
  },
  {
    id: 'prometheus',
    label: 'P R O M E T H E U S',
    url: 'http://prometheus.d2-india.com',
    order: 6,
    position: { x: 1000, y: 460 },
    badge: '✔',
  },
  {
    id: 'ayon',
    label: 'H B  I N O R G',
    url: 'http://hb-inorg.d2-india.com',
    order: 7,
    position: { x: 1200, y: 360 },
    badge: '✔',
  },
  {
    id: 'keycloak',
    label: 'H B  I A M',
    url: 'http://hb-iam.d2-india.com',
    order: 8,
    position: { x: 1400, y: 460 },
    badge: '✔',
  },
  {
    id: 'alertmanager',
    label: 'A L E R T M A N A G E R',
    url: 'http://alertmanager.d2-india.com',
    order: 9,
    position: { x: 1600, y: 360 },
    badge: '✔',
  },
  {
    id: 'matrix',
    label: 'M A T R I X',
    url: 'http://matrix.d2-india.com',
    order: 10,
    position: { x: 1800, y: 460 },
    badge: '✔',
  },
];

const AUTO_LAYOUT = {
  startX: 0,
  stepX: 200,
  topY: 360,
  bottomY: 460,
};

const SITE_LIST_SPLIT_PATTERN = /[\s,]+/;
const URL_PROTOCOL_PATTERN = /^[a-z][a-z\d+\-.]*:\/\//i;

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function getAutoPosition(index) {
  return {
    x: AUTO_LAYOUT.startX + index * AUTO_LAYOUT.stepX,
    y: index % 2 === 0 ? AUTO_LAYOUT.topY : AUTO_LAYOUT.bottomY,
  };
}

function getPosition(rawNode, index) {
  const nestedPosition = rawNode.position && typeof rawNode.position === 'object'
    ? rawNode.position
    : {};

  const x = isFiniteNumber(rawNode.x) ? rawNode.x : nestedPosition.x;
  const y = isFiniteNumber(rawNode.y) ? rawNode.y : nestedPosition.y;

  if (isFiniteNumber(x) && isFiniteNumber(y)) {
    return { x, y };
  }

  return getAutoPosition(index);
}

function formatSiteLabel(siteName) {
  return siteName
    .toUpperCase()
    .replace(/-/g, ' ')
    .split('')
    .join(' ');
}

function sanitizeSiteId(siteId) {
  return siteId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getSiteNameFromHostname(hostname) {
  const [siteName] = hostname.split('.');
  return siteName || hostname;
}

function normalizeSiteUrl(rawValue) {
  if (typeof rawValue !== 'string') {
    return null;
  }

  const trimmedValue = rawValue.trim();

  if (!trimmedValue) {
    return null;
  }

  const resolvedUrl = URL_PROTOCOL_PATTERN.test(trimmedValue)
    ? trimmedValue
    : `http://${trimmedValue}`;

  try {
    const parsedUrl = new URL(resolvedUrl);

    if (!parsedUrl.hostname) {
      return null;
    }

    return parsedUrl;
  } catch {
    return null;
  }
}

function normalizeSiteNode(rawNode, index) {
  if (!rawNode || typeof rawNode !== 'object') {
    return null;
  }

  const id = typeof rawNode.id === 'string' ? rawNode.id.trim() : '';
  const label = typeof rawNode.label === 'string' ? rawNode.label.trim() : '';
  const parsedUrl = normalizeSiteUrl(rawNode.url);
  const url = parsedUrl ? parsedUrl.toString() : '';

  if (!id || !label || !url) {
    return null;
  }

  return {
    id,
    label,
    url,
    order: isFiniteNumber(rawNode.order) ? rawNode.order : index + 1,
    position: getPosition(rawNode, index),
    badge: typeof rawNode.badge === 'string' && rawNode.badge.trim()
      ? rawNode.badge.trim()
      : '✔',
  };
}

function dedupeSiteNodes(siteNodes) {
  const seenIds = new Set();

  return siteNodes.filter((siteNode) => {
    if (seenIds.has(siteNode.id)) {
      return false;
    }

    seenIds.add(siteNode.id);
    return true;
  });
}

function parseJsonSiteNodesConfig(rawConfig) {
  try {
    const parsedConfig = JSON.parse(rawConfig);

    if (!Array.isArray(parsedConfig)) {
      return [];
    }

    return dedupeSiteNodes(
      parsedConfig
        .map((rawNode, index) => normalizeSiteNode(rawNode, index))
        .filter(Boolean)
    ).sort((left, right) => left.order - right.order);
  } catch {
    return [];
  }
}

function parsePlainTextSiteList(rawConfig) {
  if (typeof rawConfig !== 'string' || !rawConfig.trim()) {
    return [];
  }

  const seenIds = new Set();

  return rawConfig
    .split(SITE_LIST_SPLIT_PATTERN)
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value, index) => {
      const parsedUrl = normalizeSiteUrl(value);

      if (!parsedUrl) {
        return null;
      }

      const siteName = getSiteNameFromHostname(parsedUrl.hostname);
      const baseId = sanitizeSiteId(siteName);

      if (!baseId) {
        return null;
      }

      let siteId = baseId;
      let duplicateCount = 2;

      while (seenIds.has(siteId)) {
        siteId = `${baseId}-${duplicateCount}`;
        duplicateCount += 1;
      }

      seenIds.add(siteId);

      return {
        id: siteId,
        label: formatSiteLabel(siteName),
        url: parsedUrl.toString(),
        order: index + 1,
        position: getAutoPosition(index),
        badge: index === 0 ? '↳' : '✔',
      };
    })
    .filter(Boolean);
}

function parseSiteNodesConfig(rawJsonConfig, rawListConfig) {
  const jsonSiteNodes = parseJsonSiteNodesConfig(rawJsonConfig);

  if (jsonSiteNodes.length > 0) {
    return jsonSiteNodes;
  }

  const plainTextSiteNodes = parsePlainTextSiteList(rawListConfig || rawJsonConfig);

  return plainTextSiteNodes.length > 0 ? plainTextSiteNodes : DEFAULT_SITE_NODES;
}

export const siteNodes = parseSiteNodesConfig(
  process.env.REACT_APP_SITE_NODES,
  process.env.REACT_APP_SITE_URLS
);
