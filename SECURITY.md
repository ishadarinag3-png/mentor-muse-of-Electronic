# Security Architecture & Cloud Run Deployment Guide

## 1. Gemini API Key Protection

- **Server-Side Isolation**: `@google/genai` is instantiated exclusively on the backend (`server.ts`, `src/lib/books/serverBookRegistry.ts`, `src/lib/ai/serverResearchEngine.ts`).
- **Zero Client Exposure**: No `VITE_GEMINI_API_KEY` or `process.env.GEMINI_API_KEY` exists in client-side code (`src/`). The production frontend build (`dist/`) is verified to contain zero references to `@google/genai` or API keys.
- **Secret Resolution Priority (`src/lib/server/geminiSecurity.ts`, `getServerGeminiApiKey`)**:
  1. `process.env.GEMINI_API_KEY` (injected via the host's secret store in production or `.env` locally; placeholder values are rejected).
  2. A Secret Manager volume mount at `process.env.GEMINI_SECRET_PATH` (default `/secrets/GEMINI_API_KEY`).
  There is no `GOOGLE_API_KEY` fallback in code.

---

## 2. Backend Security Protections (`src/lib/server/geminiSecurity.ts` & `server.ts`)

1. **HTTP Security Headers & Content Security Policy (CSP)** — set by `securityHeadersAndCorsMiddleware` (`src/lib/server/geminiSecurity.ts`); `X-Powered-By` is disabled in `server.ts`:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: SAMEORIGIN`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `X-Permitted-Cross-Domain-Policies: none`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()`
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - `Content-Security-Policy`: `default-src 'self'`; `script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://apis.google.com https://accounts.google.com` (`'unsafe-eval'` was removed in FA-022 — no `eval`/`new Function` exists in `src/`; `'unsafe-inline'` remains only until the inline MathJax config block is removed by FA-018); `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'self' https://*.google.com https://*.run.app https://*.googleusercontent.com`.
   - `/api/*` responses additionally carry `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate`.
2. **Authentication Gates (Firebase ID tokens, `src/middleware/auth.ts`)**:
   - Book uploads (`POST /api/books/upload`, `POST /api/books/upload-stream`) require a verified token (`requireAuth`) — anonymous upload to the publicly served `public/books/` directory is not possible (FA-003).
   - AI endpoints (`POST /api/ai/generate`, `POST /api/ai/research`) use a configuration-aware gate (FA-004): while no external provider key is configured, anonymous requests can only reach the free local deterministic engine; as soon as any provider key (`GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`/`NVIDIA_API_KEY`, `GLM_API_KEY`/`ZAI_API_KEY`, `HUGGINGFACE_API_KEY`/`HF_TOKEN`, `OPENAI_API_KEY`) is present, a verified token is required and is checked before any provider call.
   - `POST /api/books/:bookId/retrieval-test` always requires a verified token (it is a diagnostic, not a learner feature).
   - The server diagnostic suites (`GET /api/books/diagnostics/run`, `GET /api/books/diagnostics/phase2/run`) are registered only when `NODE_ENV !== 'production'` and return 404 in production (FA-021).
   - `GET`/`PUT /api/user/study-state` require a verified token, keyed on the token's `uid`.
3. **Sliding-Window Rate Limiting** (`createRateLimiter`, keyed on `req.ip` with Express `trust proxy` set to 1 for the single Render proxy hop — the raw `X-Forwarded-For` header is never trusted directly, FA-020):
   - AI endpoints (`/api/ai/generate`, `/api/ai/research`, `/api/books/:bookId/retrieval-test`): 30 requests / 60 seconds per IP (configurable via `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX_REQUESTS`).
   - Book upload endpoints (`/api/books/upload`, `/api/books/upload-stream`): 10 requests / 60 seconds per IP.
   - Returns HTTP `429 Too Many Requests` with `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` headers.
4. **Input Validation & Token Limits**:
   - Rejects malformed JSON (`400 INVALID_JSON`) and oversized bodies (`413 PAYLOAD_TOO_LARGE`; 512 KB general limit, 50 MB only on the legacy base64 upload route).
   - `/api/ai/generate`: non-object bodies and empty prompts rejected; prompt capped at 12,000 chars, system instruction at 16,000 chars, context at 20 messages × 4,000 chars; requested model names are normalised to the server allowlist (unknown names fall back to the default model); output capped at 2,048 tokens (`DEFAULT_MAX_OUTPUT_TOKENS`).
   - `/api/ai/research`: query capped at 500 chars.
5. **Secure File Upload & Path Traversal Prevention**:
   - Both upload routes require authentication (see item 2) and check the first 5 bytes of the file for the `%PDF-` magic header (`0x25 0x50 0x44 0x46 0x2D`); the stored filename is sanitised and forced to a `.pdf` extension.
   - Enforces a strict 100 MB ceiling on both routes and aborts oversized streams immediately.
   - Computes SHA-256 file integrity hashes during streaming.
   - Validates all file paths via `resolveSafeBookPath()` using `path.resolve()` prefix checks to prevent `../` path traversal.
6. **KaTeX Mathematical Rendering Hardening**:
   - `LaTeXRenderer.tsx` and `MathRenderer.tsx` enforce `trust: false`, `maxSize: 20`, `maxExpand: 500`, and strip dangerous macros (`\href`, `\url`, `\htmlData`, `\includegraphics`, `javascript:`).
   - The MathJax CDN script in `index.html` is pinned to an exact version (`mathjax@3.2.2`) and carries a Subresource Integrity hash (`integrity="sha384-…"`, `crossorigin="anonymous"`, FA-024), as does the KaTeX stylesheet.

---

## 3. Configuring Production Secrets in Google Cloud Run

### Step 1: Store Secrets in Google Cloud Secret Manager
```bash
# Store Gemini API Key
echo -n "YOUR_PRODUCTION_GEMINI_API_KEY" | gcloud secrets create GEMINI_API_KEY \
  --project=intelligent-cosine-kghtt \
  --replication-policy="automatic" \
  --data-file=-

# Store Cloud SQL Password
echo -n "YOUR_SQL_PASSWORD" | gcloud secrets create SQL_PASSWORD \
  --project=intelligent-cosine-kghtt \
  --replication-policy="automatic" \
  --data-file=-
```

### Step 2: Grant Secret Accessor Role to Cloud Run Service Account
```bash
gcloud projects add-iam-policy-binding intelligent-cosine-kghtt \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### Step 3: Deploy to Cloud Run with Secret Mounting
```bash
gcloud run deploy electronics-engineering-mentor \
  --project=intelligent-cosine-kghtt \
  --region=asia-southeast1 \
  --source=. \
  --port=3000 \
  --set-env-vars="NODE_ENV=production,SQL_HOST=YOUR_SQL_HOST,SQL_DB_NAME=postgres,SQL_USER=postgres" \
  --set-secrets="GEMINI_API_KEY=GEMINI_API_KEY:latest,SQL_PASSWORD=SQL_PASSWORD:latest" \
  --allow-unauthenticated
```
