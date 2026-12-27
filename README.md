# Krikbuzz – Real-Time Cricket Match Centre

Krikbuzz is a cricket match-centre application with a React and Vite frontend and a Spring Boot backend. It combines REST APIs for accounts, matches, and ball history with STOMP over WebSocket for live ball updates.

> **Current scope:** The `demo` match is the live simulator match. Match listing data is currently a fixed demo response. The frontend does not claim support for features whose backend endpoints do not exist.

## Objectives

- Present match information and ball-by-ball commentary in a responsive interface.
- Stream live balls over STOMP and recover missed balls after reconnecting.
- Keep the latest ball sequence and ignore duplicate or older sequence numbers.
- Provide account signup and login using the backend's JWT response.
- Clearly identify features that still require backend implementation.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, JavaScript, Vite, CSS3 |
| Frontend libraries | Axios, STOMP.js (`@stomp/stompjs`), React Router DOM, Lucide React |
| Backend | Java 17, Spring Boot 3.5.3, Spring Web, Spring Security, Spring Data JPA |
| Database | MySQL |
| Live messaging | STOMP over a native WebSocket endpoint; Spring's simple broker |
| Build and tests | npm, Maven Wrapper, JUnit / Spring Boot Test |

The backend registers a native WebSocket endpoint; SockJS is not enabled.

## Implemented features

- Responsive home, login, signup, live match centre, and leaderboard pages.
- Match cards use the response from `GET /api/matches`.
- Signup and login call the backend endpoints and retain the returned token for the current browser tab.
- Authenticated REST requests include the JWT as a Bearer token.
- Live match centre connects to STOMP, displays connection status, ball commentary, and runs calculated from received ball data.
- On every STOMP connection, the frontend fetches missed balls from REST using the last received sequence, sorts them, then subscribes to the live topic from that sequence.
- Duplicate and older ball sequence numbers are ignored. Commentary is limited to the latest 250 entries; innings run totals are accumulated separately.
- Ball data has no wicket field, so the frontend does not calculate or assume wickets.
- Vite proxies `/api` and `/ws` to the local backend during development.

## Project structure

```text
.
├── index.html
├── package.json
├── package-lock.json
├── vite.config.mjs
├── pom.xml
├── websocket-test.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── components/             # Navbar, match/score/commentary and feature cards
    ├── context/                # Authentication context
    ├── hooks/                  # Live match WebSocket hook
    ├── pages/                  # Home, login, signup, match, leaderboard
    ├── services/               # Axios API client
    ├── styles/                 # Responsive application styles
    ├── utils/                  # Ball ordering and score helpers
    ├── main/
    │   ├── java/com/example/demo/
    │   │   ├── config/         # Security, JWT, WebSocket and replay config
    │   │   ├── controller/     # Auth, health, match and ball controllers
    │   │   ├── dto/
    │   │   ├── entity/
    │   │   ├── repository/
    │   │   └── service/
    │   └── resources/
    │       └── application.properties
    ├── postman/                # API collection and environment
    └── test/java/com/example/demo/
```

`dist/`, `target/`, and `node_modules/` are generated directories and are not source files.

## Backend setup

### Requirements

- Java 17
- MySQL
- The Maven Wrapper included in this repository

### Configure and run

1. Start MySQL and create the database named `krikbuzz_db` if it does not already exist:

   ```sql
   CREATE DATABASE krikbuzz_db;
   ```

2. Set the datasource username and password in your environment. The database URL defaults to the local `krikbuzz_db` database and can be overridden with `SPRING_DATASOURCE_URL`. In PowerShell, set `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` to your local MySQL credentials. Do not put credential values in this file or commit them.

3. Set `JWT_SECRET` to a newly generated random value of at least 32 UTF-8 bytes. The backend requires it to start. Changing this value invalidates JWTs previously issued with another key.

4. From the same PowerShell window, start Spring Boot:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

The backend listens on port `8080`. Hibernate is configured with `ddl-auto=update`, so JPA updates the schema when the application starts. The configured database must be reachable.

## Frontend setup

### Requirements

- Node.js and npm

From the project root:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`). The Vite development server proxies API and WebSocket traffic to `http://localhost:8080`.

The app's defaults use this proxy. For optional Vite overrides, copy `.env.example` to `.env.local`; `.env.local` is ignored by Git.

To create a production build:

```powershell
npm run build
```

The generated site is written to `dist/`. The Vite proxy is for development and does not apply to production builds. Production hosting should provide a same-origin reverse proxy, or configure `VITE_API_BASE_URL` and `VITE_WS_URL` for the deployed backend and configure the backend's matching CORS policy. `VITE_API_BASE_URL` should include the `/api` path.

