#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KUBECONFIG_PATH="${GRID_KUBECONFIG:-$HOME/.kube/config}"
IMAGE_REPOSITORY="${GRID_IMAGE_REPOSITORY:-docker.io/balajidd/grid-dashboard}"
IMAGE_TAG="${GRID_IMAGE_TAG:-v1.0.0}"
IMAGE="${GRID_IMAGE:-$IMAGE_REPOSITORY:$IMAGE_TAG}"
BUILD_IMAGE="${GRID_BUILD_IMAGE:-true}"
PUSH_IMAGE="${GRID_PUSH_IMAGE:-true}"

cd "$ROOT_DIR"

if [[ "$BUILD_IMAGE" == "true" ]]; then
  docker build -t "$IMAGE" .
fi

if [[ "$PUSH_IMAGE" == "true" ]]; then
  docker push "$IMAGE"
fi

KUBECONFIG="$KUBECONFIG_PATH" kubectl apply -f "$ROOT_DIR/manifests/grid-runtime-config.yaml"
KUBECONFIG="$KUBECONFIG_PATH" kubectl apply -f "$ROOT_DIR/manifests/grid-service.yaml"
KUBECONFIG="$KUBECONFIG_PATH" kubectl apply -f "$ROOT_DIR/manifests/grid-ingress.yaml"
KUBECONFIG="$KUBECONFIG_PATH" kubectl apply -f "$ROOT_DIR/manifests/grid-deployment.yaml"
KUBECONFIG="$KUBECONFIG_PATH" kubectl set image deployment/grid-app grid="$IMAGE"
KUBECONFIG="$KUBECONFIG_PATH" kubectl rollout restart deployment/grid-app
KUBECONFIG="$KUBECONFIG_PATH" kubectl rollout status deployment/grid-app

KUBECONFIG="$KUBECONFIG_PATH" kubectl get deployment grid-app
KUBECONFIG="$KUBECONFIG_PATH" kubectl get service grid-service
KUBECONFIG="$KUBECONFIG_PATH" kubectl get ingress grid-ingress
