import React, { useMemo, useEffect, useState } from 'react';
import katex from 'katex';

/**
 * FA-018: KaTeX is the single maths engine. The former 'auto' (KaTeX with a
 * MathJax CDN fallback) and 'mathjax' modes are gone with the MathJax CDN
 * itself; stored preferences in those values migrate to 'katex' on read.
 * 'latex' remains: it is not a second engine, just a raw-source view.
 */
export type MathEngineMode = 'katex' | 'latex';

const MATH_ENGINE_STORAGE_KEY = 'eem_math_engine_pref';
const MATH_ENGINE_CHANGE_EVENT = 'eem-math-engine-change';

export function getPreferredMathEngine(): MathEngineMode {
  try {
    const saved = localStorage.getItem(MATH_ENGINE_STORAGE_KEY);
    if (saved === 'katex' || saved === 'latex') {
      return saved;
    }
    // Legacy 'auto' / 'mathjax' preferences (pre-FA-018) migrate to KaTeX.
    if (saved === 'auto' || saved === 'mathjax') {
      return 'katex';
    }
  } catch {
    // ignore storage errors
  }
  return 'katex';
}

export function setPreferredMathEngine(mode: MathEngineMode): void {
  try {
    localStorage.setItem(MATH_ENGINE_STORAGE_KEY, mode);
    window.dispatchEvent(new CustomEvent(MATH_ENGINE_CHANGE_EVENT, { detail: mode }));
  } catch {
    // ignore storage errors
  }
}

export interface MathRendererProps {
  /** The LaTeX equation string to render */
  latex?: string;
  /** Legacy/Alternative prop alias for latex */
  equation?: string;
  /** Legacy/Alternative prop alias for latex */
  formula?: string;
  /** Legacy/Alternative prop alias for latex */
  math?: string;
  /** Optional children as fallback or latex string */
  children?: React.ReactNode;
  /** Whether to render as a display block (centered, larger) or inline */
  block?: boolean;
  /** Explicit inline mode override */
  inline?: boolean;
  /** Override rendering engine ('katex' | 'latex') */
  engine?: MathEngineMode;
  /** Additional CSS class names */
  className?: string;
  /** Fallback text or plain formula when LaTeX is unavailable or invalid */
  fallbackText?: string;
  /** Optional custom inline styles */
  style?: React.CSSProperties;
}

/**
 * Standard Electronics Engineering LaTeX macros supported by KaTeX
 */
export const EE_LATEX_MACROS: Record<string, string> = {
  '\\ohm': '\\,\\Omega',
  '\\kohm': '\\,\\text{k}\\Omega',
  '\\mohm': '\\,\\text{M}\\Omega',
  '\\uF': '\\,\\mu\\text{F}',
  '\\nF': '\\,\\text{nF}',
  '\\pF': '\\,\\text{pF}',
  '\\mH': '\\,\\text{mH}',
  '\\uH': '\\,\\mu\\text{H}',
  '\\Vrms': 'V_{\\text{rms}}',
  '\\Irms': 'I_{\\text{rms}}',
  '\\Vpp': 'V_{\\text{pp}}',
  '\\Vth': 'V_{\\text{th}}',
  '\\Rth': 'R_{\\text{th}}',
  '\\Zth': 'Z_{\\text{th}}',
  '\\Inorton': 'I_{\\text{N}}',
  '\\phasor': '\\vec{#1}',
  '\\degree': '^\\circ',
  '\\deg': '^\\circ',
  '\\dB': '\\,\\text{dB}',
  '\\dBm': '\\,\\text{dBm}',
  '\\sinc': '\\operatorname{sinc}'
};

/**
 * Intelligent helper to convert raw LaTeX fragments into readable plain text
 * with unicode math symbols for robust zero-fail fallback rendering.
 */
