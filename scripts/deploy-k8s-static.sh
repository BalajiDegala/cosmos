#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KUBECONFIG_PATH="${GRID_KUBECONFIG:-$HOME/.kube/config}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

cd "$ROOT_DIR"

GENERATE_SOURCEMAP=false npm run build

CSS_SOURCE="$(find "$ROOT_DIR/build/static/css" -maxdepth 1 -name 'main.*.css' -print -quit)"
JS_SOURCE="$(find "$ROOT_DIR/build/static/js" -maxdepth 1 -name 'main.*.js' ! -name '*.LICENSE.txt' -print -quit)"
LICENSE_SOURCE="$(find "$ROOT_DIR/build/static/js" -maxdepth 1 -name 'main.*.js.LICENSE.txt' -print -quit)"

if [[ -z "$CSS_SOURCE" || -z "$JS_SOURCE" || -z "$LICENSE_SOURCE" ]]; then
  echo "Missing build assets; expected CRA output in build/static." >&2
  exit 1
fi

CSS_NAME="$(basename "$CSS_SOURCE")"
JS_NAME="$(basename "$JS_SOURCE")"

sed \
  -e "s|/static/css/$CSS_NAME|/static/css/main.css|g" \
  -e "s|/static/js/$JS_NAME|/static/js/main.js|g" \
  "$ROOT_DIR/build/index.html" > "$TMP_DIR/index.html"

cp "$ROOT_DIR/build/manifest.json" "$TMP_DIR/manifest.json"
cp "$ROOT_DIR/build/robots.txt" "$TMP_DIR/robots.txt"
cp "$ROOT_DIR/build/favicon.ico" "$TMP_DIR/favicon.ico"
cp "$CSS_SOURCE" "$TMP_DIR/main.css"
cp "$JS_SOURCE" "$TMP_DIR/main.js"
cp "$LICENSE_SOURCE" "$TMP_DIR/main.js.LICENSE.txt"

KUBECONFIG="$KUBECONFIG_PATH" kubectl create configmap grid-static-assets \
  --from-file=index.html="$TMP_DIR/index.html" \
  --from-file=manifest.json="$TMP_DIR/manifest.json" \
  --from-file=robots.txt="$TMP_DIR/robots.txt" \
  --from-file=favicon.ico="$TMP_DIR/favicon.ico" \
  --from-file=main.css="$TMP_DIR/main.css" \
  --from-file=main.js="$TMP_DIR/main.js" \
  --from-file=main.js.LICENSE.txt="$TMP_DIR/main.js.LICENSE.txt" \
  --dry-run=client -o yaml > "$TMP_DIR/grid-static-assets.yaml"

KUBECONFIG="$KUBECONFIG_PATH" kubectl delete configmap grid-static-assets --ignore-not-found
KUBECONFIG="$KUBECONFIG_PATH" kubectl create -f "$TMP_DIR/grid-static-assets.yaml"

KUBECONFIG="$KUBECONFIG_PATH" kubectl apply -f "$ROOT_DIR/manifests/grid-service.yaml"
KUBECONFIG="$KUBECONFIG_PATH" kubectl apply -f "$ROOT_DIR/manifests/grid-ingress.yaml"
KUBECONFIG="$KUBECONFIG_PATH" kubectl apply -f "$ROOT_DIR/manifests/grid-deployment.yaml"
KUBECONFIG="$KUBECONFIG_PATH" kubectl rollout restart deployment/grid-app
KUBECONFIG="$KUBECONFIG_PATH" kubectl rollout status deployment/grid-app

KUBECONFIG="$KUBECONFIG_PATH" kubectl get deployment grid-app
KUBECONFIG="$KUBECONFIG_PATH" kubectl get service grid-service
KUBECONFIG="$KUBECONFIG_PATH" kubectl get ingress grid-ingress
