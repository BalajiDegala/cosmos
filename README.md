# Cosmos Dashboard

This is a Create React App dashboard rendered with React Flow and deployed to Kubernetes behind `cosmos.d2-india.com`.

## Local Development

Install dependencies and start the dev server:

```bash
npm start
```

Create a production build:

```bash
npm run build
```

## Site Node Configuration

Website nodes are now configured at runtime from `runtime-config.js`. In Kubernetes,
that file is provided by [manifests/grid-runtime-config.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-runtime-config.yaml), so you can change website names,
URLs, order, and grouping without editing React code.

Each configured site supports:

- `id`: unique site id
- `name`: website name shown in the portal
- `url`: link opened from the portal
- `order`: controls display order
- `section`: one of `gateway`, `observability`, or `workspace`
- `badge`: optional marker for the legacy React Flow view
- `position`: optional legacy React Flow coordinates

Example:

```js
window.__GRID_DASHBOARD_CONFIG__ = {
  siteNodes: [
    {
      id: 'registry-ui',
      name: 'DDHub',
      url: 'http://registryui.d2-india.com',
      order: 1,
      section: 'workspace',
      badge: '↳',
    },
  ],
};
```

For Kubernetes, edit the `runtime-config.js` value inside:

```bash
manifests/grid-runtime-config.yaml
```

Then redeploy:

```bash

GRID_BUILD_IMAGE=false 
GRID_PUSH_IMAGE=false 
scripts/deploy-k8s-static.sh
```

The older Create React App environment variables still work as fallback options:

1. `REACT_APP_SITE_URLS` for a simple plain-text domain list.
2. `REACT_APP_SITE_NODES` for full JSON control.

### Simple domain list

Use `REACT_APP_SITE_URLS` when you only need clickable site nodes. Paste domains or URLs separated by commas, spaces, or new lines. Bare domains automatically get `https://`.

Example:

```dotenv
REACT_APP_SITE_URLS=registryui.d2-india.com,hb-registry.d2-india.com,kong.d2-india.com
```

The app automatically derives:

- `id` from the hostname prefix
- `label` from the hostname prefix
- `url` from the domain or URL you provided
- `order` from list order
- `position` from the built-in auto layout
- `badge`: `↳` for the first item, `✔` for the rest

### Advanced JSON config

Use `REACT_APP_SITE_NODES` when you need custom labels, explicit positions, badges, or ordering.

Each item supports:

- `id`: unique node id
- `label`: text shown on the node
- `url`: link opened from the node
- `order`: controls rendering and edge order
- `position.x` and `position.y`: explicit node coordinates
- `x` and `y`: accepted as a shorthand alternative to `position`
- `badge`: optional marker text, defaults to `✔`

Example:

```json
[
  {
    "id": "registry-ui",
    "label": "R E G I S T R Y  U I",
    "url": "https://registryui.d2-india.com",
    "order": 1,
    "position": { "x": 0, "y": 360 },
    "badge": "↳"
  },
  {
    "id": "hb-registry",
    "label": "H B  R E G I S T R Y",
    "url": "https://hb-registry.d2-india.com",
    "order": 2,
    "position": { "x": 200, "y": 460 }
  }
]
```

If `position` is omitted, the app auto-places nodes using the configured `order`.

Important: Runtime config has precedence over the `REACT_APP_*` fallback values.

## Deployment

The Docker image is built from [Dockerfile](/dd/home/balajid/git/grid2/reactflow-dashboard/Dockerfile). The default deploy image is:

```bash
docker.io/balajidd/grid-dashboard:v1.0.0
```

Override it for one deploy with:

```bash
GRID_IMAGE=docker.io/balajidd/grid-dashboard:v1.0.1 scripts/deploy-k8s-static.sh
```

The Kubernetes deployment is managed by:

- [manifests/grid-runtime-config.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-runtime-config.yaml)
- [manifests/grid-deployment.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-deployment.yaml)
- [manifests/grid-service.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-service.yaml)
- [manifests/grid-ingress.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-ingress.yaml)
- [scripts/deploy-k8s-static.sh](/dd/home/balajid/git/grid2/reactflow-dashboard/scripts/deploy-k8s-static.sh)

Deploy with:

```bash
scripts/deploy-k8s-static.sh
```

The deploy script builds the Docker image, pushes it, applies the runtime config, and rolls the `grid-app` deployment.