export function formatLatexToReadableMath(raw: string): string {
  if (!raw) return '';

  const formatted = raw
    .replace(/^["']|["']$/g, '')
    .replace(/^\$\$|\$\$$/g, '')
    .replace(/^\$|\$$/g, '')
    .replace(/^\\\[|\\\]$/g, '')
    .replace(/^\\\(|\\\)$/g, '')
    // Replace Greek symbols
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\tau/g, 'τ')
    .replace(/\\phi/g, 'ϕ')
    .replace(/\\varphi/g, 'φ')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\rho/g, 'ρ')
    .replace(/\\epsilon/g, 'ε')
    .replace(/\\varepsilon/g, 'ε')
    .replace(/\\eta/g, 'η')
    // Replace mathematical operators & relations
    .replace(/\\times/g, ' × ')
    .replace(/\\cdot/g, ' · ')
    .replace(/\\pm/g, ' ± ')
    .replace(/\\approx/g, ' ≈ ')
    .replace(/\\neq/g, ' ≠ ')
    .replace(/\\leq/g, ' ≤ ')
    .replace(/\\geq/g, ' ≥ ')
    .replace(/\\le\b/g, ' ≤ ')
    .replace(/\\ge\b/g, ' ≥ ')
    .replace(/\\infty/g, '∞')
    .replace(/\\parallel/g, ' ∥ ')
    .replace(/\\angle/g, '∠')
    .replace(/\\rightarrow/g, ' → ')
    .replace(/\\leftarrow/g, ' ← ')
    .replace(/\\leftrightarrow/g, ' ↔ ')
    .replace(/\\Rightarrow/g, ' ⇒ ')
    .replace(/\\sum/g, '∑')
    .replace(/\\int/g, '∫')
    .replace(/\\partial/g, '∂')
    .replace(/\\nabla/g, '∇')
    .replace(/\\quad/g, '   ')
    .replace(/\\qquad/g, '      ')
    .replace(/\\,/g, ' ')
    // Handle fractions \frac{A}{B} -> (A) / (B)
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1) / ($2)')
    // Handle square roots \sqrt{A} -> √(A)
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    // Handle text styling wrappers \text{...}, \mathrm{...}, \mathbf{...}
    .replace(/\\(?:text|mathrm|mathbf|mathit|textsf)\{([^}]+)\}/g, '$1')
    // Handle brackets \left( \right) \left[ \right]
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\left\\{/g, '{')
    .replace(/\\right\\}/g, '}')
    // Clean remaining backslashes before plain words
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .replace(/[{}]/g, '')
    .trim();

  return formatted;
}

/**
 * Validates and sanitizes a mathematical expression before passing to KaTeX.
 * Strips potentially unsafe commands (\href, \url, \htmlData, \htmlId, \htmlStyle, \htmlClass, \includegraphics)
 * and HTML script tags.
 *
 * FA-052: moved here from the retired LaTeXRenderer module — MathRenderer.tsx
 * is the single canonical maths module. Behaviour is unchanged.
 */
export function sanitizeMathExpression(expr: string): { sanitized: string; blocked: boolean } {
  const trimmed = expr.trim();
  const unsafePattern = /(\\href\s*\{|\\url\s*\{|\\html(?:Data|Id|Style|Class)\b|\\includegraphics\b|<script\b|javascript:|vbscript:|data:text\/html)/i;
  if (unsafePattern.test(trimmed)) {
    const cleaned = trimmed
      .replace(/\\href\s*\{[^}]*\}\s*\{([^}]*)\}/gi, '$1')
      .replace(/\\url\s*\{[^}]*\}/gi, '')
      .replace(/\\html(?:Data|Id|Style|Class)\s*\{[^}]*\}/gi, '')
      .replace(/\\includegraphics(?:\[[^\]]*\])?\s*\{[^}]*\}/gi, '')
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/javascript:/gi, '');
    return { sanitized: cleaned.trim(), blocked: true };
  }
  return { sanitized: trimmed, blocked: false };
}

/**
 * Renders a single LaTeX expression to HTML using KaTeX with restrictive trust settings (trust: false).
 * FA-052: moved here from the retired LaTeXRenderer module; behaviour unchanged.
 */
export function renderKaTeXExpression(expression: string, displayMode: boolean = false): {
  html: string;
  hasError: boolean;
  fallback: string;
} {
  const { sanitized: cleaned } = sanitizeMathExpression(expression);
  if (!cleaned || cleaned === '()' || cleaned === '[]' || cleaned === '{}') {
    return { html: '', hasError: true, fallback: '' };
  }

  try {
    const html = katex.renderToString(cleaned, {
      displayMode,
      throwOnError: false,
      errorColor: '#f59e0b',
      output: 'htmlAndMathml',
      trust: false,
      strict: false,
      maxSize: 20,
      maxExpand: 500,
      macros: { ...EE_LATEX_MACROS }
    });

    if (!html || html.trim() === '') {
      return {
        html: '',
        hasError: true,
        fallback: formatLatexToReadableMath(cleaned) || cleaned
      };
    }

    return { html, hasError: false, fallback: '' };
  } catch {
    return {
      html: '',
      hasError: true,
      fallback: formatLatexToReadableMath(cleaned) || cleaned
    };
  }
}

