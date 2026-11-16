import React, { useMemo } from 'react';
import katex from 'katex';
import { EE_LATEX_MACROS, formatLatexToReadableMath } from './MathRenderer';

export interface LaTeXRendererProps {
  /** Primary content string (can be pure LaTeX or prose containing LaTeX expressions) */
  content?: string | null;
  /** Explicit LaTeX expression string */
  latex?: string | null;
  /** Alternative prop alias for mathematical expression */
  expression?: string | null;
  /** Alternative prop alias for formula */
  formula?: string | null;
  /** Alternative prop alias for equation */
  equation?: string | null;
  /** Alternative prop alias for math */
  math?: string | null;
  /** Alternative prop alias for mixed text + LaTeX */
  text?: string | null;
  /** Optional React children (if string, rendered via KaTeX) */
  children?: React.ReactNode;
  /** Render in display/block mode (centered equation block) */
  block?: boolean;
  /** Alias for block mode matching KaTeX's displayMode option */
  displayMode?: boolean;
  /** Render explicitly inline */
  inline?: boolean;
  /** Optional CSS class names */
  className?: string;
  /** Fallback plain text if expression is empty or unparseable */
  fallbackText?: string;
  /** Optional inline styles */
  style?: React.CSSProperties;
}

interface ParsedSegment {
  type: 'text' | 'math-inline' | 'math-block';
  value: string;
}

/**
 * Strips outer math delimiters ($$...$$, \[...\], \(...\), $...$) if present
 */
function unwrapOuterDelimiters(raw: string): { expr: string; isDisplay: boolean; hadDelimiters: boolean } {
  const trimmed = raw.trim();
  if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
    return { expr: trimmed.slice(2, -2).trim(), isDisplay: true, hadDelimiters: true };
  }
  if (trimmed.startsWith('\\[') && trimmed.endsWith('\\]') && trimmed.length > 4) {
    return { expr: trimmed.slice(2, -2).trim(), isDisplay: true, hadDelimiters: true };
  }
  if (trimmed.startsWith('\\(') && trimmed.endsWith('\\)') && trimmed.length > 4) {
    return { expr: trimmed.slice(2, -2).trim(), isDisplay: false, hadDelimiters: true };
  }
  if (
    trimmed.startsWith('$') &&
    trimmed.endsWith('$') &&
    trimmed.length > 2 &&
    !trimmed.slice(1, -1).includes('$')
  ) {
    return { expr: trimmed.slice(1, -1).trim(), isDisplay: false, hadDelimiters: true };
  }
  return { expr: trimmed, isDisplay: false, hadDelimiters: false };
}

/**
 * Validates and sanitizes a mathematical expression before passing to KaTeX.
 * Strips potentially unsafe commands (\href, \url, \htmlData, \htmlId, \htmlStyle, \htmlClass, \includegraphics)
 * and HTML script tags.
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
 * Renders a single LaTeX expression to HTML using KaTeX with restrictive trust settings (trust: false)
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
 * Tokenizes mixed prose and mathematical expressions into segments:
 * 1. Explicit delimiters: $$...$$, \[...\], \begin{...}...\end{...}, \(...\), $...$
 * 2. Unwrapped inline LaTeX commands: \frac{...}{...}, \sqrt{...}, Greek symbols, subscripts/superscripts
 */
