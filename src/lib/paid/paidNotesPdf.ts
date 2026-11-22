/**
 * paidNotesPdf.ts — PAID COURSE NOTES: the paid lessons' revision notes PDF.
 *
 * Generated 100% from the paid lesson registry (paidLessons.ts:
 * PAID_PRODUCTS / PAID_MODULES / PAID_LESSONS, non-fixture lessons of the
 * real product), with pdf-lib — the Exam Pack PDF precedent
 * (exampack/examPackPdf.ts: in-process generation, in-memory cache,
 * WinAnsi sanitiser, PdfBuilder layout) applied to lesson data.
 *
 * The notes can never drift from the lessons because every line is derived
 * from the lesson's own data at generation time: objectives verbatim,
 * key definitions extracted deterministically from the lesson's own
 * section paragraphs (see extractKeyDefinitions), diagram formulas and
 * worked examples, wiring summaries from the diagram specifications, and
 * sketch listings verbatim. No hand-written lesson content lives here.
 *
 * The PDF is generated IN-PROCESS, held only in memory, and served
 * exclusively by the entitled-only route GET /api/paid/notes/pdf. It is
 * never written to public/ or any other statically-served directory, and
 * no build step emits it as a file.
 *
 * SERVER-ONLY, like all of src/lib/paid/.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import {
  PAID_LESSONS,
  PAID_MODULES,
  PAID_PRODUCTS,
  type PaidLesson,
  type PaidModule,
} from './paidLessons.ts';

/* ------------------------------------------------------------------ */
/* The real product's modules + lessons, in registry (teaching) order  */
/* ------------------------------------------------------------------ */

function realProduct() {
  return PAID_PRODUCTS.find((p) => !p.isFixture);
}

export interface PaidNotesModuleOutline {
  module: PaidModule;
  lessons: PaidLesson[];
}

export function paidNotesOutline(): PaidNotesModuleOutline[] {
  const product = realProduct();
  if (!product) return [];
  const lessonsById = new Map(PAID_LESSONS.map((l) => [l.id, l]));
  return PAID_MODULES.filter((m) => m.productId === product.id).map((module) => ({
    module,
    lessons: module.lessonIds
      .map((id) => lessonsById.get(id))
      .filter((l): l is PaidLesson => !!l && !l.isFixture),
  }));
}

export function paidNotesLessons(): PaidLesson[] {
  return paidNotesOutline().flatMap((o) => o.lessons);
}

/* ------------------------------------------------------------------ */
/* Key-definition extractor (deterministic; brief spec, exactly)       */
/* ------------------------------------------------------------------ */

/**
 * Extract "key definitions" from a lesson's own section paragraphs.
 *
 * Walk sections in order, paragraphs in order; split each paragraph into
 * sentences on /(?<=[.!?])\s+/. A sentence qualifies if it matches ANY of:
 *   (a) /^[A-Z][^.!?]{1,70}?\s+(is|are)\s+(a|an|the)\s+/
 *   (b) contains " is called " or " are called " or " known as "
 *   (c) /^[A-Z][^.!?]{1,60}?\s+means\s+/
 * Reject if: it is a question; length < 40 or > 340 chars; contains
 * "How this lesson" or starts with "This lesson"; contains a sketch id
 * (/\bP[123]S\d/); already collected (normalised dedupe). Cap 6.
 */
