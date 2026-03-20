# Plan: Architecture — "David fragt"

German conversation-starter app that shows users random questions to spark discussions. Users browse by category, vote, favorite, share, and submit new questions (moderated by admins). Deployed as Docker images via GitHub Actions to GHCR.io.

---

## Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| Backend API | **Kotlin + Spring Boot 3.4** | Type-safe, robust, user preference |
| Database | **MongoDB 7** (Spring Data MongoDB) | Flexible schema, `$sample` for random, user preference |
| Frontend (Web) | **Next.js 16 (App Router)** | SSR for share links + SEO, React ecosystem |
| Auth | **NextAuth.js** (frontend) + **Spring Security** (backend) | Optional login, OAuth (Google, Apple), JWT |
| Push Notifications | **Web Push API** (VAPID) | Browser-native, no third-party dependency |
| Containerization | **Docker + Docker Compose** | Dev + prod deployment |
| CI/CD | **GitHub Actions → GHCR.io** | From day one, automated build + push |
| Native Apps | Deferred | Web-first strategy |

---

## Architecture Overview

```
[Browser/PWA] ──▶ [Next.js Frontend :3000] ──▶ [Spring Boot API :8080] ──▶ [MongoDB :27017]
                        │                              │
                   NextAuth.js                   Spring Security
                                                       │
                                                Web Push Service
```

### Monorepo Structure

```
david-fragt/
├── backend/                  # Kotlin + Spring Boot (io.ullmer)
│   ├── src/main/kotlin/
│   │   └── io/ullmer/
│   │       ├── config/       # Security, CORS, MongoDB config
│   │       ├── category/     # Category model, repo, service, controller
│   │       ├── question/     # Question model, repo, service, controller
│   │       ├── auth/         # Auth controllers, JWT/session handling
│   │       │                 # (Submissions merged into Question model)
│   │       ├── admin/        # Admin dashboard API, user/role management
│   │       ├── daily/        # Question-of-the-day scheduling + push
│   │       └── push/         # Web Push subscription + notification service
│   ├── src/test/kotlin/      # Unit tests (JUnit 5 + MockK)
│   ├── Dockerfile
│   └── build.gradle.kts      # Gradle 9.1.0, JDK 21 toolchain
├── frontend/                 # Next.js 16, React 19, Tailwind CSS v4
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx          # Home (server component)
│   │   │   ├── frage/[id]/       # Share page with OG meta
│   │   │   ├── (auth)/           # Login/register pages
│   │   │   └── admin/            # Admin dashboard (protected)
│   │   ├── components/           # QuestionCard, CategoryFilter, HomeClient
│   │   └── lib/                  # API client, types, utils
│   ├── Dockerfile
│   └── package.json
├── .github/workflows/
│   ├── backend.yml           # Test + build + push to GHCR.io
│   └── frontend.yml          # Lint + test + build + push to GHCR.io
├── docker-compose.yml        # Local dev: MongoDB + Backend + Frontend
├── docker-compose.prod.yml   # Prod: GHCR.io images + MongoDB
├── seed.js                   # MongoDB seed (6 categories, 50 questions)
└── README.md
```

---

## Data Model (MongoDB Collections)

### `categories`
```
{
  _id: ObjectId,
  name: String,              // e.g. "A oder B", "Würdest du eher"
  slug: String,              // URL-friendly, unique
  description: String,
  icon: String?,             // emoji or icon name
  sortOrder: Int,
  createdAt: DateTime
}
```

### `questions`
```
{
  _id: ObjectId,
  categoryId: ObjectId,      // ref → categories
  text: String,              // "Flugzeug: Gang, Mitte oder Fenster?"
  status: Enum,              // PUBLISHED | PENDING | REJECTED
  submittedBy: ObjectId?,    // ref → users (null if seeded by admin)
  votesUp: Int,
  votesDown: Int,
  faqs: [                    // embedded, admin-curated
    { question: String, answer: String }
  ],
  dailyDate: Date?,          // when it was/will be featured
  reviewedBy: ObjectId?,     // ref → users (admin/mod who reviewed)
  reviewNote: String?,       // reason for rejection
  createdAt: DateTime,
  publishedAt: DateTime?,
  reviewedAt: DateTime?
}
```

### `users`
```
{
  _id: ObjectId,
  email: String,             // unique, from OAuth
  name: String,
  avatarUrl: String?,
  role: Enum,                // USER | MODERATOR | ADMIN
  favorites: [ObjectId],     // refs → questions
  votes: [{ questionId: ObjectId, vote: UP|DOWN }],
  pushSubscriptions: [       // Web Push subscriptions (multi-device)
    { endpoint: String, keys: { p256dh, auth } }
  ],
  createdAt: DateTime
}
```

*(Submissions are merged into the `questions` collection — user-submitted questions start with status `PENDING` and include `reviewedBy`, `reviewNote`, `reviewedAt` fields.)*

---

## API Design (REST)

### Public (no auth)
- `GET /api/questions/random?category={slug}` — random question (MongoDB `$sample`)
- `GET /api/questions/{id}` — single question (for share links)
- `GET /api/categories` — list all categories
- `GET /api/questions/daily` — question of the day

### Authenticated (user)
- `POST /api/submissions` — submit a new question
- `POST /api/questions/{id}/vote` — upvote/downvote
- `POST /api/questions/{id}/favorite` — toggle favorite
- `DELETE /api/questions/{id}/favorite` — remove favorite
- `GET /api/me/favorites` — list user's favorites
- `POST /api/push/subscribe` — register push subscription
- `DELETE /api/push/unsubscribe` — remove push subscription

