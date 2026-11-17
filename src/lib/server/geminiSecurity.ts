import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

/**
 * Allowed Gemini models on the server to prevent unauthorized paid/deprecated model abuse.
 */
export const ALLOWED_GEMINI_MODELS = new Set<string>([
  'gemini-3.8-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite'
]);

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';
export const DEFAULT_MAX_OUTPUT_TOKENS = 2048;
export const MAX_PROMPT_LENGTH = 12000;
export const MAX_SYSTEM_INSTRUCTION_LENGTH = 16000;
export const MAX_CONTEXT_MESSAGES = 20;
export const MAX_CONTEXT_ITEM_LENGTH = 4000;
export const MAX_RESEARCH_QUERY_LENGTH = 500;

/**
 * Safely retrieves the server-side Gemini API key from:
 * 1. Server environment variable (process.env.GEMINI_API_KEY)
 * 2. Optional Cloud Run Secret Manager volume mount (/secrets/GEMINI_API_KEY)
 * Never exposes or logs the key value.
 */
export function getServerGeminiApiKey(): string | null {
  const envKey = process.env.GEMINI_API_KEY?.trim();
  if (envKey && envKey.length > 10 && !envKey.includes('YOUR_') && !envKey.includes('PLACEHOLDER')) {
    return envKey;
  }

  const secretMountPath = process.env.GEMINI_SECRET_PATH || '/secrets/GEMINI_API_KEY';
  try {
    if (fs.existsSync(secretMountPath)) {
      const mountedKey = fs.readFileSync(secretMountPath, 'utf-8').trim();
      if (mountedKey && mountedKey.length > 10) {
        return mountedKey;
      }
    }
  } catch {
    // Ignore file read errors when volume mount is not used
  }

  return null;
}

/**
 * Returns a boolean indicating whether a valid Gemini API key is configured on the server.
 */
export function isGeminiConfiguredOnServer(): boolean {
  return getServerGeminiApiKey() !== null;
}

/**
 * Creates a server-side GoogleGenAI client instance.
 * Must only be called in server-side modules.
 */
export function getSecureGeminiClient(): GoogleGenAI | null {
  const apiKey = getServerGeminiApiKey();
  if (!apiKey) return null;

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

/**
 * Normalizes and validates a requested model name against the server allowlist.
 */
export function resolveSafeGeminiModel(requestedModel?: string): string {
  if (!requestedModel || typeof requestedModel !== 'string') {
    return DEFAULT_GEMINI_MODEL;
  }
  const trimmed = requestedModel.trim();
  if (ALLOWED_GEMINI_MODELS.has(trimmed)) {
    return trimmed;
  }
  return DEFAULT_GEMINI_MODEL;
}

/**
 * Redacts any potential API keys, bearer tokens, or filesystem paths from strings.
 */
export function redactSensitiveInfo(input: string): string {
  if (!input) return '';
  let sanitized = input
    // Redact Google API keys (AIza...)
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_GOOGLE_API_KEY]')
    // Redact OpenAI / Anthropic / DeepSeek / HF style keys (sk-..., hf_...)
    .replace(/\b(sk-[0-9A-Za-z_-]{16,}|hf_[0-9A-Za-z]{16,})\b/g, '[REDACTED_API_KEY]')
    // Redact Bearer tokens
    .replace(/Bearer\s+[0-9A-Za-z._-]+/gi, 'Bearer [REDACTED_TOKEN]')
    // Redact key=... query parameters
    .replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED_KEY]')
    // Redact internal server paths
    .replace(/\/app\/applet[^\s:)"]*/g, '[SERVER_PATH]');

  // Also redact exact runtime secret values if present in process.env
  const secretEnvVars = [
    'GEMINI_API_KEY',
    'OPENAI_API_KEY',
    'ANTHROPIC_API_KEY',
    'DEEPSEEK_API_KEY',
    'OPENROUTER_API_KEY',
    'NVIDIA_API_KEY',
    'GLM_API_KEY',
    'ZAI_API_KEY',
    'HUGGINGFACE_API_KEY',
    'HF_TOKEN'
  ];

  for (const varName of secretEnvVars) {
    const val = process.env[varName]?.trim();
    if (val && val.length >= 8 && sanitized.includes(val)) {
      sanitized = sanitized.split(val).join('[REDACTED_SECRET]');
    }
  }

  return sanitized;
}

/**
 * Produces a safe error message suitable for client HTTP responses without leaking
 * stack traces, upstream URLs, or credentials.
 */
export function getSafeClientErrorMessage(err: unknown, fallback = 'An unexpected server error occurred.'): string {
  if (!err) return fallback;
  const rawMessage = err instanceof Error ? err.message : String(err);
  const redacted = redactSensitiveInfo(rawMessage);

  // Avoid leaking verbose upstream JSON dumps or stack traces
  if (redacted.length > 240 || redacted.includes('\n    at ')) {
    return fallback;
  }
  return redacted || fallback;
}

