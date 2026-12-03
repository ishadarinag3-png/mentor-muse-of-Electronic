# System Architecture — Electronics Engineering Mentor

## 1. High-Level Overview

The Electronics Engineering Mentor is a full-stack TypeScript web application served by a single unified Express entry point (`server.ts`) binding to `0.0.0.0:$PORT` (default `3000`).

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + KaTeX (`trust: false`) + PDF.js + Vite PWA.
- **Backend**: Node.js + Express (`server.ts`) providing security headers, sliding-window rate limiting, Firebase ID token verification, Gemini API proxy endpoints, streaming PDF ingestion, and Cloud SQL persistence.
- **Database**: Google Cloud SQL for PostgreSQL (`asia-southeast1`, instance `ai-studio-bd1fc595` in project `intelligent-cosine-kghtt`) managed via Drizzle ORM (`src/db/schema.ts`).
- **Authentication**: Firebase Authentication (Google Sign-In via `src/lib/firebase.ts` on client and `src/lib/firebase-admin.ts` on server).

---

## 2. Directory Structure

> Known drift (noted 2026-11-17, P1.9): this tree is illustrative, not
> exhaustive — several component names predate later renames (e.g. the
> research UI is `ResearchSection.tsx`, the calculator is
> `CalculatorSection.tsx`). `LaTeXRenderer` was removed from the listing: it
> was deleted in the 2026-11-17 audit fixes (Group 10). Trust the filesystem
> over this tree where they differ.

```text
/
├── server.ts                         # Express production & dev server entry point
├── firebase-applet-config.json       # Firebase client & admin project configuration
├── scripts/
│   └── runMasterTestSuite.ts         # Automated test runner (Calculator, MNA Solver, Security, KaTeX)
├── src/
│   ├── App.tsx                       # Root application controller & modal router
│   ├── components/
│   │   ├── common/                   # Header, Sidebar, MathRenderer, SettingsModal
│   │   ├── books/                    # BookReaderModal, BooksLibraryModal, PdfCanvasViewer
│   │   ├── calculator/               # EngineeringCalculatorModal
│   │   ├── workbench/                # CircuitWorkbenchModal, SchematicCanvas, PinoutViewer
│   │   ├── research/                 # ResearchWorkspaceModal
│   │   └── datasheet/                # DatasheetIntelligenceModal
│   ├── db/
│   │   ├── schema.ts                 # Drizzle PostgreSQL schema (users, documents, user_study_state)
│   │   ├── drizzle.config.ts         # Drizzle Kit migration config
│   │   ├── index.ts                  # pg.Pool connection manager
│   │   └── users.ts                  # Repository layer with two-layer error handling
│   ├── lib/
│   │   ├── calculator/               # 39 engineering formulas, SI unit normalizer, evaluation engine
│   │   ├── workbench/                # MNA circuit solver, component library, circuit presets
│   │   ├── books/                    # Server book registry & Gemini File Search RAG state machine
│   │   ├── research/                 # Server-side grounded research engine & query planner
│   │   ├── server/                   # Security headers, rate limiter, payload validators
│   │   └── storage/                  # Offline lesson cache (localStorage + IndexedDB)
│   └── middleware/
│       └── auth.ts                   # Firebase Admin ID token verification middleware
```

---

## 3. Cloud SQL Database Schema (`src/db/schema.ts`)

> Corrected 2026-11-17 (P1.9) to match the actual Drizzle schema; the previous
> column lists described an earlier design that was never shipped.

1. **`users`**:
   - `id` (serial PK), `uid` (Unique Text, Firebase Auth UID), `email`, `display_name`, `role` (default `student`), `created_at`, `updated_at`.
2. **`documents`**:
   - `id` (serial PK), `document_id` (Unique Text), `book_id` (Unique Text), `owner_uid` (nullable; set for user uploads), `filename`, `mime_type`, `byte_length`, `sha256`, `storage_backend` (`local` | `gcs`), `storage_uri`, `upload_status`, `indexing_status`, `file_search_store_id`, `remote_document_name`, `actual_page_count`, `last_retrieval_verification_at`, `error_message`, `is_test_fixture`, `created_at`, `updated_at`.
3. **`user_study_state`**:
   - `id` (serial PK), `user_id` (FK -> `users.id`), `uid` (Unique Text), `completed_lessons_json`, `bookmarks_json`, `last_read_pages_json`, `notes_json`, `meta_json`, `updated_at`. (Client-side sync to this table is wired — REMEDIATION FIX 9 / REM-013: signed-in clients GET the row on sign-in, merge it with their per-user local state via `src/lib/studyState/mergeStudyState.ts` — per-key latest-wins with deletion tombstones, union for completed lessons, `meta_json` holding the per-key change timestamps — and PUT the merged snapshot back, with debounced pushes on later changes. Sync is fail-soft and activates only when a database is configured; guests never sync and keep the legacy unscoped localStorage keys. See README note / FA-008.)