### Admin (role-based)
- `GET /api/admin/submissions` — moderation queue
- `PUT /api/admin/submissions/{id}` — approve/reject
- CRUD `/api/admin/questions` — manage all questions
- CRUD `/api/admin/categories` — manage categories
- `PUT /api/admin/questions/{id}/faqs` — manage FAQs for a question
- `POST /api/admin/daily/{questionId}` — set question of the day
- `GET /api/admin/users` — manage users + roles

---

## Phases & Progress

### Phase 1 — Scaffold + CI/CD ✅ COMPLETE
1. ✅ Monorepo with `backend/` and `frontend/`
2. ✅ Backend: Spring Boot scaffold (Gradle 9.1.0, Kotlin, Spring Data MongoDB, Spring Security)
3. ✅ Backend: Category + Question models, repos, services, controllers
4. ✅ Backend: 10 unit tests (JUnit 5 + MockK), all passing
5. ✅ Frontend: Next.js 16 scaffold (App Router, TypeScript, Tailwind CSS v4, React 19)
6. ✅ Frontend: QuestionCard, CategoryFilter, HomeClient components
7. ✅ Frontend: API client + types, share page (`/frage/[id]`) with OG meta
8. ✅ Frontend: 6 unit tests (Vitest + React Testing Library), all passing
9. ✅ Docker Compose (dev) with MongoDB + backend + frontend
10. ✅ Dockerfiles (multi-stage builds for both backend and frontend)
11. ✅ GitHub Actions workflows → GHCR.io (backend.yml + frontend.yml)
12. ✅ docker-compose.prod.yml with GHCR.io images
13. ✅ Seed script (6 categories, 50 German questions)
14. ✅ README

### Phase 2 — Auth + User Features ✅ COMPLETE
15. ✅ Backend: JWT auth (JwtTokenProvider, JwtAuthenticationFilter, AuthController, SecurityConfig)
16. ✅ Frontend: NextAuth.js v5 setup (Google OAuth) + SessionProvider + UserMenu
17. ✅ Backend + Frontend: Voting (upvote/downvote toggle with $inc)
18. ✅ Backend + Frontend: Favorites (toggle + /favoriten page)
19. ✅ Backend + Frontend: Question submission (/einreichen) — merged into Question model
20. ✅ Backend: 22 unit tests (JWT, User, Question with submit/review). Frontend: 6 tests passing.

### Phase 3 — Admin Dashboard
21. Backend: Admin API (CRUD questions, categories, moderation queue, user/role mgmt, FAQ editing)
22. Frontend: Admin pages (moderation queue, question mgmt, category mgmt, FAQ editing, user mgmt)
23. Role-based access control (ADMIN, MODERATOR, USER)
24. Unit tests for admin functionality

### Phase 4 — Daily Question + Push
25. Backend: Daily question scheduler (`@Scheduled`)
26. Backend: Web Push subscription + notification service (VAPID)
27. Frontend: Push subscription UI, "Frage des Tages" highlight on home
28. Unit tests for scheduler + push service

### Phase 5 — Polish + Launch
29. Responsive design, dark mode, animations
30. PWA manifest + service worker (installable)
31. Final testing + deployment

---

## Key Implementation Notes

### Random Question Display
- Backend: `$sample` aggregation pipeline with optional `$match` for category filter
- Frontend: Single card view, "Nächste Frage" button triggers new fetch
- Category filter chips at top

### Optional Authentication
- NextAuth.js with Google + Apple OAuth providers
- JWT passed to Spring Boot backend in `Authorization` header
- Spring Security validates JWT, extracts user/role
- Anonymous users can browse; login required for voting, favorites, submissions

### Moderation Flow
- User submits question → `questions` collection (status: PENDING)
- Admin sees queue in dashboard → reviews: approve (status → PUBLISHED) or reject (status → REJECTED)
- Review fields: `reviewedBy`, `reviewNote`, `reviewedAt` stored on the question itself
- Optional: push notification to submitter on approval

### Voting
- Upvote/downvote stored in `users.votes` array (prevents double-voting)
- Atomically increment `questions.votesUp`/`votesDown` via `$inc`

### Favorites
- Stored in `users.favorites` array
- Toggle endpoint (add/remove via `$addToSet`/`$pull`)

### Sharing
- Each question has a shareable URL: `/frage/{id}`
- Next.js SSR renders OG meta tags (title = question text, category as description)
- Native share dialog via Web Share API

### FAQ per Question
- Embedded subdocument array in `questions`
- Admin edits via dashboard
- Displayed as expandable accordion below the question card

### Question of the Day
- Scheduled job (Spring `@Scheduled`) picks a random unpublished-as-daily question
- Web Push notification sent to all subscribers via VAPID
- Highlighted on the home screen

### Admin Dashboard
- Roles: ADMIN (full access), MODERATOR (moderate submissions, manage questions)
- Pages: Moderation queue, Question management, Category management, User management
- Protected by role check in both frontend (middleware) and backend (Spring Security)

---

## Testing Strategy
- **Backend**: JUnit 5 + MockK for unit tests. Testcontainers (MongoDB) for repository/integration tests in CI.
- **Frontend**: Vitest + React Testing Library for component unit tests.
- No E2E tests. Manual testing for cross-browser verification.
- Tests run in CI on every PR, block merge on failure.

---

## Decisions
- **MongoDB** (user preference, flexible schema, `$sample` aggregation)
- **Kotlin + Spring Boot** (user preference)
- **Next.js** (best SSR for shareable question links)
- **Package: io.ullmer** (user preference)
- **Gradle 9.1.0** (required for JDK 25 compatibility)
- **CI/CD from day one** (GitHub Actions → GHCR.io)
- **No nginx in Docker Compose** (reverse proxy handled externally)
- **Unit tests only** (no Playwright/E2E), Testcontainers for backend integration tests
- **Monorepo** (single repo, shared Docker Compose)
- **Web-first**, native apps deferred
