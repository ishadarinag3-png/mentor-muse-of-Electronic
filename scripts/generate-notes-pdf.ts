/**
 * generate-notes-pdf.ts
 *
 * GAP-FILL PHASE 1 (GAP-FILL-PLAN.md §C): generates the downloadable
 * "Basic Electronics Notes" PDF from the app's REAL curriculum registries —
 * the same CurriculumLesson data the app teaches from — so the notes can
 * never drift from the lessons. Modelled on the generate-sitemap.ts
 * precedent: this script is the source of truth, the PDF is a regenerated
 * build artefact (public/downloads/, gitignored like public/photos/ —
 * the snapshot push cannot carry binaries; Render's build regenerates it).
 *
 * Content per lesson, all drawn from the lesson's own fields:
 *   - key idea (formalDefinition, else shortDescription)
 *   - key points (learningObjectives)
 *   - theory (coreTheory, the lesson's own text)
 *   - formulas + symbol tables (mathematicalModel: plain formula + variables)
 *   - worked example (problem, given values, steps, final answer)
 *   - common misconceptions (misconception vs scientificReality)
 * Plus three simple diagrams drawn natively with pdf-lib primitives
 * (Ohm's-law triangle, voltage-divider schematic, series/parallel) in the
 * lessons that teach them. Embedding the app's SVG diagrams is v2 work.
 *
 * Text pipeline: lesson text contains inline LaTeX fragments and Unicode
 * math; pdf-lib's standard Helvetica is WinAnsi-encoded, so text is first
 * plainified (LaTeX -> plain text) and then sanitised (Unicode -> WinAnsi,
 * Greek spelled out, superscripts -> ^n). The Punjabi fields
 * (punjabiSummary / punjabiExplanation) are deliberately NOT included:
 * WinAnsi cannot render Gurmukhi, and these are English-medium notes.
 *
 * Wired into `npm run build` after the sitemap step. Standalone:
 * `npm run generate:notes`.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import {
  CANONICAL_CHAPTERS,
  CANONICAL_MODULES,
  CANONICAL_TOPICS,
  CURRICULUM_VERSION,
  CurriculumRegistry,
} from '../src/lib/curriculum/curriculumRegistry';
import type { CurriculumLesson } from '../src/lib/curriculum/types';

const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = join(PROJECT_ROOT, 'public/downloads/basic-electronics-notes.pdf');
const SITE_URL = 'electronics-engineering-mentor.onrender.com';

/* ------------------------------------------------------------------ */
/* Build revision — mirrors vite.config.ts computeCurriculumRevision  */
/* (same inputs, same algorithm) so the cover stamp identifies the    */
/* same build the app's About box and SW cache name carry.            */
/* ------------------------------------------------------------------ */
function computeCurriculumRevision(): string {
  const hash = createHash('sha256');
  const targetDirs = [
    resolve(PROJECT_ROOT, 'src/lib/curriculum'),
    resolve(PROJECT_ROOT, 'src/lib/syllabus'),
  ];
  const walkAndHash = (dirPath: string): void => {
    if (!existsSync(dirPath)) return;
    const entries = readdirSync(dirPath, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    for (const entry of entries) {
      const fullPath = join(dirPath, entry.name);
      if (entry.isDirectory()) walkAndHash(fullPath);
      else if (entry.isFile() && /\.(ts|tsx|json|md)$/.test(entry.name)) {
        const stat = statSync(fullPath);
        hash.update(`${entry.name}:${stat.size}:${Math.floor(stat.mtimeMs)};`);
      }
    }
  };
  for (const dir of targetDirs) walkAndHash(dir);
  return hash.digest('hex').slice(0, 12);
}

/* ------------------------------------------------------------------ */
/* LaTeX -> plain text                                                 */
/* ------------------------------------------------------------------ */
const LATEX_SYMBOLS: Record<string, string> = {
  Omega: 'Ω', omega: 'ω', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ',
  Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
  Theta: 'Θ', iota: 'ι', kappa: 'κ', lambda: 'λ', Lambda: 'Λ', mu: 'µ',
  nu: 'ν', xi: 'ξ', pi: 'π', Pi: 'Π', rho: 'ρ', sigma: 'σ', Sigma: 'Σ',
  tau: 'τ', upsilon: 'υ', phi: 'φ', Phi: 'Φ', varphi: 'φ', chi: 'χ',
  psi: 'ψ', infty: '∞', cdot: '·', times: '×', pm: '±', mp: '∓', div: '÷',
  approx: '≈', sim: '∼', simeq: '≈', cong: '≅', equiv: '≡', neq: '≠',
  leq: '≤', geq: '≥', ll: '<<', gg: '>>', propto: '∝', partial: '∂',
  nabla: '∇', sum: '∑', prod: '∏', int: '∫', oint: '∮', in: '∈',
  notin: '∉', subset: '⊂', cup: '∪', cap: '∩', rightarrow: '→',
  leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', leftrightarrow: '↔',
  degree: '°', circ: '°', perp: '⊥', parallel: '∥', angle: '∠',
  therefore: '∴', because: '∵', quad: '  ', qquad: '    ',
  left: '', right: '', big: '', Big: '', bigg: '', Bigg: '',
  displaystyle: '', textstyle: '', limits: '', nolimits: '',
};
const LATEX_WRAPPERS = new Set([
  'text', 'mathrm', 'mathbf', 'mathit', 'mathbb', 'mathcal', 'mathfrak',
  'operatorname', 'textbf', 'textit', 'textsf', 'texttt', 'vec', 'hat',
  'bar', 'dot', 'ddot', 'tilde', 'overline', 'underline', 'boldsymbol',
  'boldsymbol', 'pmatrix', 'bmatrix', 'vmatrix', 'matrix', 'cases',
  'begin', 'end', 'boxed', 'color',
]);

function readGroup(s: string, i: number): { inner: string; next: number } {
  // s[i] === '{'
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}') {
      depth--;
      if (depth === 0) return { inner: s.slice(i + 1, j), next: j + 1 };
    }
  }
  return { inner: s.slice(i + 1), next: s.length };
}