/**
 * Sliding-window in-memory rate limiter per IP address.
 */
interface RateLimitBucket {
  timestamps: number[];
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  endpointLabel: string;
}) {
  const buckets = new Map<string, RateLimitBucket>();

  // Periodic cleanup to prevent memory growth
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets.entries()) {
      bucket.timestamps = bucket.timestamps.filter(ts => now - ts < options.windowMs);
      if (bucket.timestamps.length === 0) {
        buckets.delete(key);
      }
    }
  }, Math.max(options.windowMs, 60000));

  if (typeof cleanupInterval.unref === 'function') {
    cleanupInterval.unref();
  }

  return function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
    const now = Date.now();
    // FA-020: key buckets on req.ip only. Express is configured with
    // `trust proxy = 1` (Render is exactly one proxy hop), so req.ip is the
    // client address asserted by that trusted proxy (the rightmost,
    // proxy-appended X-Forwarded-For entry). The raw X-Forwarded-For header
    // is never read here: its leftmost entries are client-controlled and
    // were previously used as the bucket key, letting any caller mint a
    // fresh bucket per request by rotating a forged header value.
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';

    const bucketKey = `${options.endpointLabel}:${clientIp}`;
    const bucket = buckets.get(bucketKey) || { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter(ts => now - ts < options.windowMs);

    const remaining = Math.max(0, options.maxRequests - bucket.timestamps.length);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, remaining - 1)));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil((now + options.windowMs) / 1000)));

    if (bucket.timestamps.length >= options.maxRequests) {
      const oldest = bucket.timestamps[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        error: 'RATE_LIMIT_EXCEEDED',
        message: `Rate limit exceeded for ${options.endpointLabel}. Please wait ${retryAfterSec}s before retrying.`
      });
    }

    bucket.timestamps.push(now);
    buckets.set(bucketKey, bucket);
    next();
  };
}

/**
 * Security headers and CORS restriction middleware.
 * Protects API routes from unauthorized cross-origin requests and caching of sensitive responses.
 */
export function securityHeadersAndCorsMiddleware(req: Request, res: Response, next: NextFunction) {
  // Standard security headers & Content Security Policy
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  // FA-023: headers previously claimed in SECURITY.md but never set.
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()'
  );
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader(
    'Content-Security-Policy',
    // FA-022 (completed in Group 8 with FA-018): script-src carries neither
    // 'unsafe-eval' (dropped in Group 3 — no eval/new Function in src/) nor
    // 'unsafe-inline'. The two inline blocks that once needed it are gone:
    // the MathJax config block was deleted with MathJax itself (FA-018), and
    // the HMR shield block was externalised to /hmr-shield.js. index.html now
    // contains zero inline <script> elements, and the built app was verified
    // with zero CSP-violation console errors. jsdelivr origins were dropped
    // from script/style/font-src at the same time (nothing loads from there
    // any more). style-src keeps 'unsafe-inline' for component inline styles
    // — that is a separate, still-needed allowance, not part of FA-022's
    // script-src remainder.
    "default-src 'self'; script-src 'self' https://apis.google.com https://accounts.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; frame-src 'self' https://*.firebaseapp.com https://accounts.google.com; frame-ancestors 'self' https://*.google.com https://*.run.app https://*.googleusercontent.com; object-src 'none'; base-uri 'self';"
  );

  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }

  const origin = req.headers.origin;
  const host = req.headers.host;

  // Determine if the request origin is trusted
  if (origin) {
    const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map(o => o.trim())
      .filter(Boolean);

    let isTrustedOrigin = false;
    try {
      const originUrl = new URL(origin);
      const isSameHost = host ? originUrl.host === host : false;
      const isLocalhost =
        originUrl.hostname === 'localhost' ||
        originUrl.hostname === '127.0.0.1' ||
        originUrl.hostname === '0.0.0.0';
      const isCloudRunOrAiStudio =
        originUrl.hostname.endsWith('.run.app') ||
        originUrl.hostname.endsWith('.googleusercontent.com') ||
        originUrl.hostname.endsWith('.google.com');

      isTrustedOrigin =
        isSameHost ||
        isLocalhost ||
        isCloudRunOrAiStudio ||
        configuredOrigins.includes(origin);
    } catch {
      isTrustedOrigin = false;
    }

    if (isTrustedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, HEAD, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With, X-Client-App, X-Filename, X-File-Size, Authorization, Range, If-Range');
      res.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Range, Content-Length, Content-Encoding');
    } else if (req.path.startsWith('/api/')) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN_ORIGIN',
        message: 'Cross-origin request from untrusted origin is not permitted.'
      });
    }
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // Optional API access token enforcement if API_ACCESS_TOKEN is configured in production
  const requiredToken = process.env.API_ACCESS_TOKEN?.trim();
  if (requiredToken && req.path.startsWith('/api/ai/')) {
    const authHeader = req.headers.authorization || '';
    const providedToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (providedToken !== requiredToken) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Valid authorization token is required for this endpoint.'
      });
    }
  }

  next();
}

