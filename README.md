# David fragt

Questions that spark real conversations.

David fragt is a German conversation app with curated prompts across multiple categories (for example A or B, Deep Talk, Getting to Know Each Other, Party). The project consists of a Next.js frontend, a Kotlin/Spring Boot backend, and MongoDB.

## Highlights

- Category-based questions and random prompts
- Question submission with moderation workflow
- Admin area with login, passkeys, and data tools
- Docker setup for local development and production
- CI with automated build and push of multi-arch images to GHCR

## Architecture

- Frontend: Next.js 16, React 19, Tailwind CSS v4
- Backend: Kotlin, Spring Boot 3.4, Spring Security, MongoDB
- Database: MongoDB 7
- Deployment: Docker Compose + GHCR Images

## Prerequisites

- Node.js 20+
- Java 21+
- Docker + Docker Compose
- Optional locally: `mongosh` (for seed script)

## Quickstart (Local)

### Option A: Mixed Setup (MongoDB in Docker, apps local)

1. Start MongoDB:

```bash
docker compose up -d mongodb
```

2. Start the backend:

```bash
cd backend
./gradlew bootRun
```

3. Start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Available at:

- Frontend: http://localhost:3000
- Backend: http://localhost:8080

### Option B: Everything in Docker

```bash
docker compose up --build
```

Available at:

- Frontend: http://localhost:3000
- Backend: http://localhost:8080

## Seed the Database

From the repository root:

```bash
mongosh mongodb://localhost:27017/davidfragt ./seed.js
```

## Configuration

### Backend (key environment variables)

- `MONGODB_URI` (Default: `mongodb://localhost:27017/davidfragt`)
- `FRONTEND_URL` (Default: `http://localhost:3000`)
- `ADMIN_USERNAME` (Default: `admin`)
- `ADMIN_PASSWORD` (Default: `admin`)
- `LOG_LEVEL` (Default: `DEBUG`)

### Frontend (key environment variables)

- `API_URL` (server-side backend access, for example `http://backend:8080` in Docker network)
- `PUBLIC_API_URL` (browser-side backend access, for example `http://localhost:8080` locally or `https://api.example.com` in production)
- `PUBLIC_SITE_URL` (public frontend URL)

## Testing and Quality

```bash
# Backend
cd backend
./gradlew test

# Frontend
cd frontend
npm run lint
npm test
```

## Production

For production, this repository uses prebuilt GHCR images via `docker-compose.prod.yml`.

1. Create `.env` in the repository root (example):

```env
MONGODB_URI=mongodb://mongodb:27017/davidfragt

FRONTEND_DOMAIN=fragen.example.com
BACKEND_DOMAIN=api.fragen.example.com

ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-me
```

2. Start deployment:

```bash
docker compose -f docker-compose.prod.yml up -d
```

Note: The production compose file expects an external Docker network named `traefik`.

## CI/CD

GitHub Actions runs tests on push/PR and builds multi-arch containers (`linux/amd64`, `linux/arm64`) on pushes to `main` for:

- `ghcr.io/daullmer/david-fragt/frontend`
- `ghcr.io/daullmer/david-fragt/backend`

## Project Structure

```text
.
├── backend/
│   ├── src/
│   └── build.gradle.kts
├── frontend/
│   ├── src/
│   └── package.json
├── docker-compose.yml
├── docker-compose.prod.yml
├── seed.js
└── .github/workflows/
```