function parseMixedLaTeXContent(input: string): ParsedSegment[] {
  if (!input) return [];

  const delimiterPattern =
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\begin\{(?:equation\*?|align\*?|aligned|gather\*?|cases|pmatrix|bmatrix)\}[\s\S]+?\\end\{(?:equation\*?|align\*?|aligned|gather\*?|cases|pmatrix|bmatrix)\}|\\\([\s\S]+?\\\)|\$(?!\s)[^$\n]+?(?<!\s)\$)/g;

  const primarySegments: ParsedSegment[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = delimiterPattern.exec(input)) !== null) {
    if (match.index > lastIdx) {
      primarySegments.push({
        type: 'text',
        value: input.slice(lastIdx, match.index)
      });
    }

    const token = match[0];
    if (
      (token.startsWith('$$') && token.endsWith('$$')) ||
      (token.startsWith('\\[') && token.endsWith('\\]'))
    ) {
      primarySegments.push({
        type: 'math-block',
        value: token.slice(2, -2).trim()
      });
    } else if (token.startsWith('\\begin{')) {
      primarySegments.push({
        type: 'math-block',
        value: token.trim()
      });
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      primarySegments.push({
        type: 'math-inline',
        value: token.slice(2, -2).trim()
      });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      primarySegments.push({
        type: 'math-inline',
        value: token.slice(1, -1).trim()
      });
    }

    lastIdx = delimiterPattern.lastIndex;
  }

  if (lastIdx < input.length) {
    primarySegments.push({
      type: 'text',
      value: input.slice(lastIdx)
    });
  }

  const finalSegments: ParsedSegment[] = [];
  const inlineLaTeXPattern =
    /(\\(?:frac\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|sqrt\{[^{}]+\}|(?:Omega|omega|Delta|delta|mu|pi|theta|alpha|beta|gamma|sigma|tau|phi|varphi|lambda|rho|epsilon|varepsilon|eta|infty|approx|neq|leq|geq|times|cdot|pm|parallel|angle|int|sum|partial|nabla|ohm|kohm|mohm|uF|nF|pF|Vrms|Irms|Vth|Rth)\b)|[A-Za-z0-9]+_\{[^}]+\}(?:\^\{[^}]+\})?|[A-Za-z0-9]+\^\{[^}]+\})/g;

  for (const seg of primarySegments) {
    if (seg.type !== 'text') {
      finalSegments.push(seg);
      continue;
    }

    let subLast = 0;
    let subMatch: RegExpExecArray | null;
    inlineLaTeXPattern.lastIndex = 0;

    while ((subMatch = inlineLaTeXPattern.exec(seg.value)) !== null) {
      if (subMatch.index > subLast) {
        finalSegments.push({
          type: 'text',
          value: seg.value.slice(subLast, subMatch.index)
        });
      }
      finalSegments.push({
        type: 'math-inline',
        value: subMatch[0]
      });
      subLast = inlineLaTeXPattern.lastIndex;
    }

    if (subLast < seg.value.length) {
      finalSegments.push({
        type: 'text',
        value: seg.value.slice(subLast)
      });
    }
  }

  return finalSegments;
}

/**
 * Formats markdown bold (**...**) inside plain text segments
 */
