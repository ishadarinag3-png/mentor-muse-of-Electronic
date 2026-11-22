/**
 * examPackPdf.ts — PAID EXAM PACK: the printable Exam Pack PDF.
 *
 * Generated from the SAME Exam Pack data the API serves (examPackData.ts),
 * with pdf-lib — the free Notes PDF precedent (scripts/generate-notes-pdf.ts:
 * build the document from the real data so it can never drift from it).
 * One deliberate difference from that precedent, and the reason this module
 * exists: the free notes are public, so their PDF is a public static file;
 * the Exam Pack is paid content, so its PDF is generated IN-PROCESS, held
 * only in memory, and served exclusively by the entitled-only route
 * GET /api/paid/exampack/pdf. It is never written to public/ or any other
 * statically-served directory, and no build step emits it as a file.
 *
 * Contents: every viva set (question + model answer), every MCQ set
 * (questions + options, with the answer key and explanations printed after
 * each set so the questions can be attempted clean), and the mock-test
 * compositions. Text runs through the same WinAnsi pipeline idea as the
 * notes generator (Greek spelled out, symbols mapped, anything pdf-lib's
 * Helvetica cannot encode is dropped rather than crashing the render).
 *
 * SERVER-ONLY, like all of src/lib/paid/.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import {
  EXAM_PACK_MCQ_SETS,
  EXAM_PACK_MOCKS,
  EXAM_PACK_TOTALS,
  EXAM_PACK_VIVA_SETS,
} from './examPackData';

/* ------------------------------------------------------------------ */
/* Unicode -> WinAnsi sanitiser (compact mirror of the notes one)      */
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