function processLatex(s: string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (m) {
        const cmd = m[1];
        i += m[0].length;
        if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
          const a = readOperand(s, i); i = a.next;
          const b = readOperand(s, i); i = b.next;
          const num = processLatex(a.text);
          const den = processLatex(b.text);
          out += /^[\w.]+$/.test(num) && /^[\w.]+$/.test(den)
            ? `${num}/${den}`
            : `(${num})/(${den})`;
        } else if (cmd === 'sqrt') {
          if (s[i] === '[') {
            const close = s.indexOf(']', i);
            if (close > i) i = close + 1;
          }
          const a = readOperand(s, i); i = a.next;
          out += `sqrt(${processLatex(a.text)})`;
        } else if (LATEX_WRAPPERS.has(cmd)) {
          // \begin{env} / \end{env}: drop the environment name group itself.
          if ((cmd === 'begin' || cmd === 'end') && s[i] === '{') {
            i = readGroup(s, i).next;
          } else if (s[i] === '{') {
            const g = readGroup(s, i);
            out += processLatex(g.inner);
            i = g.next;
          }
        } else if (cmd in LATEX_SYMBOLS) {
          out += LATEX_SYMBOLS[cmd];
        }
        // unknown commands are dropped; any following group is processed
        // as a standalone group by the main loop.
        continue;
      }
      // single-char escape: \% \& \# \_ \{ \} \, \; \: \  \\ etc.
      const esc = s[i + 1];
      if (esc === undefined) { i += 1; continue; }
      if (esc === ',' || esc === ';' || esc === ':' || esc === ' ') out += ' ';
      else if (esc === '\\') out += ' ';
      else out += esc;
      i += 2;
      continue;
    }
    if (ch === '{') {
      const g = readGroup(s, i);
      out += processLatex(g.inner);
      i = g.next;
      continue;
    }
    if (ch === '}') { i++; continue; }
    if (ch === '^' || ch === '_') {
      // Parenthesised operand, e.g. the plain field's own "10^(n / N)":
      // consume the balanced parens as the operand instead of wrapping
      // the '(' itself (which produced "10^(()n / N)").
      let j = i + 1;
      while (s[j] === ' ') j++;
      if (s[j] === '(') {
        let depth = 0;
        let k = j;
        for (; k < s.length; k++) {
          if (s[k] === '(') depth++;
          else if (s[k] === ')') {
            depth--;
            if (depth === 0) break;
          }
        }
        const inner = processLatex(s.slice(j + 1, k));
        out += /^[+-]?[\w.]+$/.test(inner) ? ch + inner : `${ch}(${inner})`;
        i = k + 1;
        continue;
      }
      // Signed operand with no braces, e.g. "10^-19": the sign binds to
      // the number that follows it (otherwise it renders "10^(-)19").
      const signed = /^([+-])([\w.]+)/.exec(s.slice(i + 1));
      if (signed && s[i + 1] !== '{') {
        out += `${ch}${signed[1]}${signed[2]}`;
        i += 1 + signed[0].length;
        continue;
      }
      const op = readOperand(s, i + 1);
      const inner = processLatex(op.text);
      out += /^[+-]?[\w.]+$/.test(inner) ? ch + inner : `${ch}(${inner})`;
      i = op.next;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function readOperand(s: string, i: number): { text: string; next: number } {
  while (i < s.length && s[i] === ' ') i++;
  if (s[i] === '{') {
    const g = readGroup(s, i);
    return { text: g.inner, next: g.next };
  }
  if (s[i] === '\\') {
    const m = /^\\[a-zA-Z]+/.exec(s.slice(i));
    if (m) return { text: m[0], next: i + m[0].length };
    return { text: s.slice(i, i + 2), next: i + 2 };
  }
  return { text: s[i] ?? '', next: i + 1 };
}

export function plainifyLatex(input: string): string {
  let s = input.replace(/\\\[|\\\]/g, ' ').replace(/\\\(|\\\)/g, ' ');
  s = s.replace(/\$\$/g, ' ').replace(/\$/g, '');
  s = processLatex(s);
  return s.replace(/[ \t]+/g, ' ').replace(/\s+([,.;:)])/g, '$1').trim();
}

/* ------------------------------------------------------------------ */
/* Unicode -> WinAnsi sanitiser                                        */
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
  'μ': 'µ', 'ℰ': 'EMF', '℧': 'mho', '∮': 'closed integral', '∫': 'integral',
  '∑': 'sum', '∏': 'product', '∂': 'd', '∇': 'gradient', '∞': 'infinity',
  '√': 'sqrt', '≈': '~', '≅': '~', '≠': '!=', '≤': '<=', '≥': '>=',
  '→': '->', '←': '<-', '↔': '<->', '⇒': '=>', '⇐': '<=', '∝': 'proportional to',
  '∈': 'in', '∉': 'not in', '≡': '=', '∼': '~', '−': '-', '‐': '-',
  '′': "'", '″': '"', '⋅': '·', '∗': '*', '⊥': 'perpendicular to',
  '∥': 'parallel', '∠': 'angle', '∴': 'therefore', '∵': 'because',
  '∓': '-/+', '≪': '<<', '≫': '>>', '⊂': 'subset of', '∪': 'union',
  '∩': 'intersection',
};
// Characters WinAnsi (CP1252) can encode beyond ASCII 0x20-0x7E / 0xA0-0xFF.
const WINANSI_EXTRA = new Set(
  Array.from('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ')
);

