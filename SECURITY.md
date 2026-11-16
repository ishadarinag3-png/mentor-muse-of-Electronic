# Security Architecture & Cloud Run Deployment Guide

## 1. Gemini API Key Protection

- **Server-Side Isolation**: `@google/genai` is instantiated exclusively on the backend (`server.ts`, `src/lib/books/serverBookRegistry.ts`, `src/lib/research/serverResearchEngine.ts`).
- **Zero Client Exposure**: No `VITE_GEMINI_API_KEY` or `process.env.GEMINI_API_KEY` exists in client-side code (`src/`). The production frontend build (`dist/`) is verified to contain zero references to `@google/genai` or API keys.
- **Secret Resolution Priority (`src/lib/server/geminiSecurity.ts`)**:
  1. `process.env.GEMINI_API_KEY` (injected via Google Cloud Run Secret Manager in production or `.env` locally).
  2. `process.env.GOOGLE_API_KEY` fallback.

---

## 2. Backend Security Protections (`src/lib/server/geminiSecurity.ts` & `server.ts`)

1. **HTTP Security Headers & Content Security Policy (CSP)**:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: SAMEORIGIN`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(self), geolocation=()`
   - `Content-Security-Policy` restricting `script-src`, `object-src 'none'`, `base-uri 'self'`, and `frame-ancestors 'self' https://*.google.com`.
2. **Sliding-Window Rate Limiting**:
   - Standard AI endpoints (`/api/ai/generate`, `/api/ai/lesson`, `/api/ai/Circuit`, `/api/ai/datasheet`): 30 requests / 60 seconds per IP.
   - Expensive RAG & Research endpoints (`/api/ai/research`, `/api/books/ask`, `/api/books/upload-stream`, `/api/books/index`): 12 requests / 60 seconds per IP.
   - Returns HTTP `429 Too Many Requests` with `Retry-After`, `X-RateLimit-Limit`, and `X-RateLimit-Remaining` headers.
3. **Input Validation & Token Limits**:
   - Rejects malformed JSON, non-object bodies, disallowed model names, oversized prompts (`> 60,000` chars), and caps `maxOutputTokens` (`<= 8192`).
4. **Secure File Upload & Path Traversal Prevention**:
   - Verifies `Content-Type: application/pdf` and checks the first 5 bytes of the binary stream for the `%PDF-` magic header (`0x25 0x50 0x44 0x46 0x2D`).
   - Enforces a strict 500 MB streaming byte ceiling and aborts oversized streams immediately.
   - Computes SHA-256 file integrity hashes during streaming.
   - Validates all file paths via `resolveSafeBookPath()` using `path.resolve()` prefix checks to prevent `../` path traversal.
5. **KaTeX Mathematical Rendering Hardening**:
   - `LaTeXRenderer.tsx` and `MathRenderer.tsx` enforce `trust: false`, `maxSize: 20`, `maxExpand: 500`, and strip dangerous macros (`\href`, `\url`, `\htmlData`, `\includegraphics`, `javascript:`).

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
