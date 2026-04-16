# Grid Dashboard

This is a Create React App dashboard rendered with React Flow and deployed to Kubernetes behind `grid.d2-india.com`.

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

Website nodes can be configured in two ways:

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

To update production config:

1. Copy [.env.production.example](/dd/home/balajid/git/grid2/reactflow-dashboard/.env.production.example) to `.env.production`.
2. Edit `REACT_APP_SITE_URLS` for the simple format, or `REACT_APP_SITE_NODES` for the advanced format.
3. Rebuild and redeploy.

Important: Create React App embeds env values at build time. Changing `.env.production` does nothing until you rebuild and redeploy. If both env vars are set, valid `REACT_APP_SITE_NODES` JSON takes precedence.

## Deployment

The Kubernetes deployment is managed by:

- [manifests/grid-deployment.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-deployment.yaml)
- [manifests/grid-service.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-service.yaml)
- [manifests/grid-ingress.yaml](/dd/home/balajid/git/grid2/reactflow-dashboard/manifests/grid-ingress.yaml)
- [scripts/deploy-k8s-static.sh](/dd/home/balajid/git/grid2/reactflow-dashboard/scripts/deploy-k8s-static.sh)

Deploy with:

```bash
scripts/deploy-k8s-static.sh
```

The deploy script builds the app, refreshes the `grid-static-assets` ConfigMap, and rolls the `grid-app` deployment.