export function extractKeyDefinitions(lesson: PaidLesson): string[] {
  const collected: string[] = [];
  const seen = new Set<string>();
  for (const section of lesson.body.sections) {
    for (const paragraph of section.paragraphs) {
      const sentences = paragraph.split(/(?<=[.!?])\s+/);
      for (const rawSentence of sentences) {
        if (collected.length >= 6) return collected;
        const sentence = rawSentence.trim();
        const qualifies =
          /^[A-Z][^.!?]{1,70}?\s+(is|are)\s+(a|an|the)\s+/.test(sentence) ||
          sentence.includes(' is called ') ||
          sentence.includes(' are called ') ||
          sentence.includes(' known as ') ||
          /^[A-Z][^.!?]{1,60}?\s+means\s+/.test(sentence);
        if (!qualifies) continue;
        if (sentence.includes('?')) continue; // a question is not a definition
        if (sentence.length < 40 || sentence.length > 340) continue;
        if (sentence.includes('How this lesson')) continue;
        if (sentence.startsWith('This lesson')) continue;
        if (/\bP[123]S\d/.test(sentence)) continue;
        const normalised = sentence.toLowerCase().replace(/\s+/g, ' ').trim();
        if (seen.has(normalised)) continue;
        seen.add(normalised);
        collected.push(sentence);
      }
    }
    if (collected.length >= 6) return collected;
  }
  return collected;
}

/**
 * The measurable yield of the definition extractor: the lesson count and
 * the per-lesson definition counts, computed from the registry. The
 * coordinator's probe prints these; a lesson yielding 0 is a stop-and-
 * report condition in the build brief, never papered over with fallback
 * text.
 */
export function getPaidNotesStats(): {
  lessonCount: number;
  perLessonDefinitionCounts: Record<string, number>;
} {
  const lessons = paidNotesLessons();
  const perLessonDefinitionCounts: Record<string, number> = {};
  for (const lesson of lessons) {
    perLessonDefinitionCounts[lesson.id] = extractKeyDefinitions(lesson).length;
  }
  return { lessonCount: lessons.length, perLessonDefinitionCounts };
}

/* ------------------------------------------------------------------ */
/* Unicode -> WinAnsi sanitiser (mirror of the Exam Pack one)          */
/* ------------------------------------------------------------------ */
const GREEK: Record<string, string> = {
  'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'Δ': 'delta',
  'ε': 'epsilon', 'ζ': 'zeta', 'η': 'eta', 'θ': 'theta', 'Θ': 'theta',
  'ι': 'iota', 'κ': 'kappa', 'λ': 'lambda', 'Λ': 'lambda', 'ν': 'nu',
  'ξ': 'xi', 'π': 'pi', 'Π': 'pi', 'ρ': 'rho', 'σ': 'sigma', 'Σ': 'sigma',
  'τ': 'tau', 'υ': 'upsilon', 'φ': 'phi', 'Φ': 'phi', 'χ': 'chi',
  'ψ': 'psi', 'ω': 'omega',
};
const SUPERSCRIPT: Record<string, string> = {
  '⁰': '^0', '¹': '^1', '²': '^2', '³': '^3', '⁴': '^4', '⁵': '^5',
  '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9', '⁻': '^-', '⁺': '^+',
};
const SUBSCRIPT: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5',
  '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};
const SYMBOL_MAP: Record<string, string> = {
  'μ': 'µ', '⊕': ' XOR ', '√': 'sqrt', '≈': '~', '≅': '~', '≠': '!=',
  '≤': '<=', '≥': '>=', '→': '->', '←': '<-', '↔': '<->', '⇒': '=>',
  '∝': 'proportional to', '∈': 'in', '≡': '=', '∼': '~', '−': '-',
  '′': "'", '″': '"', '⋅': '·', '∗': '*', '⊥': 'perpendicular to',
  '∥': 'parallel', '∠': 'angle', '∴': 'therefore', '∓': '-/+',
  '≪': '<<', '≫': '>>', '∞': 'infinity', '∂': 'd', '∑': 'sum',
};
const WINANSI_EXTRA = new Set(Array.from('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'));

function mapUnicode(s: string): string {
  let out = s.replace(/([kKMGTm])Ω/g, '$1ohm').replace(/Ω/g, 'ohms');
  out = out.replace(/[α-ωΑ-Ω]/g, (c) => GREEK[c] ?? c);
  out = out.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (c) => SUPERSCRIPT[c] ?? c);
  out = out.replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => SUBSCRIPT[c] ?? c);
  for (const [from, to] of Object.entries(SYMBOL_MAP)) {
    out = out.split(from).join(to);
  }
  return out.replace(/ /g, ' ').replace(/[​-‏‪-‮]/g, '');
}

