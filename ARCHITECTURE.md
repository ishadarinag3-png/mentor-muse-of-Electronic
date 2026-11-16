# System Architecture — Electronics Engineering Mentor

## 1. High-Level Overview

The Electronics Engineering Mentor is a full-stack TypeScript web application served by a single unified Express entry point (`server.ts`) binding to `0.0.0.0:$PORT` (default `3000`).

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + KaTeX (`trust: false`) + PDF.js + Vite PWA.
- **Backend**: Node.js + Express (`server.ts`) providing security headers, sliding-window rate limiting, Firebase ID token verification, Gemini API proxy endpoints, streaming PDF ingestion, and Cloud SQL persistence.
- **Database**: Google Cloud SQL for PostgreSQL (`asia-southeast1`, instance `ai-studio-bd1fc595` in project `intelligent-cosine-kghtt`) managed via Drizzle ORM (`src/db/schema.ts`).
- **Authentication**: Firebase Authentication (Google Sign-In via `src/lib/firebase.ts` on client and `src/lib/firebase-admin.ts` on server).

---

## 2. Directory Structure

```text
/
├── server.ts                         # Express production & dev server entry point
├── firebase-applet-config.json       # Firebase client & admin project configuration
├── scripts/
│   └── runMasterTestSuite.ts         # Automated test runner (Calculator, MNA Solver, Security, KaTeX)
├── src/
│   ├── App.tsx                       # Root application controller & modal router
│   ├── components/
│   │   ├── common/                   # Header, Sidebar, LaTeXRenderer, MathRenderer, SettingsModal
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

1. **`users`**:
   - `id` (UUID PK), `firebase_uid` (Unique Text), `email` (Unique Text), `display_name`, `created_at`.
2. **`documents`**:
   - `id` (UUID PK), `book_id` (Unique Text), `owner_uid` (FK -> `users.firebase_uid`), `title`, `authors`, `file_name`, `file_size`, `mime_type`, `sha256_hash`, `storage_path`, `upload_status`, `indexing_status`, `rag_status`, `gemini_file_uri`, `gemini_file_name`, `file_search_store_name`, `file_search_document_name`, `retrieval_verified_at`, `last_error`, `metadata_json`, `created_at`, `updated_at`.
3. **`user_study_state`**:
   - `id` (UUID PK), `user_uid` (Unique FK -> `users.firebase_uid`), `completed_lessons_json`, `bookmarks_json`, `notes_json`, `calculator_history_json`, `preferences_json`, `updated_at`.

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
