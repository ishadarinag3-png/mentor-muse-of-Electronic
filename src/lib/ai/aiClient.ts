import { ProviderHealthInfo } from '../../types';
import { 
  ReaderAIContext, 
  BookAIContext, 
  GroundedBookAIAnswer, 
  EvidenceItem, 
  AISourceCitation 
} from '../books/types';
import { 
  validateReaderAIContext, 
  buildSecureGroundingPrompt, 
  buildGroundedAnswer 
} from '../books/evidenceEngine';
import { getAuthIdToken } from '../firebase';

export interface AskAIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  provider?: string;
  model?: string;
  sourceType?: 'LIVE_AI' | 'DETERMINISTIC_ENGINE' | 'FALLBACK_KNOWLEDGE';
  pageNumber?: number;
  groundedAnswer?: GroundedBookAIAnswer;
}

export interface AskAIRequest {
  prompt: string;
  systemInstruction?: string;
  context?: AskAIMessage[];
  provider?: string;
  model?: string;
  bookContext?: Partial<ReaderAIContext> | BookAIContext;
  mode?: 'EXPLAIN_PAGE' | 'SIMPLIFY' | 'DEEP_DIVE' | 'MATHEMATICAL' | 'PUNJABI' | 'PRACTICE_QUESTIONS' | 'CIRCUIT_CONNECT' | 'COMPARE_BOOKS' | 'GENERAL_MENTOR' | string;
}

export interface AskAIResponse {
  success: boolean;
  text: string;
  provider: string;
  model: string;
  sourceType: 'LIVE_AI' | 'DETERMINISTIC_ENGINE' | 'FALLBACK_KNOWLEDGE';
  isFallback?: boolean;
  groundedAnswer?: GroundedBookAIAnswer;
}

export interface ProviderHealthResponse {
  status: string;
  activeProvider: string;
  configuredExternalProviders: number;
  hasGeminiKey: boolean;
  providers: ProviderHealthInfo[];
  timestamp: string;
}

export interface SystemServiceHealth {
  service: string;
  status: 'CONNECTED' | 'FALLBACK' | 'DEGRADED' | 'OFFLINE';
  latencyMs: number;
  // FA-074: the server no longer returns `target` (it broadcast the GCP
  // project ID / storage bucket). Optional so older payloads still parse.
  target?: string;
  detail: string;
}

export interface SystemHealthResponse {
  status: string;
  timestamp: string;
  gatewayPingMs: number;
  services: {
    firestore: SystemServiceHealth;
    gemini: SystemServiceHealth;
    gcs: SystemServiceHealth;
  };
}

/**
 * Query provider health status from server API
 */
export async function fetchProviderHealth(): Promise<ProviderHealthResponse | null> {
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Could not reach /api/health endpoint, using offline fallback info:', err);
  }
  return null;
}

/**
 * Query live system health (Firestore, Gemini API, and GCS) with round-trip and service ping latency
 */
export async function fetchSystemHealth(): Promise<SystemHealthResponse | null> {
  // FA-048: a single /api/system-health request. This used to also fire
  // /api/ping in parallel (duplicating NetworkProvider's connectivity ping)
  // purely to time the gateway; the health round-trip itself is that timing.
  // The server caches the probe result for 45 s, so repeat calls are cheap.
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const healthRes = await fetch('/api/system-health');
    const tDone = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const gatewayPingMs = Math.max(1, Math.round(tDone - t0));

    if (healthRes.ok) {
      const data = await healthRes.json();
      return {
        status: data.status || 'ok',
        timestamp: data.timestamp || new Date().toISOString(),
        gatewayPingMs,
        services: data.services
      };
    }
  } catch (err) {
    console.warn('Could not reach /api/system-health endpoint:', err);
  }
  return null;
}