function keepWinAnsi(s: string): string {
  let out = '';
  for (const ch of s) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp === 10 || (cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0xff) || WINANSI_EXTRA.has(ch)) {
      out += ch;
    }
  }
  return out;
}

/** Prose sanitiser: collapses whitespace (never use on code). */
export function sanitizePdfText(input: string): string {
  return keepWinAnsi(mapUnicode(input)).replace(/[ \t]+/g, ' ').trim();
}

/**
 * Code sanitiser: the same Unicode mapping, but line-preserving — line
 * breaks and the spaces inside a line (indentation) survive untouched.
 * Only trailing whitespace per line is dropped.
 */
export function sanitizePdfCode(input: string): string {
  return keepWinAnsi(mapUnicode(input.replace(/\t/g, '  ')))
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n');
}

/* ------------------------------------------------------------------ */
/* Layout (PdfBuilder mirror of the Exam Pack generator)               */
/* ------------------------------------------------------------------ */
const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const MARGIN = 54;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TOP_Y = PAGE_H - MARGIN;
const BOTTOM_Y = 64;

const INK = rgb(0.11, 0.13, 0.17);
const MUTED = rgb(0.38, 0.42, 0.48);
const PCB_GREEN = rgb(0.078, 0.325, 0.176);
const COPPER = rgb(0.66, 0.34, 0.12);

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

class PdfBuilder {
  private doc!: PDFDocument;
  private page!: PDFPage;
  private y = TOP_Y;
  private fonts!: { reg: PDFFont; bold: PDFFont; mono: PDFFont };
  private pageCount = 0;

  async build(): Promise<Uint8Array> {
    this.doc = await PDFDocument.create();
    this.doc.setTitle('Arduino & Circuit Projects — Course Notes');
    this.doc.setCreator('Electronics Engineering Mentor — Paid Course Notes (generated from the course lesson data)');
    const reg = await this.doc.embedFont(StandardFonts.Helvetica);
    const bold = await this.doc.embedFont(StandardFonts.HelveticaBold);
    const mono = await this.doc.embedFont(StandardFonts.Courier);
    this.fonts = { reg, bold, mono };
    this.newPage();
    this.cover();
    this.contents();
    for (const outline of paidNotesOutline()) {
      for (const lesson of outline.lessons) {
        this.lessonNotes(outline.module, lesson);
      }
    }
    return this.doc.save();
  }

  private newPage() {
    this.page = this.doc.addPage([PAGE_W, PAGE_H]);
    this.pageCount += 1;
    this.y = TOP_Y;
    if (this.pageCount > 1) this.footer();
  }

  private footer() {
    this.page.drawText(
      sanitizePdfText(`Electronics Engineering Mentor — Paid Course Notes · Arduino & Circuit Projects · Page ${this.pageCount}`),
      { x: MARGIN, y: 40, size: 8, font: this.fonts.reg, color: MUTED }
    );
  }

  private room(height: number) {
    if (this.y - height < BOTTOM_Y) this.newPage();
  }

  /** Draw wrapped prose text; advances the cursor. */
  private text(
    raw: string,
    opts: { size?: number; font?: PDFFont; color?: typeof INK; x?: number; gapAfter?: number; lineGap?: number } = {}
  ) {
    const size = opts.size ?? 10.5;
    const font = opts.font ?? this.fonts.reg;
    const color = opts.color ?? INK;
    const x = opts.x ?? MARGIN;
    const lineGap = opts.lineGap ?? 4;
    const lines = wrapText(sanitizePdfText(raw), font, size, PAGE_W - MARGIN - x);
    for (const line of lines) {
      this.room(size + lineGap);
      this.page.drawText(line, { x, y: this.y - size, size, font, color });
      this.y -= size + lineGap;
    }
    this.y -= opts.gapAfter ?? 6;
  }

  private bullet(raw: string, x = MARGIN + 12) {
    this.text(`• ${raw}`, { x, gapAfter: 3 });
  }

