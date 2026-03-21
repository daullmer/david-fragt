# David fragt

> Fragen, die zum Reden bringen.

German conversation-starter app with curated questions across categories like "A oder B", "Würdest du eher", "Deep Talk", and more.

## Tech Stack

- **Backend:** Kotlin + Spring Boot 3.4, Spring Data MongoDB
- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS v4
- **Database:** MongoDB 7
- **CI/CD:** GitHub Actions → GHCR.io

## Prerequisites

- Java 21+ (JDK)
- Node.js 20+
- MongoDB 7 (or Docker)
- Docker & Docker Compose (for containerized setup)

## Local Development

### 1. Start MongoDB via Docker

```bash
docker compose up mongodb
```

This starts only the MongoDB container on `localhost:27017`.

### 2. Start the Backend

```bash
cd backend
./gradlew bootRun
```

Runs on http://localhost:8080 and connects to MongoDB at `localhost:27017` by default.

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on http://localhost:3000 and talks to the backend at `localhost:8080`.

### Seed the database

```bash
mongosh mongodb://localhost:27017/davidfragt seed.js
```

## Full Docker Setup

To run **everything** (MongoDB, backend, frontend) in containers:

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

## Testing

```bash
# Backend
cd backend && ./gradlew test

# Frontend
cd frontend && npm test
```

## Production Deployment

1. Create a `.env` file:

```env
JWT_SECRET=your-secure-secret-minimum-32-characters
CORS_ORIGINS=https://your-domain.com
API_URL=https://api.your-domain.com
```

2. Deploy:

```bash
docker compose -f docker-compose.prod.yml up -d
```

## Project Structure

```
├── backend/          # Kotlin + Spring Boot API
├── frontend/         # Next.js frontend
├── docker-compose.yml       # Dev environment
├── docker-compose.prod.yml  # Production (GHCR.io images)
├── seed.js           # MongoDB seed data
└── .github/workflows/       # CI/CD pipelines
```