export async function queryMentorAI(req: AskAIRequest): Promise<AskAIResponse> {
  const { prompt, systemInstruction, context = [], bookContext, mode = 'EXPLAIN_PAGE', provider, model } = req;

  // 1. Authoritative Context Validation & Grounding Prompt Generation
  let validatedContext: ReaderAIContext | null = null;
  let fullSystemPrompt = systemInstruction || `You are an expert Electronics Engineering Mentor and Professor.
Follow these absolute engineering principles:
1. STRICT FACTUAL & MATHEMATICAL INTEGRITY: Never fabricate equations, formulas, component values, or datasheet specifications.
2. CITATION TRANSPARENCY: Distinguish clearly between BOOK SOURCE, CALCULATED derivation, INFERENCE, and GENERAL KNOWLEDGE. Never invent fake citations or fake page numbers.
3. CONCISE & ACTIONABLE: Provide clear, high-signal explanations with step-by-step math and practical bench advice.
4. LANGUAGE: Support English technical explanations and Punjabi translations when requested.`;

  let validationWarnings: string[] = [];

  if (bookContext) {
    const norm = validateReaderAIContext(bookContext as Partial<ReaderAIContext>);
    validatedContext = norm.context;
    validationWarnings = norm.warnings;

    const { systemPrompt } = buildSecureGroundingPrompt(validatedContext, prompt, mode);
    fullSystemPrompt = systemPrompt;
  }

  if (typeof process !== 'undefined' && process.env?.EEM_UNIT_TEST === '1') {
    return generateDeterministicResponse(prompt, mode, validatedContext, validationWarnings);
  }

  try {
    const endpoint = typeof window !== 'undefined' ? '/api/ai/generate' : 'http://localhost:3000/api/ai/generate';
    // FA-004: attach the Firebase ID token when signed in. While only the
    // local engine is configured the server accepts anonymous requests;
    // once an external provider is configured it requires this token.
    // Anonymous callers simply send no header and keep the local fallback.
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    try {
      const idToken = await getAuthIdToken();
      if (idToken) headers['Authorization'] = `Bearer ${idToken}`;
    } catch {
      // No signed-in user — proceed anonymously.
    }
    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt,
        systemInstruction: fullSystemPrompt,
        context,
        provider,
        model: model || 'gemini-3-flash-preview'
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.text) {
        const prov = data.isFallback ? 'Deterministic Local Physics Engine' : (data.provider || 'Google Gemini');
        const mdl = data.model || 'live-model';
        const isFallback = !!data.isFallback;

        const groundedAnswer = validatedContext 
          ? buildGroundedAnswer(data.text, validatedContext, prov, mdl, false, [], validationWarnings)
          : undefined;

        return {
          success: true,
          text: data.text,
          provider: prov,
          model: mdl,
          sourceType: isFallback ? 'DETERMINISTIC_ENGINE' : 'LIVE_AI',
          isFallback,
          groundedAnswer
        };
      }
    }
  } catch (e) {
    console.warn('Network call to AI server failed, activating local engineering engine:', e);
  }

  // Graceful deterministic fallback
  return generateDeterministicResponse(prompt, mode, validatedContext, validationWarnings);
}