export function sanitizeText(input: string): string {
  let s = input;
  // Ohm sign: attached to a prefix letter it reads as one unit (kΩ -> kohm);
  // standalone it is the unit name (Ω -> ohms).
  s = s.replace(/([kKMGTm])Ω/g, '$1ohm').replace(/Ω/g, 'ohms');
  s = s.replace(/[α-ωΑ-Ω]/g, (c) => GREEK[c] ?? c);
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (c) => SUPERSCRIPT[c] ?? c);
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => SUBSCRIPT[c] ?? c);
  for (const [from, to] of Object.entries(SYMBOL_MAP)) {
    s = s.split(from).join(to);
  }
  s = s.replace(/ /g, ' ').replace(/[​-‏‪-‮]/g, '');
  // Final pass: drop anything WinAnsi cannot encode (e.g. stray Gurmukhi).
  let out = '';
  for (const ch of s) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp === 10 || (cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0xff) || WINANSI_EXTRA.has(ch)) {
      out += ch;
    }
  }
  return out;
}

/** Full text pipeline: LaTeX plainify + markdown strip + WinAnsi sanitize. */
export function cleanText(input: string): string {
  let s = plainifyLatex(input);
  s = s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // [text](url) -> text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '');
  return sanitizeText(s).replace(/[ \t]+/g, ' ');
}

/* ------------------------------------------------------------------ */
/* Layout engine                                                       */
/* ------------------------------------------------------------------ */
const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const MARGIN = 54;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TOP_Y = PAGE_H - MARGIN;
const BOTTOM_Y = 64; // footer zone starts below this

const INK = rgb(0.11, 0.13, 0.17);
const MUTED = rgb(0.38, 0.42, 0.48);
const PCB_GREEN = rgb(0.078, 0.325, 0.176); // #14532D
const COPPER = rgb(0.66, 0.34, 0.12); // #A8561F
const PAPER_BOX = rgb(0.965, 0.945, 0.905);
const MYTH_BOX = rgb(0.985, 0.955, 0.885);
const WHITE = rgb(1, 1, 1);

interface Fonts {
  reg: PDFFont;
  bold: PDFFont;
  oblique: PDFFont;
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const words = rawLine.split(/\s+/).filter(Boolean);
    if (words.length === 0) { lines.push(''); continue; }
    let cur = '';
    for (const word of words) {
      const trial = cur ? `${cur} ${word}` : word;
      if (font.widthOfTextAtSize(trial, size) <= maxWidth || !cur) {
        cur = trial;
      } else {
        lines.push(cur);
        cur = word;
      }
    }
    if (cur) lines.push(cur);
  }
  return lines;
}

class Writer {
  doc: PDFDocument;
  fonts: Fonts;
  page: PDFPage;
  y: number;

  constructor(doc: PDFDocument, fonts: Fonts) {
    this.doc = doc;
    this.fonts = fonts;
    this.page = doc.addPage([PAGE_W, PAGE_H]);
    this.y = TOP_Y;
  }

  newPage(): void {
    this.page = this.doc.addPage([PAGE_W, PAGE_H]);
    this.y = TOP_Y;
  }

  ensure(height: number): void {
    if (this.y - height < BOTTOM_Y) this.newPage();
  }

  line(text: string, font: PDFFont, size: number, color = INK, x = MARGIN): void {
    this.page.drawText(text, { x, y: this.y - size, size, font, color });
    this.y -= size * 1.45;
  }

  para(
    text: string,
    opts: { font?: PDFFont; size?: number; color?: RGB; indent?: number; gapAfter?: number } = {}
  ): void {
    const font = opts.font ?? this.fonts.reg;
    const size = opts.size ?? 10;
    const indent = opts.indent ?? 0;
    const lh = size * 1.45;
    const lines = wrapText(text, font, size, CONTENT_W - indent);
    for (const ln of lines) {
      this.ensure(lh);
      if (ln) this.page.drawText(ln, { x: MARGIN + indent, y: this.y - size, size, font, color: opts.color ?? INK });
      this.y -= lh;
    }
    this.y -= opts.gapAfter ?? 4;
  }

  gap(h: number): void {
    this.y -= h;
  }
}

/* ------------------------------------------------------------------ */
/* Diagrams (pdf-lib primitives, our own drawings)                     */
/* ------------------------------------------------------------------ */
type RGB = ReturnType<typeof rgb>;

function resistorBox(w: Writer, cx: number, cy: number, vertical: boolean, label: string): void {
  const p = w.page;
  const len = 34;
  const wid = 13;
  if (vertical) {
    p.drawRectangle({ x: cx - wid / 2, y: cy - len / 2, width: wid, height: len, borderColor: INK, borderWidth: 1.2, color: WHITE });
    p.drawText(label, { x: cx + wid / 2 + 5, y: cy - 4, size: 9.5, font: w.fonts.bold, color: INK });
  } else {
    p.drawRectangle({ x: cx - len / 2, y: cy - wid / 2, width: len, height: wid, borderColor: INK, borderWidth: 1.2, color: WHITE });
    p.drawText(label, { x: cx - 6, y: cy + wid / 2 + 4, size: 9.5, font: w.fonts.bold, color: INK });
  }
}