## REST API

Base URL: `http://localhost:8080`

| Method | Path | Request | Response / behavior |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health response: `{"status":"ok"}` |
| `POST` | `/api/auth/signup` | `{"name":"…","email":"…","password":"…"}` | `201 Created`; returns an auth response containing `token` and `user` |
| `POST` | `/api/auth/login` | `{"email":"…","password":"…"}` | Returns the same auth response shape as signup |
| `GET` | `/api/matches` | — | Array of match objects. The current controller returns one fixed `demo` match |
| `GET` | `/api/matches/{matchId}/balls?since={seq}` | `since` is optional and defaults to `0` | Balls for the match with `seq` greater than `since`, ordered ascending by sequence |

The auth response's `user` object contains `id`, `name`, `email`, and `role`. The ball response uses the `Ball` entity fields: `id`, `matchId`, `seq`, `innings`, `overNumber`, `ballNumber`, `runs`, and `commentary`.

The match list is currently hard-coded in `MatchController`; its displayed score and overs are demo fields, not a dynamically calculated scoreboard.

### Auth and access

- Signup and login are public endpoints. Passwords are encoded by Spring Security's BCrypt password encoder.
- A successful auth response contains a JWT and user details. The frontend stores these in `sessionStorage` and sends `Authorization: Bearer <token>` on REST requests.
- The backend validates Bearer tokens for protected requests. Health, auth, match `GET` routes, and `/ws/**` are configured as public.
- `sessionStorage` is tab-scoped but accessible to JavaScript. It is not equivalent to an HttpOnly cookie. The signing key is supplied through `JWT_SECRET`; use a unique, properly managed key and consider an HttpOnly, Secure cookie-based auth design for production.

Do not commit database credentials, signing keys, tokens, or other private values.

## STOMP WebSocket and ball replay

- WebSocket endpoint: `ws://localhost:8080/ws`
- Live topic: `/topic/matches/{matchId}/balls`
- Demo match topic: `/topic/matches/demo/balls`
- Live ball messages are JSON representations of the `Ball` entity.

For replay, the frontend performs `GET /api/matches/{matchId}/balls?since={lastSeq}` after each successful STOMP connection. It processes the response in sequence order and then subscribes with the current sequence in the destination:

```text
/topic/matches/demo/balls?since=123
```

The backend replay interceptor also recognizes a `since` STOMP header. It sends stored balls after the supplied sequence before releasing queued live messages, preserving ordering and preventing replay/live overlap from delivering duplicate sequences. The frontend independently ignores any ball whose `seq` is not greater than its latest accepted sequence.

`SimulatorService` generates a ball for `demo` approximately every three seconds and publishes it to `/topic/matches/demo/balls`. The over number is zero-based in the stored model; the frontend formats the over and ball number for display. Runs are summed from available ball data by innings. There is no wicket field in the current `Ball` model.

The backend also declares an `/app/replay` STOMP message handler that accepts `matchId` and `since`. The current frontend uses the REST replay endpoint and subscription replay instead.

## Testing and build verification

Run the backend tests:

```powershell
.\mvnw.cmd test
```

Build the frontend:

```powershell
npm run build
```

Check frontend dependency advisories:

```powershell
npm audit
```

An optional Node-based WebSocket diagnostic script is available:

```powershell
node .\websocket-test.js
```

It requires the backend to be running and is a diagnostic script, not an npm test suite. There is currently no `npm test` script.

## Screenshots

Add screenshots under `docs/screenshots/` and replace these placeholders:

| Screen | Placeholder |
| --- | --- |
| Home and match list | `docs/screenshots/home.png` |
| Live match centre | `docs/screenshots/live-match.png` |
| Login / signup | `docs/screenshots/auth.png` |
| Mobile layout | `docs/screenshots/mobile.png` |

## Known limitations

- **Predictions:** No prediction submission or scoring endpoints exist.
- **Leaderboard:** No leaderboard or prediction-points endpoint exists.
- **Chat:** No match chat endpoint exists.
- **Ask Match AI:** No AI question/answer endpoint exists.
- The frontend shows these areas as unavailable instead of sending requests to nonexistent APIs.
- The match list currently returns fixed demo content. The live ball simulator only publishes for match ID `demo`.
- Scores can only include run data present in ball messages. Wickets, batting/bowling statistics, and other absent fields cannot be calculated.
- Database credentials and the JWT signing key must be managed outside source code. The backend will not start if `JWT_SECRET` is missing or shorter than 32 UTF-8 bytes.