---

## 4. Modified Nodal Analysis (MNA) Solver (`src/lib/workbench/solvers/mnaEngine.ts`)

The circuit workbench constructs and solves the exact Modified Nodal Analysis matrix system:
$$\begin{bmatrix} \mathbf{G} & \mathbf{B} \\ \mathbf{C} & \mathbf{D} \end{bmatrix} \begin{bmatrix} \mathbf{v} \\ \mathbf{j} \end{bmatrix} = \begin{bmatrix} \mathbf{i} \\ \mathbf{e} \end{bmatrix}$$

- **Connectivity Pre-Check**: Runs Breadth-First Search (BFS) from reference ground (`node 0`) across conductive paths to detect ungrounded subgraphs (`FLOATING_NODE`) and missing reference ground (`MISSING_GROUND`).
- **Numerical Solution**: Solves the augmented matrix using Gaussian elimination with partial pivoting and checks pivot magnitude ($< 10^{-12}$) to detect singular matrices (e.g., parallel conflicting voltage sources or ideal voltage source loops).
- **Physical Conservation Verification**:
  - **KCL**: Verifies $\left|\sum I_{\text{node}}\right| < 10^{-5}\text{ A}$ at every non-ground node.
  - **KVL**: Verifies branch voltage differences against solved nodal potentials ($\left|V_a - V_b - \Delta V_{\text{branch}}\right| < 10^{-5}\text{ V}$).
  - **Power Balance**: Verifies Tellegen's theorem ($\left|\sum P_{\text{supplied}} - \sum P_{\text{absorbed}}\right| \le \max(10^{-4}\text{ W}, 0.01 \cdot P_{\text{supplied}})$).

---

## 5. Gemini File Search RAG Pipeline (`src/lib/books/serverBookRegistry.ts`)

Every textbook in the library transitions through strict, verifiable states:
1. `NOT_UPLOADED`: Metadata registered; PDF file not yet uploaded.
2. `UPLOADED`: PDF verified (`%PDF-` header, SHA-256 computed) and persisted on server storage + Cloud SQL.
3. `INDEXING`: Uploaded to Gemini File API (`ai.files.upload`) and submitted to `ai.fileSearchStores.uploadToFileSearchStore`.
4. `INDEXED`: File Search operation completed (`operation.done === true`).
5. `RETRIEVAL_VERIFIED`: A live grounded query (`fileSearch` tool against `fileSearchStoreName`) returned non-empty text and verified grounding chunks (`groundingMetadata.groundingChunks`).
6. `FAILED`: Explicit failure state capturing the underlying error message.

---

## 6. Runtime & Node Version Note (2026-11-17, P1.9)

- `render.yaml` pins `NODE_VERSION: "20"` for the production service.
- The lockfile's `@firebase/app@0.16.5` and `@firebase/auth@1.13.9` declare
  `engines: node >=24.12.0`. npm does not enforce engines by default, and the
  production service has built and served successfully on Node 20 for every
  deploy since 2026-11-17 (live `/api/health` verified) — so this is a latent
  risk, not an observed failure.
- The full local verification gate (lint, test:all, build, production smoke)
  passes on Node v24.22.1 (the development VM). Node 20 was not available on
  that VM, so the gate has not been re-run under Node 20 locally.
- **Recommendation:** retire the mismatch deliberately in a separate approved
  change — either raise the Render `NODE_VERSION` to 24 (matching the lockfile
  engines and the locally tested runtime) with a watched deploy, or pin the
  Firebase packages to versions whose engines admit Node 20. Do not flip the
  pin without a deploy watch; Node 20 is proven in production today.
- **Resolved (2026-12-03, REM-010):** the pin is now Node **24.22.1** — the
  exact runtime the full local gate runs on — declared identically on every
  surface: `render.yaml` (`NODE_VERSION: "24.22.1"`, the surface Render reads
  first), `.nvmrc` and `.node-version` (`24.22.1`), and `package.json`
  `engines` (`>=24.15.0 <25.0.0`, mirrored in `package-lock.json`). The
  engines floor is the installed tree's true intersection: the `@firebase/*`
  family requires `>=24.12.0` and `jsdom@31` / `w3c-xmlserializer@6` require
  `^24.15.0` on the 24 line (their ranges skip Node 25, hence the `<25.0.0`
  upper bound). The historical paragraphs above are kept as the record of
  the mismatch; this bullet supersedes them. See
  `REMEDIATION-FIX-NODE24-REPORT.md` in the audit folder.
