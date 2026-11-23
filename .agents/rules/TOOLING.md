---
applyTo: ['frontend/**', 'backend/**', 'docker-compose.yml']
---

# Tooling & Configuration

## TypeScript

### Rule TL.TS.1: Strict TypeScript Configuration

**Applies to:** `frontend/tsconfig.app.json`

**Convention:** Frontend TypeScript enforces strict options to catch errors at compile time.

**Configuration:**
```json
{
  "compilerOptions": {
    "target": "es2023",
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "jsx": "react-jsx"
  }
}
```

**Evidence:** [tsconfig.app.json:10-14](frontend/tsconfig.app.json#L10-L14)

**Benefits:**
- Catches unused code before runtime
- Prevents case statement bugs
- Forces explicit exports
- IDE autocomplete more accurate

**Enforcement:** `npm run build` fails if TypeScript errors exist.

---

## ESLint

### Rule TL.ESL.1: ESLint Validation Required

**Applies to:** `frontend/**/*.{ts,tsx}`

**Convention:** All TypeScript/JSX files must pass ESLint, especially React hooks rules.

**Configuration:** [eslint.config.js](frontend/eslint.config.js)

**Active Rules:**
- `@eslint/js.configs.recommended` - Basic rules
- `tseslint.configs.recommended` - TypeScript rules
- `reactHooks.configs.flat.recommended` - React hooks validation
- `reactRefresh.configs.vite` - React refresh rules

**Commands:**
```bash
npm run lint                 # Check all files
npm run lint -- --fix      # Auto-fix issues
```

**Enforcement:**
- Pre-commit hook (recommended setup)
- CI/CD blocks merge if lint fails
- IDE shows errors real-time

**Critical:** React hooks rules prevent infinite loops and missing dependencies.

---

## Frontend Build & Dev

### Rule TL.FE.1: Vite Configuration

**Applies to:** `frontend/vite.config.ts`

**Convention:** Vite configured for React development with Tailwind integration.

**Key Settings:**
```typescript
server: {
  host: "0.0.0.0",          // Accessible from Docker host
  proxy: {
    "/api": {
      target: "http://backend:8000",  // Routes API calls to backend
      changeOrigin: true,
    },
  },
},
plugins: [react(), tailwindcss()],
```

**Evidence:** [vite.config.ts:7-14](frontend/vite.config.ts#L7-L14)

**Commands:**
- Dev: `npm run dev` (from frontend dir or `docker compose up`)
- Build: `npm run build`
- Preview: `npm run preview`

**Enforcement:** Hot-reload must work without manual refresh.

---

## Backend Environment

### Rule TL.BE.1: Python Version & Dependencies

**Applies to:** `backend/requirements.txt`, `backend/Dockerfile`

**Convention:** Python 3.13-slim with specific pinned versions.

**Core Dependencies:**
```
fastapi          # Web framework
uvicorn[standard] # ASGI server
pytest            # Testing
pytest-cov        # Coverage
httpx             # HTTP client for tests
debugpy           # Remote debugging
```

**Evidence:**
- [requirements.txt](backend/requirements.txt)
- [Dockerfile](backend/Dockerfile#L1) `FROM python:3.13-slim`

**Commands:**
```bash
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
pytest
```

**Enforcement:** Version mismatches cause incompatibilities. Freeze versions in requirements.txt.

---

### Rule TL.BE.2: Uvicorn with Debugpy

**Applies to:** `backend/Dockerfile`

**Convention:** Backend runs with debugpy listener for remote debugging.

**Configuration:**
```dockerfile
CMD ["python", "-m", "debugpy", "--listen", "0.0.0.0:5678", 
     "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", 
     "--port", "8000", "--reload"]
```

**Evidence:** [backend/Dockerfile:12](backend/Dockerfile#L12)

**Benefits:**
- Hot-reload enabled (`--reload`)
- Debugger accessible on port 5678
- Production should remove debugpy

**Ports:**
- 8000: API endpoint
- 5678: Debugger

---

## Docker Compose

### Rule TL.DC.1: Services Configuration

**Applies to:** `docker-compose.yml`

**Convention:** Frontend and Backend services with volumes for hot-reload.

**Services:**
```yaml
frontend:
  build: ./frontend
  ports: ["5173:5173"]
  volumes: ["./frontend:/app", "/app/node_modules"]
  depends_on: [backend]

backend:
  build: ./backend
  ports: ["8000:8000", "5678:5678"]
  volumes: ["./backend:/app"]
```

**Evidence:** [docker-compose.yml](docker-compose.yml)

**Volumes:** 
- Mount source code for live reload
- Exclude node_modules/dependencies (use volume exclusion)

**Network:** Services communicate via Docker network (e.g., `http://backend:8000`)

**Commands:**
```bash
docker compose up --build              # Start all
docker compose down                    # Stop all
docker compose logs -f backend         # Watch backend logs
```

---

### Rule TL.DC.2: Port Mapping

**Applies to:** `docker-compose.yml`

**Convention:** Ports explicitly mapped and documented.

**Port Usage:**
- 5173: Frontend (Vite dev server)
- 8000: Backend API
- 5678: Backend debugger

**URLs in Development:**
- Frontend: `http://localhost:5173`
- API: `http://localhost:8000`
- Docs: `http://localhost:8000/docs` (Swagger)
- Debugger: `localhost:5678`

**Risk:** Port conflicts cause "address already in use" errors. Use docker compose to manage.

---

## Package Management

### Rule TL.PKG.1: Frontend Dependencies

**Applies to:** `frontend/package.json`

**Convention:** Pin exact versions for reproducible builds.

**Core Packages:**
```json
"dependencies": {
  "react": "^19.2.4",
  "react-dom": "^19.2.4",
  "recharts": "^3.8.1",
  "tailwindcss": "^4.2.2",
  "lucide-react": "^1.8.0"
},
"devDependencies": {
  "typescript": "~6.0.2",
  "vite": "^8.0.4",
  "vitest": "^4.1.4"
}
```

**Evidence:** [package.json](frontend/package.json)

**Commands:**
```bash
npm install          # Install from lock file
npm install --save   # Add new dependency
npm update           # Update existing
npm ci               # CI: use lock file strictly
```

**Enforcement:** Lock file (`package-lock.json`) must be committed.

---

## Build Validation

### Rule TL.BUILD.1: Pre-Deployment Checks

**Applies to:** Frontend build, Backend tests

**Commands to run before merge:**

**Frontend:**
```bash
npm install
npm run lint       # Must pass
tsc -b            # TypeScript check
npm run test      # Unit tests
npm run build     # Production build
```

**Backend:**
```bash
pip install -r requirements.txt
pytest            # All tests
pytest --cov      # Coverage report
```

**Enforcement:** CI/CD pipeline enforces these checks.

---

## Development Workflow

### Rule TL.DEV.1: Local Development Setup

**Applies to:** All developers

**Prerequisites:**
- Docker & Docker Compose
- VS Code (recommended)
- Python 3.13 (for local backend debugging)
- Node.js 24+ (for local frontend debugging)

**Steps:**
```bash
git clone <repo>
cd ai-eng-financial-dashboard-context-project-usama
docker compose up --build

# Frontend: http://localhost:5173
# Backend: http://localhost:8000
# Docs: http://localhost:8000/docs
```

**Hot-reload:** Changes in code should reflect without rebuild.

**Enforcement:** All developers use docker compose for consistency.

---

### Rule TL.DEV.2: IDE Extensions

**Applies to:** VS Code configuration

**Recommended Extensions:**
- ESLint (dbaeumer.vscode-eslint)
- Prettier (esbenp.prettier-vscode)
- Tailwind CSS IntelliSense (bradlc.vscode-tailwindcss)
- Python (ms-python.python)
- Pylance (ms-python.vscode-pylance)
- Thunder Client or REST Client (for API testing)

**EditorConfig:** `.editorconfig` (future) for consistent formatting

---