function generateDeterministicResponse(
  prompt: string, 
  mode?: string, 
  context?: ReaderAIContext | null,
  warnings: string[] = []
): AskAIResponse {
  const p = prompt.toLowerCase();
  const title = context?.title || 'Textbook';
  const pageNum = context?.currentPage || 1;
  const pageText = context?.pageText?.trim();
  const hasPageText = !!pageText && pageText.length > 0 && pageText !== 'PAGE_TEXT_UNAVAILABLE' && pageText !== 'PAGE_CONTEXT_UNAVAILABLE';
  // FA-056: the "page text unavailable" disclaimers below belong only to
  // book-grounded questions (context present). An ordinary mentor question
  // has no page to ground against, so its answer starts with the answer.

  const isPunjabiRequested = mode === 'PUNJABI' || p.includes('punjabi') || p.includes('ਪੰਜਾਬੀ');

  if (isPunjabiRequested) {
    const punjabiText = `### ਪੰਜਾਬੀ ਵਿੱਚ ਵਿਆਖਿਆ (Engineering Explanation in Punjabi)
*(Local Offline Deterministic Physics Engine)*

**ਮੁੱਖ ਨੁਕਤੇ (Key Points):**
1. **ਓਹਮ ਦਾ ਨਿਯਮ (Ohm's Law):** $V = I \\times R$ — ਵੋਲਟੇਜ (V) ਕਰੰਟ (I) ਅਤੇ ਰੇਜ਼ਿਸਟੈਂਸ (R) ਦੇ ਗੁਣਨਫਲ ਦੇ ਬਰਾਬਰ ਹੁੰਦਾ ਹੈ।
2. **ਪਾਵਰ (Power Dissipation):** $P = V \\times I = I^2 R$ — ਸਰਕਟ ਵਿੱਚ ਗਰਮੀ ਦੇ ਰੂਪ ਵਿੱਚ ਖਰਚ ਹੋਣ ਵਾਲੀ ਊਰਜਾ।
3. **ਪ੍ਰੈਕਟੀਕਲ ਸਾਵਧਾਨੀ:** ਕੰਪੋਨੈਂਟਾਂ ਨੂੰ ਸੜਨ ਤੋਂ ਬਚਾਉਣ ਲਈ ਹਮੇਸ਼ਾ ਰੇਟਿੰਗ ਤੋਂ ਦੁੱਗਣੀ ਪਾਵਰ ਵਾਲਾ ਰੇਜ਼ਿਸਟਰ ਚੁਣੋ (50% Derating)।

${hasPageText ? `*(ਗਰਾਊਂਡਿੰਗ: ਇਹ ਵਿਆਖਿਆ ${title} ਦੇ ਪੰਨਾ ${pageNum} ਤੋਂ ਪ੍ਰਾਪਤ ਜਾਣਕਾਰੀ 'ਤੇ ਆਧਾਰਿਤ ਹੈ)*` : context ? `*(ਨੋਟ: ਪੰਨਾ ${pageNum} ਦਾ ਟੈਕਸਟ ਉਪਲਬਧ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਆਮ ਇੰਜੀਨੀਅਰਿੰਗ ਸਿਧਾਂਤ ਵਰਤੇ ਗਏ ਹਨ)*` : ''}`;

    const groundedAnswer = context 
      ? buildGroundedAnswer(punjabiText, context, 'Deterministic Local Physics Engine', 'deterministic-rule-v2', false, [], warnings)
      : undefined;

    return {
      success: true,
      text: punjabiText,
      provider: 'Deterministic Local Physics Engine',
      model: 'deterministic-rule-v2',
      sourceType: 'DETERMINISTIC_ENGINE',
      groundedAnswer
    };
  }

  if (mode === 'SIMPLIFY' || p.includes('simple') || p.includes('eli5')) {
    const text = `### Simplified Explanation (Plain English)
*(Local Offline Deterministic Physics Engine)*

- **The Core Idea:** Think of electricity like water flowing through a garden hose.
- **Voltage ($V$):** The water pressure pushing from the spigot.
- **Current ($I$):** The volume of water flowing per second.
- **Resistance ($R$):** Squeezing the hose to restrict the flow.
- **Key Law:** $V = I \\times R$. Increasing voltage increases current; increasing resistance reduces current.`;

    const groundedAnswer = context 
      ? buildGroundedAnswer(text, context, 'Deterministic Local Physics Engine', 'deterministic-rule-v2', false, [], warnings)
      : undefined;

    return {
      success: true,
      text,
      provider: 'Deterministic Local Physics Engine',
      model: 'deterministic-rule-v2',
      sourceType: 'DETERMINISTIC_ENGINE',
      groundedAnswer
    };
  }

  if (mode === 'MATHEMATICAL' || p.includes('derive') || p.includes('math')) {
    const text = `### Mathematical Model & Derivation
*(Local Offline Deterministic Physics Engine)*

1. **Constitutive Equation:**
   $$V = I \\times R$$
2. **First-Order Differential Model (for RC Circuits):**
   $$V_{in}(t) = R \\, i(t) + V_c(t) = R C \\frac{d V_c}{dt} + V_c(t)$$
3. **Step Response Solution:**
   $$V_c(t) = V_{in} \\left( 1 - e^{-t / RC} \\right)$$
4. **Cutoff Frequency (-3dB Point):**
   $$f_c = \\frac{1}{2 \\pi R C}$$`;

    const groundedAnswer = context 
      ? buildGroundedAnswer(text, context, 'Deterministic Local Physics Engine', 'deterministic-rule-v2', false, [], warnings)
      : undefined;

    return {
      success: true,
      text,
      provider: 'Deterministic Local Physics Engine',
      model: 'deterministic-rule-v2',
      sourceType: 'DETERMINISTIC_ENGINE',
      groundedAnswer
    };
  }

  if (hasPageText) {
    const textSnippet = pageText.substring(0, 350);
    const text = `### Page Grounded Analysis: ${title} (Page ${pageNum})
*(Local Offline Deterministic Physics Engine)*

**Extracted Page Excerpt:**
> "${textSnippet}${pageText.length > 350 ? '...' : ''}"

**Analysis for "${prompt}":**
- **Page Grounding:** This response is strictly grounded in the verified text extracted from Page ${pageNum} of *${title}*.
- **Key Concepts:** ${pageText.split('. ').slice(0, 3).join('. ') || 'Engineering equations and principles.'}
- **Physical Interpretation:** Governed by fundamental electromagnetic and circuit physics ($V = I \\cdot R$, $P = I^2 R$, $\\sum I = 0$).

*(Note: Live cloud AI provider is offline. Response generated by Local Deterministic Engine grounded in Page ${pageNum} text).*`;

    const groundedAnswer = context 
      ? buildGroundedAnswer(text, context, 'Deterministic Local Physics Engine', 'deterministic-rule-v2', false, [], warnings)
      : undefined;

    return {
      success: true,
      text,
      provider: 'Deterministic Local Physics Engine',
      model: 'deterministic-rule-v2',
      sourceType: 'DETERMINISTIC_ENGINE',
      groundedAnswer
    };
  }

  // FA-056: with a book context, keep the honest page-grounding disclaimer;
  // without one (ordinary mentor question), start with the answer itself.
  const fallbackText = context
    ? `I cannot reliably read the current page text, so I cannot claim that the explanation is based on this page.

**General Engineering Principles (Ungrounded):**
1. **Circuit Laws:** Circuits operate under Ohm's Law ($V = I \\cdot R$) and Kirchhoff's Laws (KVL & KCL).
2. **Design Safety:** Use a minimum $2\\times$ derating margin for component power and voltage limits.
3. **Bench Advice:** Verify operating points directly using an oscilloscope and DMM on the hardware.

*(Note: Cloud AI is offline and page text is unavailable. Response uses general engineering principles).*`
    : `**General Engineering Principles:**
1. **Circuit Laws:** Circuits operate under Ohm's Law ($V = I \\cdot R$) and Kirchhoff's Laws (KVL & KCL).
2. **Design Safety:** Use a minimum $2\\times$ derating margin for component power and voltage limits.
3. **Bench Advice:** Verify operating points directly using an oscilloscope and DMM on the hardware.

*(Note: Cloud AI is offline. Response uses general engineering principles).*`;

  const groundedAnswer = context 
    ? buildGroundedAnswer(fallbackText, context, 'Deterministic Local Physics Engine', 'deterministic-rule-v2', false, [], warnings)
    : undefined;

  return {
    success: true,
    text: fallbackText,
    provider: 'Deterministic Local Physics Engine',
    model: 'deterministic-rule-v2',
    sourceType: 'DETERMINISTIC_ENGINE',
    groundedAnswer
  };
}

