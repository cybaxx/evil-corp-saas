# E-Corp Portal

A login portal modeled after E-Corp from *Mr. Robot*, with a Python Flask backend, Node.js Express frontend, and PostgreSQL database. Runs on Docker Compose or a K3s Kubernetes cluster.

```
E-Corp
In every home. In every hand.
```

## Stack

| Layer    | Tech                          |
|----------|-------------------------------|
| Frontend | Node.js + Express (port 3000) |
| Backend  | Python + Flask (port 5000)    |
| Database | PostgreSQL 16                 |

## Quick Start — Docker Compose

```bash
docker compose up -d
```

- Frontend: http://localhost:8080
- Backend API: http://localhost:5050

## Quick Start — K3s (Kubernetes)

```bash
chmod +x k8s/setup.sh
./k8s/setup.sh
```

- Portal: http://localhost:8888

The script creates a 1 CP + 3 worker k3d cluster, builds images, imports them, and deploys all manifests via Traefik ingress.

## Test Users

All users share the password `password123`.

| Username  | Role  |
|-----------|-------|
| `elliot`  | admin |
| `darlene` | user  |
| `mrrobot` | user  |

## API Endpoints

| Method | Path                  | Description      |
|--------|-----------------------|------------------|
| POST   | `/api/auth/login`     | Sign in          |
| POST   | `/api/auth/logout`    | Sign out         |
| GET    | `/api/auth/me`        | Current user     |
| GET    | `/api/records`        | List records     |
| POST   | `/api/records`        | Create record    |
| PUT    | `/api/records/:id`    | Update record    |
| DELETE | `/api/records/:id`    | Delete record    |

## Project Structure

```
evil-corp-saas/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app.py              # Flask API with auth + CRUD
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js            # Express static server
│   └── public/
│       ├── index.html       # E-Corp themed UI
│       ├── styles.css
│       └── app.js           # SPA login + dashboard
├── db/
│   └── init.sql             # Schema + seed data
└── k8s/
    ├── setup.sh             # k3d cluster + deploy
    ├── namespace.yaml
    ├── secrets.yaml
    ├── db.yaml
    ├── backend.yaml
    ├── frontend.yaml
    └── ingress.yaml
```