function wire(w: Writer, x1: number, y1: number, x2: number, y2: number): void {
  w.page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: 1.2, color: INK });
}

function nodeDot(w: Writer, x: number, y: number): void {
  w.page.drawCircle({ x, y, size: 3.2, color: INK });
}

/** Ohm's-law triangle for the Ohm's-law lesson. Height ~118pt. */
function drawOhmTriangle(w: Writer, caption: string): void {
  const H = 118;
  w.ensure(H + 6);
  const top = w.y;
  const cx = MARGIN + CONTENT_W / 2;
  const apexY = top - 8;
  const baseY = top - 78;
  const halfBase = 62;
  const midY = baseY + 30;
  const midHalf = halfBase * ((apexY - midY) / (apexY - baseY));
  const p = w.page;
  wire(w, cx, apexY, cx - halfBase, baseY);
  wire(w, cx, apexY, cx + halfBase, baseY);
  wire(w, cx - halfBase, baseY, cx + halfBase, baseY);
  wire(w, cx - midHalf, midY, cx + midHalf, midY);
  wire(w, cx, midY, cx, baseY);
  p.drawText('V', { x: cx - 5, y: midY + 9, size: 14, font: w.fonts.bold, color: PCB_GREEN });
  p.drawText('I', { x: cx - midHalf / 2 - 4, y: baseY + 9, size: 14, font: w.fonts.bold, color: PCB_GREEN });
  p.drawText('R', { x: cx + midHalf / 2 - 4, y: baseY + 9, size: 14, font: w.fonts.bold, color: PCB_GREEN });
  const cap = `The Ohm's-law triangle: cover the quantity you want and the positions left give the formula (${caption}).`;
  const lines = wrapText(cap, w.fonts.oblique, 8.5, CONTENT_W);
  let cy = baseY - 14;
  for (const ln of lines) {
    p.drawText(ln, { x: MARGIN + (CONTENT_W - w.fonts.oblique.widthOfTextAtSize(ln, 8.5)) / 2, y: cy, size: 8.5, font: w.fonts.oblique, color: MUTED });
    cy -= 12;
  }
  w.y = top - H;
}

/** Series voltage-divider schematic. Height ~150pt. */
function drawDivider(w: Writer, caption: string): void {
  const H = 150;
  w.ensure(H + 6);
  const top = w.y;
  const leftX = MARGIN + 120;
  const rightX = leftX + 170;
  const topY = top - 16;
  const botY = top - 118;
  const midNodeY = (topY + botY) / 2 + 8;
  const p = w.page;
  // loop: source on the left leg, R1/R2 stacked on the right leg
  wire(w, leftX, topY, rightX, topY);
  wire(w, leftX, botY, rightX, botY);
  wire(w, leftX, topY, leftX, (topY + botY) / 2 + 14);
  wire(w, leftX, (topY + botY) / 2 - 14, leftX, botY);
  // battery symbol on left leg (long/short pair)
  const bY = (topY + botY) / 2;
  wire(w, leftX - 14, bY + 5, leftX + 14, bY + 5);
  wire(w, leftX - 7, bY - 5, leftX + 7, bY - 5);
  p.drawText('+', { x: leftX - 26, y: bY + 2, size: 11, font: w.fonts.bold, color: INK });
  p.drawText('V_in', { x: leftX - 52, y: bY - 4, size: 10, font: w.fonts.bold, color: INK });
  // R1 upper, R2 lower on right leg
  wire(w, rightX, topY, rightX, midNodeY + 26);
  resistorBox(w, rightX, midNodeY + 9, true, 'R1');
  resistorBox(w, rightX, midNodeY - 30, true, 'R2');
  wire(w, rightX, midNodeY - 47, rightX, botY);
  nodeDot(w, rightX, midNodeY - 8);
  // Vout tap
  wire(w, rightX, midNodeY - 8, rightX + 58, midNodeY - 8);
  p.drawText('V_out', { x: rightX + 64, y: midNodeY - 12, size: 10, font: w.fonts.bold, color: PCB_GREEN });
  p.drawText('(across R2)', { x: rightX + 64, y: midNodeY - 25, size: 8.5, font: w.fonts.reg, color: MUTED });
  const lines = wrapText(caption, w.fonts.oblique, 8.5, CONTENT_W);
  let cy = botY - 14;
  for (const ln of lines) {
    p.drawText(ln, { x: MARGIN + (CONTENT_W - w.fonts.oblique.widthOfTextAtSize(ln, 8.5)) / 2, y: cy, size: 8.5, font: w.fonts.oblique, color: MUTED });
    cy -= 12;
  }
  w.y = top - H;
}

