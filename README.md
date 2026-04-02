# FTTH Network Map

A web application to visualize fiber-optic (FTTH) network infrastructure on an interactive map. Built with PostGIS for spatial data storage, a Node.js/Express REST API, and a React + Leaflet frontend.

## Prerequisites

- [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/) installed and running.

## Quick Start

```bash
docker-compose up --build
```

Once all services are running:

- **Frontend:** http://localhost
- **Backend API:** http://localhost:3001/api

## API Endpoints

### Sites

| Method | Endpoint         | Description                  | Body (JSON)                          |
|--------|------------------|------------------------------|--------------------------------------|
| GET    | /api/sites       | List all sites (GeoJSON)     | —                                    |
| POST   | /api/sites       | Create a new site            | `{ name, type, lng, lat }`           |
| DELETE | /api/sites/:id   | Delete a site by ID          | —                                    |

**Site types:** `OLT`, `ONU`, `Splitter`, `Cabinet`

### Links

| Method | Endpoint         | Description                  | Body (JSON)                          |
|--------|------------------|------------------------------|--------------------------------------|
| GET    | /api/links       | List all links (GeoJSON)     | —                                    |
| POST   | /api/links       | Create a link between sites  | `{ name, site_from, site_to }`       |
| DELETE | /api/links/:id   | Delete a link by ID          | —                                    |

**Example — add a site:**

```bash
curl -X POST http://localhost:3001/api/sites \
  -H "Content-Type: application/json" \
  -d '{"name": "OLT-Central", "type": "OLT", "lng": -74.006, "lat": 40.7128}'
```

**Example — add a link:**

```bash
curl -X POST http://localhost:3001/api/links \
  -H "Content-Type: application/json" \
  -d '{"name": "Core Link 1", "site_from": 1, "site_to": 2}'
```

## Development Without Docker

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env if your PostgreSQL instance has different credentials
npm install
npm run dev
```

Requires a running PostgreSQL instance with the PostGIS extension available.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` requests to `http://backend:3001`. For local development without Docker, update `vite.config.js` to proxy to `http://localhost:3001` instead.

## Environment Variables

The backend reads the following environment variables (see `backend/.env.example`):

| Variable            | Default      | Description                          |
|---------------------|--------------|--------------------------------------|
| `POSTGRES_HOST`     | `db`         | PostgreSQL hostname                  |
| `POSTGRES_PORT`     | `5432`       | PostgreSQL port                      |
| `POSTGRES_DB`       | `ftthmap`    | Database name                        |
| `POSTGRES_USER`     | `ftth`       | Database user                        |
| `POSTGRES_PASSWORD` | `ftthpass`   | Database password                    |
| `PORT`              | `3001`       | Port the Express server listens on   |

## Architecture

```
┌─────────────┐     HTTP      ┌──────────────────┐     SQL/PostGIS    ┌────────────────────┐
│   Browser   │ ─────────── → │  Node.js/Express │ ─────────────── → │  PostgreSQL+PostGIS│
│ React+Leaflet│ ← ─────────  │  REST API :3001  │ ← ───────────── │  (sites, links)    │
└─────────────┘   GeoJSON     └──────────────────┘                   └────────────────────┘
```