export function sanitizePdfText(input: string): string {
  let s = input;
  s = s.replace(/([kKMGTm])Ω/g, '$1ohm').replace(/Ω/g, 'ohms');
  s = s.replace(/[α-ωΑ-Ω]/g, (c) => GREEK[c] ?? c);
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (c) => SUPERSCRIPT[c] ?? c);
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => SUBSCRIPT[c] ?? c);
  for (const [from, to] of Object.entries(SYMBOL_MAP)) {
    s = s.split(from).join(to);
  }
  s = s.replace(/ /g, ' ').replace(/[​-‏‪-‮]/g, '');
  let out = '';
  for (const ch of s) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp === 10 || (cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0xff) || WINANSI_EXTRA.has(ch)) {
      out += ch;
    }
  }
  return out.replace(/[ \t]+/g, ' ').trim();
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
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

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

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
  private fonts!: { reg: PDFFont; bold: PDFFont };
  private pageCount = 0;

  async build(): Promise<Uint8Array> {
    this.doc = await PDFDocument.create();
    this.doc.setTitle('Arduino & Circuit Projects — Exam Pack');
    this.doc.setCreator('Electronics Engineering Mentor — Exam Pack (generated from the served data)');
    const reg = await this.doc.embedFont(StandardFonts.Helvetica);
    const bold = await this.doc.embedFont(StandardFonts.HelveticaBold);
    this.fonts = { reg, bold };
    this.newPage();
    this.cover();
    this.viva();
    this.mcq();
    this.mocks();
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
      sanitizePdfText(`Electronics Engineering Mentor — Paid Exam Pack · Arduino & Circuit Projects · Page ${this.pageCount}`),
      { x: MARGIN, y: 40, size: 8, font: this.fonts.reg, color: MUTED }
    );
  }

  private room(height: number) {
    if (this.y - height < BOTTOM_Y) this.newPage();
  }

  /** Draw wrapped text; returns nothing, advances the cursor. */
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

  private cover() {
    this.text('Arduino & Circuit Projects', { size: 24, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 2 });
    this.text('Exam Pack — Viva Q&A, MCQ Practice Sets & Mock Tests', { size: 14, font: this.fonts.bold, gapAfter: 10 });
    this.rule();
    this.text(
      `This pack is part of the paid course "Arduino & Circuit Projects" on Electronics Engineering Mentor. ` +
        `It contains ${EXAM_PACK_TOTALS.vivaPairs} viva question-and-answer pairs, ${EXAM_PACK_TOTALS.mcqQuestions} multiple-choice ` +
        `questions in ${EXAM_PACK_MCQ_SETS.length} sets, and ${EXAM_PACK_TOTALS.mocks} mock-test compositions. ` +
        `Every MCQ answer key was recomputed from first principles out of the course lessons before publication.`,
      { gapAfter: 8 }
    );
    this.text(
      'How to use it: attempt each MCQ set clean (the answer key and explanations are printed after each set), ' +
        'read the viva answers aloud until they sound like your own, then sit a mock test against the clock.',
      { gapAfter: 8 }
    );
    this.text(
      'Honesty note: every experimental result in the parent course was validated by simulation or computation and is ' +
        'labelled simulated/computed — nothing in this pack claims a bench-verified result.',
      { gapAfter: 8 }
    );
    this.text('Contents', { size: 13, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 4 });
    for (const set of EXAM_PACK_VIVA_SETS) {
      this.text(`Viva — ${set.title} (${set.questions.length} pairs)`, { x: MARGIN + 12, gapAfter: 2 });
    }
    for (const set of EXAM_PACK_MCQ_SETS) {
      this.text(`MCQ — ${set.title} (${set.questions.length} questions, with answer key)`, { x: MARGIN + 12, gapAfter: 2 });
    }
    this.text(`Mock-test compositions (${EXAM_PACK_MOCKS.length})`, { x: MARGIN + 12, gapAfter: 2 });
  }

  private viva() {
    this.newPage();
    this.text('Part 1 — Viva Q&A', { size: 18, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 4 });
    this.text('Short oral-examination questions with model answers. Say each answer aloud in your own words.', { gapAfter: 10 });
    for (const set of EXAM_PACK_VIVA_SETS) {
      this.room(40);
      this.text(set.title, { size: 13, font: this.fonts.bold, color: COPPER, gapAfter: 6 });
      set.questions.forEach((q, i) => {
        this.text(`Q${i + 1}. ${q.question}`, { font: this.fonts.bold, gapAfter: 2 });
        this.text(q.answer, { x: MARGIN + 14, gapAfter: 10 });
      });
    }
  }

  private mcq() {
    this.newPage();
    this.text('Part 2 — MCQ Practice Sets', { size: 18, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 4 });
    this.text('Attempt each set before opening its answer key, which follows the set.', { gapAfter: 10 });
    for (const set of EXAM_PACK_MCQ_SETS) {
      this.room(40);
      this.text(set.title, { size: 13, font: this.fonts.bold, color: COPPER, gapAfter: 6 });
      set.questions.forEach((q, i) => {
        this.text(`Q${i + 1}. ${q.question}`, { font: this.fonts.bold, gapAfter: 2 });
        q.options.forEach((opt, oi) => {
          this.text(`${OPTION_LETTERS[oi]}. ${opt}`, { x: MARGIN + 14, gapAfter: 1 });
        });
        this.y -= 8;
      });
      this.room(40);
      this.text(`Answer key — ${set.title}`, { size: 12, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 6 });
      set.questions.forEach((q, i) => {
        this.text(
          `Q${i + 1}: ${OPTION_LETTERS[q.correctIndex]} — ${q.options[q.correctIndex]}`,
          { font: this.fonts.bold, gapAfter: 2 }
        );
        this.text(q.explanation, { x: MARGIN + 14, gapAfter: 10 });
      });
    }
  }

  private mocks() {
    this.newPage();
    this.text('Part 3 — Mock-Test Compositions', { size: 18, font: this.fonts.bold, color: PCB_GREEN, gapAfter: 4 });
    this.text('Sit these against the clock using the sets above (the in-app mock mode draws and times them for you).', { gapAfter: 10 });
    for (const mock of EXAM_PACK_MOCKS) {
      this.room(40);
      this.text(mock.title, { size: 12.5, font: this.fonts.bold, color: COPPER, gapAfter: 3 });
      const drawText = mock.draws.map((d) => `${d.count} from ${d.setId}`).join('; ');
      this.text(
        `Kind: ${mock.kind} · Time limit: ${mock.timeLimitMinutes} minutes` +
          (typeof mock.passPercent === 'number' ? ` · Pass mark: ${mock.passPercent}%` : ' · No pass mark — self-checked') +
          ` · Draws: ${drawText}.`,
        { gapAfter: 3 }
      );
      this.text(mock.notes, { gapAfter: 12 });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Cached generation — the bytes live only in this process's memory.   */
/* ------------------------------------------------------------------ */
let cached: Promise<Uint8Array> | null = null;

export function getExamPackPdfBytes(): Promise<Uint8Array> {
  if (!cached) {
    cached = new PdfBuilder().build().catch((err) => {
      cached = null; // never cache a failure — the next request retries
      throw err;
    });
  }
  return cached;
}