/** Series + parallel resistor schematics side by side. Height ~140pt. */
function drawSeriesParallel(w: Writer, seriesCaption: string, parallelCaption: string): void {
  const H = 140;
  w.ensure(H + 6);
  const top = w.y;
  const p = w.page;
  // ---- Series (left half) ----
  const sx = MARGIN + 20;
  const sTop = top - 14;
  const sBot = top - 96;
  const sRight = sx + 168;
  wire(w, sx, sTop, sRight, sTop);
  wire(w, sx, sBot, sRight, sBot);
  wire(w, sx, sTop, sx, sBot);
  // three resistors along the top wire
  let rx = sx + 28;
  for (const lab of ['R1', 'R2', 'R3']) {
    wire(w, rx, sTop, rx + 8, sTop);
    resistorBox(w, rx + 25, sTop, false, lab);
    rx += 56;
    wire(w, rx - 6, sTop, rx + 2, sTop);
  }
  wire(w, sRight, sTop, sRight, sBot);
  p.drawText('Series', { x: sx + 62, y: sBot - 14, size: 9.5, font: w.fonts.bold, color: PCB_GREEN });
  // ---- Parallel (right half) ----
  const px = MARGIN + CONTENT_W / 2 + 26;
  const pTop = top - 14;
  const pBot = top - 96;
  const pRight = px + 150;
  wire(w, px, pTop, px, pBot);
  wire(w, pRight, pTop, pRight, pBot);
  const branchYs = [pTop - 8, (pTop + pBot) / 2, pBot + 8];
  for (let b = 0; b < 3; b++) {
    const by = branchYs[b];
    wire(w, px, by, px + 42, by);
    resistorBox(w, px + 66, by, false, `R${b + 1}`);
    wire(w, px + 90, by, pRight, by);
    nodeDot(w, px, by);
    nodeDot(w, pRight, by);
  }
  p.drawText('Parallel', { x: px + 52, y: pBot - 14, size: 9.5, font: w.fonts.bold, color: PCB_GREEN });
  const seriesLines = wrapText(`Series: ${seriesCaption}`, w.fonts.oblique, 8.5, CONTENT_W / 2 - 8);
  const parallelLines = wrapText(`Parallel: ${parallelCaption}`, w.fonts.oblique, 8.5, CONTENT_W / 2 - 8);
  let cy = top - 124;
  for (const ln of seriesLines) {
    p.drawText(ln, { x: MARGIN, y: cy, size: 8.5, font: w.fonts.oblique, color: MUTED });
    cy -= 12;
  }
  cy = top - 124;
  for (const ln of parallelLines) {
    p.drawText(ln, { x: MARGIN + CONTENT_W / 2 + 14, y: cy, size: 8.5, font: w.fonts.oblique, color: MUTED });
    cy -= 12;
  }
  w.y = top - H;
}

const DIAGRAM_FOR_LESSON: Record<string, 'ohm' | 'divider' | 'seriesParallel'> = {
  'lesson-ohms-law': 'ohm',
  'ch3_l7_voltage_divider': 'divider',
  'lesson-voltage-dividers': 'divider',
  'ch3_l4_series_circuits': 'seriesParallel',
  'ch3_l5_parallel_circuits': 'seriesParallel',
};

/* ------------------------------------------------------------------ */
/* Content assembly                                                    */
/* ------------------------------------------------------------------ */
interface ChapterBlock {
  chapterId: string;
  chapterTitle: string;
  chapterNum: string;
  moduleTitle: string;
  description: string;
  lessons: CurriculumLesson[];
}

function buildChapterBlocks(): ChapterBlock[] {
  const byId = new Map(CurriculumRegistry.getPublishedLessons().map((l) => [l.id, l]));
  const blocks: ChapterBlock[] = [];
  for (const ch of CANONICAL_CHAPTERS) {
    const lessons: CurriculumLesson[] = [];
    for (const topic of CANONICAL_TOPICS.filter((t) => t.chapterId === ch.id)) {
      for (const id of topic.lessonIds) {
        const lesson = byId.get(id);
        if (lesson) lessons.push(lesson);
      }
    }
    const module = CANONICAL_MODULES.find((m) => m.id === ch.moduleId);
    const numMatch = /Chapter\s+(\d+)/.exec(ch.title);
    blocks.push({
      chapterId: ch.id,
      chapterTitle: ch.title,
      chapterNum: numMatch ? numMatch[1] : String(blocks.length + 1),
      moduleTitle: module?.title ?? '',
      description: ch.description,
      lessons,
    });
  }
  return blocks;
}

function stripLessonPrefix(title: string): string {
  return title.replace(/^Lesson\s+\d+:\s*/i, '');
}

