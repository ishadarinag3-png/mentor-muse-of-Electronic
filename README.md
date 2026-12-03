# Electronics Engineering Mentor

An enterprise-grade educational platform, circuit analysis workbench, engineering calculator, datasheet intelligence system, and grounded RAG textbook library for Electronics Engineering.

---

## Core Capabilities

1. **26-Folder Authoritative Electronics Syllabus**:
   - Master 4-Tier progression (Level 1: Foundations, Level 2: Core Electronics, Level 3: Advanced & Specialized, Level 4: Professional Practice & Capstones).
   - Reconciled curriculum linking 26 syllabus folders, 44 modules, 49 chapters, 52 topics, and 85 canonical stage0 lessons. Lesson totals, stated unambiguously: the curriculum registry holds exactly 85 authored lessons; the syllabus presents 115 lesson contexts, of which 78 are the same lessons as the curriculum set and 37 are syllabus-only; the Component Library adds 48 lessons in 3 completed categories — 170 distinct lesson bodies in total.
   - Zero generic skeleton fallbacks: the registry contains only authored lessons — placeholder lessons are never generated. Topics whose lessons have not been authored yet honestly report zero lessons.
2. **Two-Tier Deterministic Lesson & Page Navigation**:
   - **Intra-Lesson Page Navigation:** 9 structured pedagogical pages per lesson (Physical Intuition, Hardware, Math & Derivations, Bench Measurements, Troubleshooting, 5-Level Depth, Punjabi Guide, Practice Quiz, Sources) with Prev/Next page controls and auto-scroll reset.
   - **Cross-Syllabus Continuous Traversal:** Seamless Prev/Next lesson traversal crossing topic, chapter, module, and folder boundaries with boundary lock (first lesson Prev disabled, last lesson Next disabled).
   - **Keyboard & Touch Accessibility:** Arrow keys for pages, Shift + Arrow for lessons, Escape to exit, responsive touch targets ($\ge 44\times 44\text{ px}$).
3. **KaTeX Mathematical Derivations & Formulas**:
   - Reusable `<LaTeXRenderer>` with KaTeX rendering, variable dictionary, SI units, and step-by-step worked derivations.
   - Restrictive sanitization (`trust: false`) preventing XSS and unescaped control character injection.
4. **Engineering Calculator (39 Verified Formulas)**:
   - DC Fundamentals, Kirchhoff's Laws, AC & Reactive Circuits, Filters & Resonance, Semiconductors (BJT, MOSFET, Op-Amps), Power & Battery Systems, and ADC/Thevenin equivalents.
   - Automatic metric prefix scaling (`p`, `n`, `µ`, `m`, `k`, `M`, `G`), input validation, division-by-zero protection, and step-by-step LaTeX derivations.
5. **Modified Nodal Analysis (MNA) Circuit Workbench**:
   - Exact matrix nodal solver ($G \cdot v = i$) for resistors, independent voltage/current sources, potentiometers, and switches.
   - Graph connectivity BFS validation for floating nodes and missing ground references.
   - Tellegen's theorem power conservation verification ($\sum P_{\text{supplied}} = \sum P_{\text{absorbed}}$), KCL nodal residual verification, and KVL constitutive branch verification.
