# Component Engineering Library — Architecture & Reusable Schema Specification

## 1. Executive Summary

The **Component Engineering Library** is a dedicated, isolated technical reference and interactive learning module within the Electronics Engineering Academy. It introduces a structured 12-category component engineering system beginning with the complete 16-lesson chapter **“Resistors in Electronics: Complete Practical Guide”** while preserving 100% of the existing 85-lesson canonical Stage 0 curriculum and 115-lesson Electronics Syllabus.

---

## 2. Architectural Isolation & Preservation Guarantees

| Subsystem | Canonical Curriculum (85 Lessons) | Electronics Syllabus (115 Lessons) | Component Engineering Library (New) |
| :--- | :--- | :--- | :--- |
| **Navigation Tab** | `'curriculum'` | `'syllabus'` | `'components'` |
| **Lesson ID Prefix** | `stage0-...`, `foundations-...` | `syl-...`, `folder-...` | `comp-<cat>-lesson-<nn>` (e.g. `comp-res-lesson-01`) |
| **Progress Storage Key** | `elec_completed_lessons` | `elec_syllabus_completed_lessons` | `elec_component_completed_lessons` |
| **Bookmark Storage Key** | `elec_book_bookmarks` | `elec_syllabus_bookmarks` | `elec_component_bookmarks` |
| **Personal Notes Key** | `elec_book_notes` | `elec_syllabus_notes` | `elec_component_notes` |
| **Startup Index** | `CURRICULUM_LESSONS` | `syllabusRegistry.ts` | `COMPONENT_LIBRARY_LESSON_INDEX` (lightweight metadata) |
| **Deferred Bundle Chunk** | `curriculum-content` | `syllabus-content` | `component-library-content` |

---

## 3. File & Module Architecture

```text
src/
├── lib/
│   └── componentLibrary/
│       ├── types.ts                        # Strict TypeScript interfaces for categories, chapters, lessons, calculators, diagrams, projects, quizzes
│       ├── validation.ts                   # Runtime schema & ID collision validators
│       ├── componentIndex.ts               # Lightweight 12-category & 16-lesson metadata index (used for fast navigation & global search)
│       ├── chapterTemplate.ts              # Reusable 19-section engineering chapter blueprint generator
│       ├── calculators/
│       │   └── resistorCalculatorEngine.ts # Pure, range-validated calculation engine for all 8 Resistor calculators
│       └── chapters/
│           └── resistors/
│               ├── index.ts                # Assembles & exports RESISTOR_COMPLETE_CHAPTER
│               ├── resistorLessonsPart1.ts # Lessons 01–08 (Fundamentals, Power/Thermal, Circuits, Dividers, Pull-ups/I²C, Transistors, Op-Amp/RC, High-Power/Kelvin)
│               ├── resistorLessonsPart2.ts # Lessons 09–16 (RF/Audio, Technologies, Colour/SMD Codes, Variable, Thermistor/LDR/MOV, Arrays/HV/Precision, Failure/Testing, Selection)
│               ├── resistorCatalogueAndSpecs.ts # 24-application catalogue, 11-row technology comparison table, datasheet specs, 8 diagram & 8 calculator metadata specs
│               └── resistorProjectsAndQuiz.ts   # 6 failure modes, 5 troubleshooting guides, 5 hardware projects, 16-question quiz bank, 19-section mapping, references
└── components/
    └── componentLibrary/
        ├── ComponentLibrarySection.tsx         # Lazy-loaded main UI (Category Index, Lesson Viewer, Application Catalogue, Calculators, Schematics, Matrix, Datasheet/Failure, Projects, Quiz, 19-Section Map)
        ├── ResistorInteractiveCalculators.tsx  # Interactive UI for all 8 Resistor calculators with live KaTeX equations & engineering warnings
        └── ResistorSchematicsSVG.tsx           # Technical SVG schematics for all 8 Resistor circuits
```

---

## 4. Reusable 19-Section Component Chapter Template

Every chapter in the Component Engineering Library conforms to `ComponentChapter` (`src/lib/componentLibrary/types.ts`) and maps to the canonical **19-Section Engineering Template** (`src/lib/componentLibrary/chapterTemplate.ts`):

1. **Fundamental Physical Principle**
2. **Mathematical Governing Equations & Units**
3. **Device Classification (Linear, Variable, Nonlinear, Protection)**
4. **Core Circuit Functions & Current/Voltage Control**
5. **Signal Conditioning, Biasing & Feedback Networks**
6. **Power Dissipation, Thermal Derating & Pulse Energy**
7. **Manufacturing Technologies & Material Construction**
8. **Package Markings, Coding Systems & Standard Series**
9. **Critical Datasheet Parameters & Derating Curves**
10. **Parasitic Elements & High-Frequency Behavior**
11. **Variable, Nonlinear & Specialty Variants**
12. **Complete Practical Application Catalogue**
13. **Worked Engineering Design Calculations**
14. **Annotated Technical Circuit Schematics**
15. **Interactive Engineering Calculators**
16. **Failure Modes, Stress Mechanisms & Reliability**
17. **Bench Measurement, In-Circuit Testing & Troubleshooting**
18. **Hands-On Hardware Build Projects**
19. **Mastery Assessment Quiz & Engineering References**

---

## 5. Twelve Component Categories

| # | Category ID | Title | Status |
| :--- | :--- | :--- | :--- |
| 1 | `resistors` | **Resistors** | Complete Chapter (16 Lessons, 24 Applications, 8 Calculators, 8 Schematics, 5 Projects, 16 Quiz Qs) |
| 2 | `capacitors` | **Capacitors** | Planned Blueprint Ready |
| 3 | `inductors-transformers` | **Inductors and Transformers** | Planned Blueprint Ready |
| 4 | `diodes` | **Diodes** | Planned Blueprint Ready |
| 5 | `bjt-transistors` | **BJT Transistors** | Planned Blueprint Ready |
| 6 | `mosfets-jfets` | **MOSFETs and JFETs** | Planned Blueprint Ready |
| 7 | `operational-amplifiers` | **Operational Amplifiers** | Planned Blueprint Ready |
| 8 | `logic-digital-ics` | **Logic ICs and Digital Components** | Planned Blueprint Ready |
| 9 | `power-management-ics` | **Power Management ICs** | Planned Blueprint Ready |
| 10 | `sensors-transducers` | **Sensors and Transducers** | Planned Blueprint Ready |
| 11 | `electromechanical-frequency` | **Electromechanical and Frequency Components** | Planned Blueprint Ready |
| 12 | `protection-components` | **Protection Components** | Planned Blueprint Ready |

---

## 6. Performance & Code Splitting

- **Lightweight Startup Index**: `src/lib/componentLibrary/componentIndex.ts` exports only lightweight lesson metadata (`id`, `title`, `summary`, `tags`, `estimatedMinutes`, `difficulty`). Global search (`src/lib/globalSearch.ts` and `src/components/common/Header.tsx`) indexes these 16 lessons synchronously without importing the full lesson bodies or SVG diagrams.
- **Lazy Route Chunking**: `ComponentLibrarySection` is loaded via `React.lazy()` in `src/App.tsx`, and `vite.config.ts` isolates `/src/lib/componentLibrary/chapters/` into the dedicated `component-library-content` Rollup chunk.
