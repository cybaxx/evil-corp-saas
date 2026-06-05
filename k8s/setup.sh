#!/usr/bin/env bash
set -euo pipefail

CLUSTER="ecorp"
AGENTS=3

echo "=== Deleting existing cluster (if any) ==="
k3d cluster delete "$CLUSTER" 2>/dev/null || true

echo "=== Creating K3d cluster: 1 control plane + $AGENTS workers ==="
k3d cluster create "$CLUSTER" \
  --agents "$AGENTS" \
  --port "8888:80@loadbalancer" \
  --port "4443:443@loadbalancer"

echo ""
echo "=== Building backend image ==="
docker compose build backend
echo "=== Building frontend image ==="
docker compose build frontend

echo "=== Loading images into k3d ==="
k3d image import evil-corp-saas-backend:latest evil-corp-saas-frontend:latest -c "$CLUSTER"

echo "=== Applying k8s manifests ==="
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/db.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml

echo ""
echo "=== Waiting for pods ==="
kubectl -n ecorp wait --for=condition=ready pod -l app=db --timeout=180s
kubectl -n ecorp wait --for=condition=ready pod -l app=backend --timeout=180s
kubectl -n ecorp wait --for=condition=ready pod -l app=frontend --timeout=180s

echo ""
echo "=== Done. Cluster nodes ==="
kubectl get nodes
echo ""
echo "=== Pods ==="
kubectl -n ecorp get pods
echo ""
echo "E-Corp Portal: http://localhost:8888"