function renderPlainTextWithBold(text: string): React.ReactNode {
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

/**
 * Reusable KaTeX-powered LaTeXRenderer component for rendering mathematical expressions
 * and technical prose containing LaTeX throughout lessons and research outputs.
 */
export const LaTeXRenderer: React.FC<LaTeXRendererProps> = ({
  content,
  latex,
  expression,
  formula,
  equation,
  math,
  text,
  children,
  block = false,
  displayMode = false,
  inline = false,
  className = '',
  fallbackText,
  style
}) => {
  // Determine raw string input from flexible prop aliases
  const rawInput = useMemo(() => {
    if (typeof latex === 'string' && latex.trim()) return latex;
    if (typeof expression === 'string' && expression.trim()) return expression;
    if (typeof formula === 'string' && formula.trim()) return formula;
    if (typeof equation === 'string' && equation.trim()) return equation;
    if (typeof math === 'string' && math.trim()) return math;
    if (typeof content === 'string' && content.trim()) return content;
    if (typeof text === 'string' && text.trim()) return text;
    if (typeof children === 'string' && children.trim()) return children;
    if (typeof fallbackText === 'string' && fallbackText.trim()) return fallbackText;
    return '';
  }, [latex, expression, formula, equation, math, content, text, children, fallbackText]);

  // Determine whether caller passed a pure formula vs mixed prose + math
  const isPureFormulaProp = Boolean(
    (typeof latex === 'string' && latex.trim()) ||
      (typeof expression === 'string' && expression.trim()) ||
      (typeof formula === 'string' && formula.trim()) ||
      (typeof equation === 'string' && equation.trim()) ||
      (typeof math === 'string' && math.trim()) ||
      block ||
      displayMode
  );

  const renderedOutput = useMemo(() => {
    if (!rawInput) {
      return { mode: 'empty' as const, html: '', segments: [] as ParsedSegment[], isBlock: false };
    }

    const { expr, isDisplay, hadDelimiters } = unwrapOuterDelimiters(rawInput);
    const effectiveBlock = inline ? false : Boolean(block || displayMode || isDisplay);

    // Check if the input is a single standalone mathematical expression
    const looksLikeStandaloneFormula =
      isPureFormulaProp ||
      hadDelimiters ||
      (rawInput.trim().length < 160 &&
        (/^[A-Za-z0-9_^{}\\]+\s*=\s*[^a-z]{2,}$/i.test(rawInput.trim()) ||
          /^\\(?:frac|sqrt|sum|int|Delta|Omega|omega|pi|tau|theta|alpha|beta)\b/.test(rawInput.trim())) &&
        !/\b(?:the|and|for|with|that|this|from|when|where|because|which|into|across|circuit|current|voltage|resistor)\b/i.test(
          rawInput.trim()
        ));

    if (looksLikeStandaloneFormula && !rawInput.slice(1, -1).includes('$$')) {
      const result = renderKaTeXExpression(expr, effectiveBlock);
      return {
        mode: 'formula' as const,
        html: result.html,
        hasError: result.hasError,
        fallback: result.fallback || fallbackText || expr,
        segments: [] as ParsedSegment[],
        isBlock: effectiveBlock
      };
    }

    // Otherwise parse as mixed text + LaTeX expressions
    const segments = parseMixedLaTeXContent(rawInput);
    return {
      mode: 'mixed' as const,
      html: '',
      hasError: false,
      fallback: '',
      segments,
      isBlock: effectiveBlock
    };
  }, [rawInput, isPureFormulaProp, inline, block, displayMode, fallbackText]);

  if (renderedOutput.mode === 'empty') {
    if (fallbackText) {
      return (
        <span className={`latex-renderer-fallback font-mono text-amber-300/90 ${className}`} style={style}>
          {fallbackText}
        </span>
      );
    }
    return null;
  }

  if (renderedOutput.mode === 'formula') {
    const wrapperClass = renderedOutput.isBlock
      ? `latex-renderer latex-renderer-block block w-full max-w-full overflow-x-auto overflow-y-hidden text-center py-2 px-3 my-2 select-text font-serif leading-relaxed text-slate-100 ${className}`
      : `latex-renderer latex-renderer-inline inline-flex items-center max-w-full overflow-x-auto overflow-y-hidden align-baseline px-0.5 select-text font-serif ${className}`;

    if (!renderedOutput.hasError && renderedOutput.html) {
      return (
        <span
          data-latex-renderer="katex"
          className={wrapperClass}
          style={style}
          dangerouslySetInnerHTML={{ __html: renderedOutput.html }}
        />
      );
    }

    return (
      <span
        data-latex-renderer="fallback"
        className={`${wrapperClass} font-mono text-amber-300/90 font-medium`}
        style={style}
      >
        {renderedOutput.fallback}
      </span>
    );
  }

  // Mixed prose + embedded LaTeX segments
  return (
    <span data-latex-renderer="mixed" className={`latex-renderer latex-renderer-mixed ${className}`} style={style}>
      {renderedOutput.segments.map((seg, idx) => {
        if (seg.type === 'math-block') {
          const res = renderKaTeXExpression(seg.value, true);
          if (!res.hasError && res.html) {
            return (
              <span
                key={idx}
                data-latex-segment="block"
                className="latex-renderer-block block w-full max-w-full overflow-x-auto overflow-y-hidden text-center py-2.5 px-3 my-2 bg-slate-950/60 rounded-xl border border-slate-800/80 select-text font-serif text-slate-100"
                dangerouslySetInnerHTML={{ __html: res.html }}
              />
            );
          }
          return (
            <span
              key={idx}
              className="block w-full text-center py-2 px-3 my-2 bg-slate-950/60 rounded-xl border border-slate-800/80 font-mono text-amber-300"
            >
              {res.fallback}
            </span>
          );
        }

        if (seg.type === 'math-inline') {
          const res = renderKaTeXExpression(seg.value, false);
          if (!res.hasError && res.html) {
            return (
              <span
                key={idx}
                data-latex-segment="inline"
                className="latex-renderer-inline inline-flex items-center align-baseline px-0.5 text-amber-200 font-serif"
                dangerouslySetInnerHTML={{ __html: res.html }}
              />
            );
          }
          return (
            <span key={idx} className="font-mono text-amber-300 px-0.5">
              {res.fallback}
            </span>
          );
        }

        return <React.Fragment key={idx}>{renderPlainTextWithBold(seg.value)}</React.Fragment>;
      })}
    </span>
  );
};

export default LaTeXRenderer;