6. **Laboratory Safety Engineering Gate**:
   - Explicit safety classifications across all 26 folders: `SAFE_LOW_VOLTAGE_BEGINNER`, `LOW_VOLTAGE_SUPERVISED`, `ADVANCED_LAB_ONLY`, `MAINS_OR_HIGH_VOLTAGE_QUALIFIED_PERSONNEL_ONLY`, and `SIMULATION_ONLY`.
   - Folder 11 mains / 320V content is simulation-only for learners of this app; the qualified-facility measurement gates (CAT III differential probes, verified capacitor discharge) are documented in `docs/reports/LAB_SAFETY_REVIEW.md` §3 (corrected 2026-11-17: isolating a device under test never makes it safe to touch, and an oscilloscope's protective earth is never defeated).
7. **Textbook Library & Gemini File Search RAG Pipeline**:
   - PDF streaming upload with SHA-256 integrity hashing and strict `%PDF-` magic-byte verification.
   - Explicit RAG lifecycle state machine: `NOT_UPLOADED` $\rightarrow$ `UPLOADED` $\rightarrow$ `INDEXING` $\rightarrow$ `INDEXED` $\rightarrow$ `RETRIEVAL_VERIFIED` (or `FAILED`).
   - Grounded textbook Q&A and deep research with explicit source citations and zero fabricated references.
8. **Cloud SQL (PostgreSQL) & Firebase Authentication**:
   - Provisioned Cloud SQL PostgreSQL instance (`ai-studio-bd1fc595` in `asia-southeast1`, project `intelligent-cosine-kghtt`).
   - Drizzle ORM schema (`users`, `documents`, `user_study_state`) holding accounts and textbook indexing metadata. **Note (updated 2026-12-03, REMEDIATION FIX 9 / REM-013):** cross-device synchronization of learner state (notes, bookmarks, last-read pages, completed lessons) is now wired into the client. When a user signs in, their learning state is stored on-device under per-user keys (`<key>__u_<uid>`; guests keep the legacy unscoped keys, and the legacy guest state is adopted by the first signed-in user only), and the app syncs it with `GET/PUT /api/user/study-state`: on sign-in it fetches the server snapshot, merges it with the local one (per-key latest-wins with deletion tombstones for bookmarks/pages/notes, union for completed lessons — see `src/lib/studyState/mergeStudyState.ts`), and pushes the merged result back; later changes are pushed debounced. Sync is fail-soft — if the server is unreachable it keeps working on local state alone — and it only becomes effective once a database is configured on the server (until then the route answers 500 and the app simply stays local). See the audit register items FA-008 / REM-013 / REM-024.

---

## Local Installation & Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and populate your credentials:
```bash
cp .env.example .env
```

Required server environment variables:
- `GEMINI_API_KEY`: Server-side Gemini API key (never exposed to the client).
- `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`: Cloud SQL PostgreSQL runtime credentials.
- `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`: Cloud SQL admin credentials for Drizzle schema migrations.

### 3. Start Development Server
```bash
npm run dev
```
The full-stack Express + Vite server listens on `http://0.0.0.0:3000`.

---

## Verification, Testing & Production Build

- **Run Master Automated Test Suite** (69 assertions; count verified 2026-11-17 — run `npm run test:all` for the full 9-suite gate including syllabus, component-library, engineering, workbench, research and release-verification suites):
  ```bash
  npm test
  ```
- **Run TypeScript Type Check**:
  ```bash
  npm run lint
  ```
- **Build Production Bundle**:
  ```bash
  npm run build
  ```
- **Start Production Server**:
  ```bash
  npm start
  ```

---

## Quality & Architecture Deliverables Index

- [CURRICULUM_AUDIT.md](./docs/reports/CURRICULUM_AUDIT.md) — Comprehensive machine-verified audit of all 26 folders, structural counts, quality metrics, and source statuses.
- [CURRICULUM_MASTER_MAP.md](./CURRICULUM_MASTER_MAP.md) — Authoritative hierarchy of levels, folders, modules, chapters, topics, lessons, and prerequisite sequences.
- [CONTENT_SOURCE_REGISTER.md](./docs/reports/CONTENT_SOURCE_REGISTER.md) — Citation metadata and claim-level mappings to textbooks, datasheets, and international standards.
- [TECHNICAL_FACT_CHECK_REPORT.md](./docs/reports/TECHNICAL_FACT_CHECK_REPORT.md) — Line-by-line mathematical proofs and before/after audits for defects H1 through H9.
- [LAB_SAFETY_REVIEW.md](./docs/reports/LAB_SAFETY_REVIEW.md) — Risk classification, operating limits, PPE requirements, and high-voltage gates for all practical activities.
- [NAVIGATION_TEST_REPORT.md](./docs/reports/NAVIGATION_TEST_REPORT.md) — Intra-lesson and cross-syllabus navigation, boundary verification, and keyboard support.
- [QA_TEST_REPORT.md](./docs/reports/QA_TEST_REPORT.md) — Automated test execution logs, exact suite counts, and build verification.
- [docs/reports/](./docs/reports/) — Archive of all historical chapter audits, calculator test reports, and phase reports.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, data flow, MNA solver mathematics, and Cloud SQL schema.
- [SECURITY.md](./SECURITY.md) — API key isolation, Cloud Run Secret Manager setup, authentication, rate limiting, and file-upload security.