function renderLesson(
  w: Writer,
  lesson: CurriculumLesson,
  heading: string,
  pageOf: Map<string, number>,
  bodyPageOffset: number
): void {
  // Lesson heading (page recorded AFTER ensure, so a heading that moves
  // to a fresh page is recorded on the page it actually lands on)
  w.ensure(46);
  pageOf.set(lesson.id, w.doc.getPageCount() + bodyPageOffset);
  w.page.drawRectangle({ x: MARGIN, y: w.y - 30, width: 3.5, height: 26, color: COPPER });
  const titleLines = wrapText(cleanText(heading), w.fonts.bold, 13.5, CONTENT_W - 12);
  let ty = w.y;
  for (const ln of titleLines) {
    w.page.drawText(ln, { x: MARGIN + 10, y: ty - 13.5, size: 13.5, font: w.fonts.bold, color: PCB_GREEN });
    ty -= 19;
  }
  w.y = ty - 4;

  const sectionHead = (text: string): void => {
    w.ensure(30);
    w.page.drawText(text.toUpperCase(), { x: MARGIN, y: w.y - 9.5, size: 9.5, font: w.fonts.bold, color: COPPER });
    w.y -= 17;
  };

  // Key idea
  const keyIdea = lesson.formalDefinition ?? lesson.shortDescription;
  if (keyIdea) {
    sectionHead('Key idea');
    w.para(cleanText(keyIdea), { gapAfter: 6 });
  }

  // Key points
  if (lesson.learningObjectives.length > 0) {
    sectionHead('Key points');
    for (const obj of lesson.learningObjectives) {
      w.para(`•  ${cleanText(obj)}`, { indent: 6, gapAfter: 1.5 });
    }
    w.gap(5);
  }

  // Theory
  if (lesson.coreTheory) {
    sectionHead('Theory in brief');
    for (const chunk of cleanText(lesson.coreTheory).split('\n')) {
      if (chunk.trim()) w.para(chunk, { gapAfter: 3 });
    }
    w.gap(3);
  }

  // Diagram (native, only in the lessons mapped above)
  const diagram = DIAGRAM_FOR_LESSON[lesson.id];
  if (diagram === 'ohm') {
    const eq = lesson.mathematicalModel[0];
    drawOhmTriangle(w, eq ? cleanText(eq.plain) : "V = I x R");
  } else if (diagram === 'divider') {
    const eq = lesson.mathematicalModel.find((e) => /V_out/.test(e.plain) && /R2/.test(e.plain)) ?? lesson.mathematicalModel[0];
    drawDivider(w, eq ? `Divider rule (from this lesson): ${cleanText(eq.plain)}` : 'The voltage divider: V_out is the share of V_in that falls across R2.');
  } else if (diagram === 'seriesParallel') {
    const seriesEq = lesson.mathematicalModel.find((e) => /R_eq|R_total|R_s/.test(e.plain));
    const parallelEq = lesson.mathematicalModel.find((e) => /1\/R|parallel/i.test(`${e.plain} ${e.name}`));
    drawSeriesParallel(
      w,
      seriesEq ? cleanText(seriesEq.plain) : 'the same current flows through every resistor',
      parallelEq ? cleanText(parallelEq.plain) : 'the same voltage appears across every branch'
    );
  }

  // Formulas + symbol tables
  if (lesson.mathematicalModel.length > 0) {
    sectionHead('Formulas');
    for (const eq of lesson.mathematicalModel) {
      w.ensure(30);
      w.para(cleanText(eq.name), { font: w.fonts.bold, size: 10, gapAfter: 1 });
      w.para(cleanText(eq.plain), { indent: 10, gapAfter: 2 });
      for (const v of eq.variables) {
        const unit = v.unit ? ` [${cleanText(v.unit)}]` : '';
        w.para(`${cleanText(v.symbol)} — ${cleanText(v.meaning)}${unit}`, { size: 9, indent: 18, gapAfter: 0.5 });
      }
      if (eq.workedSubstitution) {
        const sub = cleanText(eq.workedSubstitution);
        // The lessons' substitutions already end with their computed value;
        // append the stored result only when the substitution is a bare
        // setup with no '=' of its own (avoids "= 3.3 V = 3.3 V").
        const suffix = eq.result && !sub.includes('=') ? ` = ${cleanText(eq.result)}` : '';
        w.para(`Check: ${sub}${suffix}`, { size: 9, indent: 18, gapAfter: 1 });
      }
      w.gap(4);
    }
  }

  // Worked example (the lesson's own numbers)
  const examples = [lesson.workedExample, ...(lesson.workedExamples ?? [])];
  for (const ex of examples) {
    sectionHead('Worked example');
    w.para(cleanText(ex.problemStatement), { gapAfter: 4 });
    const given = Object.entries(ex.givenValues);
    if (given.length > 0) {
      w.para('Given', { font: w.fonts.bold, size: 9.5, gapAfter: 1 });
      for (const [k, v] of given) {
        w.para(`${cleanText(k)}: ${cleanText(v)}`, { size: 9.5, indent: 10, gapAfter: 0.5 });
      }
      w.gap(3);
    }
    for (const step of ex.stepByStepSolution) {
      w.para(cleanText(step), { size: 9.8, indent: 6, gapAfter: 2 });
    }
    w.para(`Answer: ${cleanText(ex.finalAnswer)}`, { font: w.fonts.bold, gapAfter: 6 });
  }

  // Misconceptions
  if (lesson.commonMisconceptions.length > 0) {
    sectionHead('Common misconceptions');
    for (const mc of lesson.commonMisconceptions) {
      const myth = `Myth: ${cleanText(mc.misconception)}`;
      const reality = `Reality: ${cleanText(mc.scientificReality)}`;
      const mythLines = wrapText(myth, w.fonts.reg, 9.3, CONTENT_W - 20);
      const realityLines = wrapText(reality, w.fonts.reg, 9.3, CONTENT_W - 20);
      const boxH = (mythLines.length + realityLines.length) * 13.5 + 12;
      w.ensure(boxH + 4);
      const boxTop = w.y;
      w.page.drawRectangle({
        x: MARGIN, y: boxTop - boxH, width: CONTENT_W, height: boxH,
        color: MYTH_BOX, borderColor: COPPER, borderWidth: 0.6,
      });
      let by = boxTop - 7;
      for (const ln of mythLines) {
        w.page.drawText(ln, { x: MARGIN + 10, y: by - 9.3, size: 9.3, font: w.fonts.oblique, color: INK });
        by -= 13.5;
      }
      for (const ln of realityLines) {
        w.page.drawText(ln, { x: MARGIN + 10, y: by - 9.3, size: 9.3, font: w.fonts.reg, color: INK });
        by -= 13.5;
      }
      w.y = boxTop - boxH - 6;
    }
  }
  w.gap(10);
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */
async function main(): Promise<void> {
  const blocks = buildChapterBlocks();
  const lessons = CurriculumRegistry.getPublishedLessons();
  const totalEquations = lessons.reduce((a, l) => a + l.mathematicalModel.length, 0);
  const totalMisconceptions = lessons.reduce((a, l) => a + l.commonMisconceptions.length, 0);
  const revision = computeCurriculumRevision();
  const today = new Date().toISOString().slice(0, 10);

  const doc = await PDFDocument.create();
  doc.setTitle('Basic Electronics Notes — Electronics Engineering Mentor');
  doc.setAuthor('Electronics Engineering Mentor');
  doc.setSubject(`Circuit theory notes generated from the ${lessons.length}-lesson Electronics Engineering Mentor course: definitions, formulas with symbol tables, worked examples and common misconceptions.`);
  doc.setKeywords(['basic electronics notes pdf', 'circuit theory', "Ohm's law", 'voltage divider', 'electronics notes']);
  doc.setCreator('Electronics Engineering Mentor — generate-notes-pdf');

  const fonts: Fonts = {
    reg: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
    oblique: await doc.embedFont(StandardFonts.HelveticaOblique),
  };
  const w = new Writer(doc, fonts);

  /* ---- Cover (page 1) ---- */
  w.page.drawRectangle({ x: 0, y: PAGE_H - 210, width: PAGE_W, height: 210, color: PCB_GREEN });
  w.page.drawText('ELECTRONICS ENGINEERING MENTOR', { x: MARGIN, y: PAGE_H - 92, size: 12, font: fonts.bold, color: rgb(0.85, 0.9, 0.86) });
  w.page.drawText('Basic Electronics', { x: MARGIN, y: PAGE_H - 138, size: 33, font: fonts.bold, color: WHITE });
  w.page.drawText('Notes', { x: MARGIN, y: PAGE_H - 178, size: 33, font: fonts.bold, color: WHITE });
  w.y = PAGE_H - 262;
  w.para('Circuit Theory Course — definitions, formulas with symbol tables, worked examples and common misconceptions for every lesson.', { size: 12, gapAfter: 10 });
  w.para(`${lessons.length} lessons · ${blocks.length} chapters · ${totalEquations} formulas · ${totalMisconceptions} misconceptions corrected`, { font: fonts.bold, size: 11.5, gapAfter: 16 });
  w.para(
    'These notes are generated automatically from the very lessons taught in the Electronics Engineering Mentor app, so they always match the course. Every definition, formula, number and worked example below is the lesson\u2019s own — nothing is copied from a textbook and nothing is added from outside.',
    { size: 10.5, gapAfter: 8 }
  );
  w.para(
    'Diagrams, photos, simulations and practice questions live in the interactive course. Three simple diagrams (Ohm\u2019s-law triangle, voltage divider, series/parallel) are drawn directly in these notes.',
    { size: 10.5, gapAfter: 16 }
  );
  w.para(`Course version ${CURRICULUM_VERSION} · Build ${revision} · Generated ${today}`, { size: 9.5, color: MUTED, gapAfter: 2 });
  w.para(`Free online course: https://${SITE_URL}`, { size: 9.5, color: MUTED, gapAfter: 2 });

  /* ---- Body (contents pages are inserted afterwards) ---- */
  const chapterPageOf = new Map<string, number>();
  const lessonPageOf = new Map<string, number>();
  // Contents pages are inserted at index 1 (after the cover) once the body
  // has rendered, shifting every body page by +contentsPages. The count is
  // computed up front from the known entry list, so body rendering can
  // record FINAL page numbers directly.
  const contentsPages = computeContentsPages(blocks, fonts);
  const bodyOffset = contentsPages; // pages inserted after the cover

  for (const block of blocks) {
    w.newPage();
    chapterPageOf.set(block.chapterId, w.doc.getPageCount() + bodyOffset);
    // Chapter band
    w.page.drawRectangle({ x: 0, y: w.y - 64, width: PAGE_W, height: 76, color: PCB_GREEN });
    w.page.drawText(cleanText(block.moduleTitle).toUpperCase(), { x: MARGIN, y: w.y - 16, size: 8.5, font: fonts.bold, color: rgb(0.8, 0.87, 0.82) });
    const chLines = wrapText(cleanText(block.chapterTitle), fonts.bold, 17, CONTENT_W);
    let cy = w.y - 26;
    for (const ln of chLines) {
      w.page.drawText(ln, { x: MARGIN, y: cy - 17, size: 17, font: fonts.bold, color: WHITE });
      cy -= 23;
    }
    w.y -= 88;
    w.para(cleanText(block.description), { size: 10.5, gapAfter: 4 });
    w.para(`${block.lessons.length} lesson${block.lessons.length === 1 ? '' : 's'}`, { size: 9.5, color: MUTED, gapAfter: 10 });
    block.lessons.forEach((lesson, idx) => {
      renderLesson(w, lesson, `${block.chapterNum}.${idx + 1}  ${stripLessonPrefix(lesson.title)}`, lessonPageOf, bodyOffset);
    });
  }

  /* ---- Closing page ---- */
  w.newPage();
  w.page.drawText('ABOUT THESE NOTES', { x: MARGIN, y: w.y - 11, size: 11, font: fonts.bold, color: COPPER });
  w.y -= 24;
  w.para(
    `Basic Electronics Notes is generated from the Electronics Engineering Mentor course (Circuit Theory, ${lessons.length} lessons) every time the app is built. If a lesson is corrected, the next build of these notes carries the correction — the file you are reading can never drift from the course it summarises.`,
    { gapAfter: 6 }
  );
  w.para(
    'What the notes leave out on purpose: the course\u2019s diagrams and real component photos, interactive simulations, the Component Library (120 lessons), the Electronics Syllabus (115 lessons) and all practice questions live in the app itself.',
    { gapAfter: 6 }
  );
  w.para(`Study free at https://${SITE_URL}`, { font: fonts.bold, gapAfter: 6 });
  w.para(`Course version ${CURRICULUM_VERSION} · Build ${revision} · Generated ${today}`, { size: 9.5, color: MUTED });

  /* ---- Insert + draw contents pages after the cover ---- */
  for (let i = 0; i < contentsPages; i++) {
    doc.insertPage(1 + i, [PAGE_W, PAGE_H]);
  }
  drawContents(doc, fonts, blocks, chapterPageOf, lessonPageOf, contentsPages);

  /* ---- Footers + page numbers (all pages except the cover) ---- */
  const totalPages = doc.getPageCount();
  for (let i = 1; i < totalPages; i++) {
    const page = doc.getPage(i);
    page.drawText(`Electronics Engineering Mentor — Basic Electronics Notes · ${SITE_URL}`, {
      x: MARGIN, y: 40, size: 7.5, font: fonts.reg, color: MUTED,
    });
    const label = `Page ${i + 1} of ${totalPages}`;
    page.drawText(label, {
      x: PAGE_W - MARGIN - fonts.reg.widthOfTextAtSize(label, 7.5), y: 40, size: 7.5, font: fonts.reg, color: MUTED,
    });
    page.drawLine({ start: { x: MARGIN, y: 50 }, end: { x: PAGE_W - MARGIN, y: 50 }, thickness: 0.5, color: rgb(0.82, 0.84, 0.86) });
  }

  const bytes = await doc.save();
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, bytes);
  console.log(
    `[generate-notes-pdf] wrote ${OUT_PATH}: ${totalPages} pages, ${bytes.length} bytes, ` +
      `${lessons.length} lessons, ${blocks.length} chapters, build ${revision}`
  );
}