/**
 * Validates and sanitizes incoming /api/ai/generate requests.
 */
export function validateAiGenerateRequest(body: unknown): {
  valid: boolean;
  errorCode?: string;
  errorMessage?: string;
  sanitized?: {
    prompt: string;
    systemInstruction?: string;
    provider?: string;
    model: string;
    context: Array<{ role: 'user' | 'assistant'; content: string }>;
  };
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, errorCode: 'INVALID_BODY', errorMessage: 'Request body must be a JSON object.' };
  }

  const { prompt, systemInstruction, provider, model, context } = body as Record<string, unknown>;

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return { valid: false, errorCode: 'INVALID_PROMPT', errorMessage: 'A non-empty string prompt is required.' };
  }

  const trimmedPrompt = prompt.trim();
  if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
    return {
      valid: false,
      errorCode: 'PROMPT_TOO_LONG',
      errorMessage: `Prompt exceeds maximum allowed length of ${MAX_PROMPT_LENGTH} characters.`
    };
  }

  let safeSystemInstruction: string | undefined;
  if (systemInstruction !== undefined && systemInstruction !== null) {
    if (typeof systemInstruction !== 'string') {
      return {
        valid: false,
        errorCode: 'INVALID_SYSTEM_INSTRUCTION',
        errorMessage: 'systemInstruction must be a string.'
      };
    }
    safeSystemInstruction = systemInstruction.slice(0, MAX_SYSTEM_INSTRUCTION_LENGTH);
  }

  const safeContext: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  if (Array.isArray(context)) {
    const bounded = context.slice(-MAX_CONTEXT_MESSAGES);
    for (const item of bounded) {
      if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        const role = rec.role === 'assistant' ? 'assistant' : 'user';
        const rawContent = typeof rec.content === 'string' ? rec.content : JSON.stringify(rec.content ?? '');
        safeContext.push({
          role,
          content: rawContent.slice(0, MAX_CONTEXT_ITEM_LENGTH)
        });
      }
    }
  }

  const safeProvider = typeof provider === 'string' ? provider.trim().toLowerCase().slice(0, 32) : undefined;
  const safeModel = resolveSafeGeminiModel(typeof model === 'string' ? model : undefined);

  return {
    valid: true,
    sanitized: {
      prompt: trimmedPrompt,
      systemInstruction: safeSystemInstruction,
      provider: safeProvider,
      model: safeModel,
      context: safeContext
    }
  };
}

/**
 * Validates and sanitizes incoming /api/ai/research requests.
 */
export function validateAiResearchRequest(body: unknown): {
  valid: boolean;
  errorCode?: string;
  errorMessage?: string;
  sanitized?: {
    query: string;
    context?: unknown[];
    userOperatingConditions?: {
      currentA?: number;
      voltageV?: number;
      ambientTempC?: number;
      frequencyHz?: number;
    };
  };
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, errorCode: 'INVALID_BODY', errorMessage: 'Request body must be a JSON object.' };
  }

  const { query, context, userOperatingConditions } = body as Record<string, unknown>;
  if (!query || typeof query !== 'string' || !query.trim()) {
    return { valid: false, errorCode: 'QUERY_REQUIRED', errorMessage: 'A non-empty research query is required.' };
  }

  const trimmedQuery = query.trim();
  if (trimmedQuery.length > MAX_RESEARCH_QUERY_LENGTH) {
    return {
      valid: false,
      errorCode: 'QUERY_TOO_LONG',
      errorMessage: `Research query exceeds maximum length of ${MAX_RESEARCH_QUERY_LENGTH} characters.`
    };
  }

  const safeContext = Array.isArray(context) ? context.slice(0, 10) : undefined;
  let safeConditions:
    | {
        currentA?: number;
        voltageV?: number;
        ambientTempC?: number;
        frequencyHz?: number;
      }
    | undefined;

  if (userOperatingConditions && typeof userOperatingConditions === 'object') {
    const conditions = userOperatingConditions as Record<string, unknown>;
    const clampNum = (val: unknown, min: number, max: number): number | undefined => {
      const n = Number(val);
      if (!Number.isFinite(n)) return undefined;
      return Math.min(max, Math.max(min, n));
    };

    safeConditions = {
      currentA: clampNum(conditions.currentA, 0, 10000),
      voltageV: clampNum(conditions.voltageV, 0, 100000),
      ambientTempC: clampNum(conditions.ambientTempC, -273.15, 500),
      frequencyHz: clampNum(conditions.frequencyHz, 0, 1e12)
    };
  }

  return {
    valid: true,
    sanitized: {
      query: trimmedQuery,
      context: safeContext,
      userOperatingConditions: safeConditions
    }
  };
}