/**
 * Strip outer math delimiters if a caller passed "$$...$$" or "$...$" directly to MathRenderer
 */
function stripOuterMathDelimiters(input: string): { cleaned: string; detectedBlock: boolean } {
  const trimmed = input.trim();
  if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
    return { cleaned: trimmed.slice(2, -2).trim(), detectedBlock: true };
  }
  if (trimmed.startsWith('\\[') && trimmed.endsWith('\\]') && trimmed.length > 4) {
    return { cleaned: trimmed.slice(2, -2).trim(), detectedBlock: true };
  }
  if (trimmed.startsWith('\\(') && trimmed.endsWith('\\)') && trimmed.length > 4) {
    return { cleaned: trimmed.slice(2, -2).trim(), detectedBlock: false };
  }
  if (trimmed.startsWith('$') && trimmed.endsWith('$') && !trimmed.slice(1, -1).includes('$') && trimmed.length > 2) {
    return { cleaned: trimmed.slice(1, -1).trim(), detectedBlock: false };
  }
  return { cleaned: trimmed, detectedBlock: false };
}

export const MathRenderer: React.FC<MathRendererProps> = ({
  latex,
  equation,
  formula,
  math,
  children,
  block = false,
  inline = false,
  engine: propEngine,
  className = '',
  fallbackText,
  style
}) => {
  const [globalEngine, setGlobalEngine] = useState<MathEngineMode>(() => getPreferredMathEngine());

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<MathEngineMode>;
      if (custom.detail) {
        setGlobalEngine(custom.detail);
      } else {
        setGlobalEngine(getPreferredMathEngine());
      }
    };
    window.addEventListener(MATH_ENGINE_CHANGE_EVENT, handler);
    return () => window.removeEventListener(MATH_ENGINE_CHANGE_EVENT, handler);
  }, []);

  const activeEngine: MathEngineMode = propEngine || globalEngine;

  // Extract raw formula from all potential props
  const rawContent = useMemo(() => {
    if (typeof latex === 'string' && latex.trim()) return latex.trim();
    if (typeof equation === 'string' && equation.trim()) return equation.trim();
    if (typeof formula === 'string' && formula.trim()) return formula.trim();
    if (typeof math === 'string' && math.trim()) return math.trim();
    if (typeof children === 'string' && children.trim()) return children.trim();
    if (typeof fallbackText === 'string' && fallbackText.trim()) return fallbackText.trim();
    return '';
  }, [latex, equation, formula, math, children, fallbackText]);

  // Clean empty parentheses or bracket artifacts and strip outer delimiters
  const { sanitizedInput, isBlock } = useMemo(() => {
    if (!rawContent) return { sanitizedInput: '', isBlock: inline ? false : block };
    const trimmed = rawContent.trim();
    if (trimmed === '()' || trimmed === '[]' || trimmed === '{}' || trimmed === '( )') {
      const fb = (fallbackText && fallbackText.trim()) || '';
      return { sanitizedInput: fb, isBlock: inline ? false : block };
    }
    const { cleaned, detectedBlock } = stripOuterMathDelimiters(trimmed);
    const effectiveBlock = inline ? false : (block || detectedBlock);
    return { sanitizedInput: cleaned, isBlock: effectiveBlock };
  }, [rawContent, fallbackText, inline, block]);

  // Render via KaTeX synchronously — the single maths engine (FA-018).
  const { renderedHtml, isError, fallbackContent } = useMemo(() => {
    if (!sanitizedInput) {
      const fb = (fallbackText && fallbackText.trim()) || '—';
      return { renderedHtml: '', isError: true, fallbackContent: fb };
    }

    try {
      const html = katex.renderToString(sanitizedInput, {
        displayMode: isBlock,
        throwOnError: false,
        errorColor: '#f59e0b',
        output: 'htmlAndMathml',
        trust: false,
        strict: false,
        maxSize: 20,
        maxExpand: 500,
        macros: { ...EE_LATEX_MACROS }
      });

      if (!html || html.trim() === '') {
        const readable = formatLatexToReadableMath(sanitizedInput) || fallbackText || sanitizedInput;
        return { renderedHtml: '', isError: true, fallbackContent: readable };
      }

      return { renderedHtml: html, isError: false, fallbackContent: '' };
    } catch {
      const readable = formatLatexToReadableMath(sanitizedInput) || fallbackText || sanitizedInput;
      return { renderedHtml: '', isError: true, fallbackContent: readable };
    }
  }, [sanitizedInput, isBlock, fallbackText]);

  const containerClasses = useMemo(() => {
    if (isBlock) {
      return `math-renderer-block block w-full max-w-full overflow-x-auto overflow-y-hidden text-center py-2 px-3 my-2 select-text font-serif leading-relaxed text-slate-100 ${className}`;
    }
    return `math-renderer-inline inline-flex items-center max-w-full overflow-x-auto overflow-y-hidden align-baseline px-0.5 select-text font-serif ${className}`;
  }, [isBlock, className]);

  // Raw LaTeX source mode ('latex')
  if (activeEngine === 'latex') {
    return (
      <code
        data-math-engine="latex"
        className={`${
          isBlock
            ? 'block w-full overflow-x-auto text-center py-2 px-3 my-2 rounded-lg bg-slate-950/90 border border-amber-500/30'
            : 'inline-block px-1.5 py-0.5 rounded bg-slate-950/90 border border-amber-500/20'
        } font-mono text-xs sm:text-sm text-amber-300 select-all ${className}`}
        style={style}
        title="Raw LaTeX Source"
      >
        {isBlock ? `$$ ${sanitizedInput} $$` : `$${sanitizedInput}$`}
      </code>
    );
  }

  // KaTeX output
  if (!isError && renderedHtml) {
    return (
      <span
        data-math-engine="katex"
        className={containerClasses}
        style={style}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
    );
  }

  // Graceful, formatted fallback display
  return (
    <span
      data-math-engine="fallback"
      className={`${containerClasses} font-mono text-amber-300/90 font-medium`}
      style={style}
    >
      {fallbackContent || sanitizedInput || '—'}
    </span>
  );
};