/* Contents layout is simulated from the entry list with the same metrics
   the drawer uses, so the reserved page count is exact. */
const CONTENTS_TITLE_H = 40;
const CONTENTS_CHAPTER_H = 21;
const CONTENTS_LESSON_H = 13.5;

function contentsHeight(blocks: ChapterBlock[], fonts: Fonts): number {
  void fonts;
  let h = CONTENTS_TITLE_H;
  for (const b of blocks) {
    h += CONTENTS_CHAPTER_H + b.lessons.length * CONTENTS_LESSON_H + 6;
  }
  return h;
}

function computeContentsPages(blocks: ChapterBlock[], fonts: Fonts): number {
  const usable = TOP_Y - BOTTOM_Y;
  // Slack: the drawer never strands a chapter heading at a page foot, which
  // wastes up to one chapter block per boundary — reserve for it.
  const slack = blocks.length * (CONTENTS_CHAPTER_H + CONTENTS_LESSON_H);
  return Math.max(1, Math.ceil((contentsHeight(blocks, fonts) + slack) / usable));
}

function drawContents(
  doc: PDFDocument,
  fonts: Fonts,
  blocks: ChapterBlock[],
  chapterPageOf: Map<string, number>,
  lessonPageOf: Map<string, number>,
  contentsPages: number
): void {
  let pageIdx = 1;
  let page = doc.getPage(pageIdx);
  let y = TOP_Y;
  const lastContentsIdx = contentsPages; // contents occupy indices 1..contentsPages
  const freshPage = (): void => {
    pageIdx++;
    if (pageIdx > lastContentsIdx) {
      throw new Error('Contents overflowed its reserved pages — increase the slack in computeContentsPages.');
    }
    page = doc.getPage(pageIdx);
    y = TOP_Y;
  };
  const room = (h: number): void => {
    if (y - h < BOTTOM_Y) freshPage();
  };
  page.drawText('CONTENTS', { x: MARGIN, y: y - 16, size: 16, font: fonts.bold, color: PCB_GREEN });
  y -= CONTENTS_TITLE_H;
  const drawEntry = (text: string, pageNum: number, font: PDFFont, size: number, x: number, color: typeof INK): void => {
    const maxW = CONTENT_W - (x - MARGIN) - 34;
    let t = text;
    while (t.length > 4 && font.widthOfTextAtSize(t, size) > maxW) t = t.slice(0, -2);
    if (t !== text) t = `${t.trimEnd()}...`;
    page.drawText(t, { x, y: y - size, size, font, color });
    const pn = String(pageNum);
    page.drawText(pn, { x: PAGE_W - MARGIN - font.widthOfTextAtSize(pn, size), y: y - size, size, font, color: MUTED });
  };
  for (const b of blocks) {
    room(CONTENTS_CHAPTER_H + CONTENTS_LESSON_H);
    drawEntry(cleanText(b.chapterTitle), chapterPageOf.get(b.chapterId) ?? 0, fonts.bold, 10.5, MARGIN, PCB_GREEN);
    y -= CONTENTS_CHAPTER_H;
    b.lessons.forEach((lesson, idx) => {
      room(CONTENTS_LESSON_H);
      drawEntry(
        `${b.chapterNum}.${idx + 1}  ${stripLessonPrefix(cleanText(lesson.title))}`,
        lessonPageOf.get(lesson.id) ?? 0,
        fonts.reg, 9.3, MARGIN + 14, INK
      );
      y -= CONTENTS_LESSON_H;
    });
    y -= 6;
  }
}

main().catch((err) => {
  console.error('[generate-notes-pdf] FAILED:', err);
  process.exit(1);
});