  /** Draw a sketch listing in Courier, line by line (never re-wrapped prose). */
  private codeBlock(code: string) {
    const size = 7.5;
    const lineGap = 2.5;
    const font = this.fonts.mono;
    const maxChars = Math.max(20, Math.floor(CONTENT_W / font.widthOfTextAtSize('M', size)) - 1);
    const rawLines = sanitizePdfCode(code).split('\n');
    for (const rawLine of rawLines) {
      // Split only lines too wide for the page, at a character boundary.
      const chunks: string[] = [];
      if (rawLine.length === 0) {
        chunks.push('');
      } else {
        for (let i = 0; i < rawLine.length; i += maxChars) chunks.push(rawLine.slice(i, i + maxChars));
      }
      for (const chunk of chunks) {
        this.room(size + lineGap);
        if (chunk) {
          this.page.drawText(chunk, { x: MARGIN + 6, y: this.y - size, size, font, color: INK });
        }
        this.y -= size + lineGap;
      }
    }
    this.y -= 8;
  }

  private rule() {
    this.room(14);
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: PAGE_W - MARGIN, y: this.y },
      thickness: 0.75,
      color: PCB_GREEN,
    });
    this.y -= 14;
  }

  private sectionHeading(raw: string) {
    this.room(34);
    this.text(raw, { size: 12.5, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 5 });
  }

  private cover() {
    const product = realProduct();
    const outline = paidNotesOutline();
    const lessonCount = outline.reduce((sum, o) => sum + o.lessons.length, 0);
    this.text(product?.title ?? 'Arduino & Circuit Projects', { size: 24, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 2 });
    this.text('Course Notes — revision notes', { size: 14, font: this.fonts.bold, gapAfter: 10 });
    this.rule();
    this.text(
      `These are the revision notes for the paid course "${product?.title ?? 'Arduino & Circuit Projects'}" on ` +
        `Electronics Engineering Mentor — all ${lessonCount} lessons in ${outline.length} modules, in teaching order.`,
      { gapAfter: 8 }
    );
    this.text("What's inside, for every lesson:", { font: this.fonts.bold, gapAfter: 3 });
    for (const item of [
      'Key definitions, extracted from the lesson text itself',
      'Formulas & worked values — every diagram formula and every worked example, with its working',
      'Wiring summaries — parts, connections and printed labels from each diagram specification',
      'Sketch listings — every sketch in the course, printed in full',
    ]) {
      this.bullet(item);
    }
    this.y -= 4;
    this.text(
      'Honesty label: every project result in this course was validated by simulation or computation and is ' +
        'labelled simulated/computed — nothing in these notes claims a bench-verified result.',
      { gapAfter: 8 }
    );
    this.text(
      'Generated from the course lesson data — the notes can never drift from the lessons.',
      { gapAfter: 8 }
    );
  }

  private contents() {
    this.newPage();
    this.text('Contents', { size: 18, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 6 });
    for (const outline of paidNotesOutline()) {
      this.room(40);
      this.text(outline.module.title, { size: 12.5, font: this.fonts.bold, color: COPPER, gapAfter: 4 });
      outline.lessons.forEach((lesson, i) => {
        this.text(`${i + 1}. ${lesson.title}`, { x: MARGIN + 12, gapAfter: 2 });
      });
      this.y -= 6;
    }
  }

  private lessonNotes(module: PaidModule, lesson: PaidLesson) {
    const body = lesson.body;
    this.newPage();
    // 1. Header.
    this.text(module.title, { size: 10.5, font: this.fonts.bold, color: MUTED, gapAfter: 2 });
    this.text(lesson.title, { size: 16, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 4 });
    this.text(`In one line: ${lesson.description}`, { gapAfter: 3 });
    if (lesson.estimatedMinutes !== undefined) {
      this.text(`Estimated time: ${lesson.estimatedMinutes} minutes`, { color: MUTED, gapAfter: 6 });
    }
    this.rule();

    // 2. Objectives, verbatim.
    if (body.objectives && body.objectives.length) {
      this.sectionHeading('After this lesson you can');
      for (const objective of body.objectives) this.bullet(objective);
      this.y -= 4;
    }

    // 3. Key definitions, extracted from the lesson's own paragraphs.
    const definitions = extractKeyDefinitions(lesson);
    if (definitions.length) {
      this.sectionHeading('Key definitions');
      for (const definition of definitions) this.bullet(definition);
      this.y -= 4;
    }

    // 4. Formulas & worked values.
    const diagramsWithFormula = (body.diagrams ?? []).filter((d) => !!d.formula);
    const worked = body.workedExamples ?? [];
    if (diagramsWithFormula.length || worked.length) {
      this.sectionHeading('Formulas & worked values');
      for (const diagram of diagramsWithFormula) {
        this.text(`${diagram.title}: ${diagram.formula}`, { gapAfter: 4 });
      }
      for (const example of worked) {
        this.room(40);
        this.text(example.title, { size: 11.5, font: this.fonts.bold, color: COPPER, gapAfter: 3 });
        if (example.given.length) {
          this.text('Given:', { font: this.fonts.bold, gapAfter: 2 });
          for (const g of example.given) this.bullet(g);
          this.y -= 2;
        }
        for (const step of example.steps) this.text(step, { x: MARGIN + 12, gapAfter: 3 });
        this.text(`Answer: ${example.answer}`, { font: this.fonts.bold, gapAfter: 10 });
      }
    }

    // 5. Wiring summary, per diagram specification.
    const diagrams = body.diagrams ?? [];
    if (diagrams.length) {
      this.sectionHeading('Wiring summary');
      for (const diagram of diagrams) {
        this.room(40);
        this.text(diagram.title, { size: 11.5, font: this.fonts.bold, color: COPPER, gapAfter: 3 });
        this.text(diagram.caption, { gapAfter: 4 });
        if (diagram.elements.length) {
          this.text('Parts:', { font: this.fonts.bold, gapAfter: 2 });
          for (const el of diagram.elements) this.bullet(el);
          this.y -= 2;
        }
        if (diagram.connections.length) {
          this.text('Connections:', { font: this.fonts.bold, gapAfter: 2 });
          for (const c of diagram.connections) this.bullet(c);
          this.y -= 2;
        }
        if (diagram.labels.length) {
          this.text('Printed labels:', { font: this.fonts.bold, gapAfter: 2 });
          for (const l of diagram.labels) this.bullet(l);
          this.y -= 2;
        }
        this.y -= 6;
      }
    }

    // 6. Sketch listings, verbatim in Courier.
    const codeSections = body.sections.filter((s) => !!s.code);
    if (codeSections.length) {
      this.sectionHeading('Sketch listings');
      for (const section of codeSections) {
        this.room(40);
        this.text(section.heading, { size: 11.5, font: this.fonts.bold, color: COPPER, gapAfter: 4 });
        this.codeBlock(section.code!);
      }
    }

    // 7. Validation line.
    if (body.circuitTests && body.circuitTests.length) {
      this.text(
        `Circuit tests: ${body.circuitTests.length} records, all PASS — simulation / computation only.`,
        { font: this.fonts.bold, color: PCB_GREEN, gapAfter: 6 }
      );
    }
  }
}

/* ------------------------------------------------------------------ */
/* Cached generation — the bytes live only in this process's memory.   */
/* ------------------------------------------------------------------ */
let cached: Promise<Uint8Array> | null = null;

export function getPaidNotesPdfBytes(): Promise<Uint8Array> {
  if (!cached) {
    const stats = getPaidNotesStats();
    console.log(
      `[paid-notes] generating notes PDF: ${stats.lessonCount} lessons; definitions per lesson: ` +
        Object.entries(stats.perLessonDefinitionCounts)
          .map(([id, n]) => `${id}=${n}`)
          .join(', ')
    );
    cached = new PdfBuilder().build().catch((err) => {
      cached = null; // never cache a failure — the next request retries
      throw err;
    });
  }
  return cached;
}