export interface MathTextRendererProps {
  /** Text that may contain embedded LaTeX ($...$, $$...$$, \(...\), \[...\], \begin{...}...\end{...}, or inline LaTeX tokens) */
  text: string | undefined | null;
  /** Optional className for wrapper */
  className?: string;
  /** Override rendering engine */
  engine?: MathEngineMode;
}

interface TextSegment {
  type: 'text' | 'math-inline' | 'math-block';
  content: string;
}

/**
 * Tokenizes mixed prose and LaTeX math delimiters:
 * - $$ ... $$ (block)
 * - \[ ... \] (block)
 * - \begin{equation|align|aligned|matrix|cases} ... \end{...} (block)
 * - \( ... \) (inline)
 * - $ ... $ (inline)
 * Also detects unwrapped standalone or inline LaTeX commands like \frac{a}{b}, \sqrt{x}, etc.
 */
function tokenizeMathText(raw: string): TextSegment[] {
  if (!raw) return [];

  // Pattern matching explicit LaTeX delimiters in priority order
  const delimiterRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\begin\{(?:equation\*?|align\*?|aligned|gather\*?|cases|pmatrix|bmatrix)\}[\s\S]+?\\end\{(?:equation\*?|align\*?|aligned|gather\*?|cases|pmatrix|bmatrix)\}|\\\([\s\S]+?\\\)|\$(?!\s)[^$\n]+?(?<!\s)\$)/g;

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = delimiterRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: raw.slice(lastIndex, match.index)
      });
    }

    const token = match[0];
    if (
      (token.startsWith('$$') && token.endsWith('$$')) ||
      (token.startsWith('\\[') && token.endsWith('\\]'))
    ) {
      segments.push({
        type: 'math-block',
        content: token.slice(2, -2).trim()
      });
    } else if (token.startsWith('\\begin{')) {
      segments.push({
        type: 'math-block',
        content: token.trim()
      });
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      segments.push({
        type: 'math-inline',
        content: token.slice(2, -2).trim()
      });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({
        type: 'math-inline',
        content: token.slice(1, -1).trim()
      });
    }

    lastIndex = delimiterRegex.lastIndex;
  }

  if (lastIndex < raw.length) {
    segments.push({
      type: 'text',
      content: raw.slice(lastIndex)
    });
  }

  // Second pass: inside plain 'text' segments, detect unwrapped LaTeX commands (e.g. \frac{...}{...}, \sqrt{...}, \tau, \Omega, V_{out}, etc.)
  // FA-052: the token pattern is the union of this renderer's original
  // pattern and the retired LaTeXRenderer's mixed-content pattern (EE macro
  // names, subscript+superscript and bare-superscript tokens), so prose
  // migrated from LaTeXRenderer keeps rendering the same tokens as maths.
  const finalSegments: TextSegment[] = [];
  const unwrappedLatexRegex = /(\\(?:frac\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|sqrt\{[^{}]+\}|(?:Omega|omega|Delta|delta|mu|pi|theta|alpha|beta|gamma|sigma|tau|phi|varphi|lambda|rho|epsilon|varepsilon|eta|infty|approx|neq|leq|geq|times|cdot|pm|parallel|angle|int|sum|partial|nabla|ohm|kohm|mohm|uF|nF|pF|Vrms|Irms|Vth|Rth)\b)|[A-Za-z0-9]+_\{[^}]+\}(?:\^\{[^}]+\})?|[A-Za-z0-9]+\^\{[^}]+\}|\b[V|I|R|C|L|Z|X|P|f|G|H|A]_[A-Za-z0-9]{1,4}\b(?:\s*=\s*[^\s,.;]+)?)/g;

  for (const seg of segments) {
    if (seg.type !== 'text') {
      finalSegments.push(seg);
      continue;
    }

    // Check if the entire string is a pure formula without prose words
    const trimmed = seg.content.trim();
    if (
      segments.length === 1 &&
      trimmed.length > 0 &&
      trimmed.length < 180 &&
      (/\\(?:frac|sqrt|times|cdot|Omega|omega|pi|tau|theta|alpha|beta|Delta|int|sum)/.test(trimmed) ||
        /^[A-Za-z0-9_^{}\\]+\s*=\s*[^a-z]{3,}$/i.test(trimmed)) &&
      !/\b(?:the|and|for|with|that|this|from|when|where|because|which|into|across)\b/i.test(trimmed)
    ) {
      finalSegments.push({
        type: 'math-inline',
        content: trimmed
      });
      continue;
    }

    let subLast = 0;
    let subMatch: RegExpExecArray | null;
    unwrappedLatexRegex.lastIndex = 0;

    while ((subMatch = unwrappedLatexRegex.exec(seg.content)) !== null) {
      if (subMatch.index > subLast) {
        finalSegments.push({
          type: 'text',
          content: seg.content.slice(subLast, subMatch.index)
        });
      }
      finalSegments.push({
        type: 'math-inline',
        content: subMatch[0]
      });
      subLast = unwrappedLatexRegex.lastIndex;
    }

    if (subLast < seg.content.length) {
      finalSegments.push({
        type: 'text',
        content: seg.content.slice(subLast)
      });
    }
  }

  return finalSegments;
}

/**
 * Renders inline markdown bold (**bold**) cleanly within plain text segments
 */
function renderFormattedPlainText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MathTextRenderer: React.FC<MathTextRendererProps> = ({
  text,
  className = '',
  engine
}) => {
  const segments = useMemo(() => tokenizeMathText(text || ''), [text]);

  if (!text) return null;

  return (
    <span className={`math-text-renderer ${className}`}>
      {segments.map((seg, idx) => {
        if (seg.type === 'math-block') {
          return (
            <MathRenderer
              key={idx}
              latex={seg.content}
              block={true}
              engine={engine}
              className="my-2 bg-slate-950/60 rounded-xl border border-slate-800/80 py-2.5 px-3"
            />
          );
        }
        if (seg.type === 'math-inline') {
          return (
            <MathRenderer
              key={idx}
              latex={seg.content}
              inline={true}
              engine={engine}
              className="text-amber-200"
            />
          );
        }
        return <React.Fragment key={idx}>{renderFormattedPlainText(seg.content)}</React.Fragment>;
      })}
    </span>
  );
};

export default MathRenderer;

