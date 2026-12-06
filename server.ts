import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { Transform } from 'stream';
import { pipeline } from 'stream/promises';
import {
  getServerRegistryList,
  verifyBookServerStatus,
  runServerRetrievalTest,
  updateBookDocumentIdentity,
  getBookDocumentIdentity,
  removeBookDocumentIdentity,
  syncRegistryWithDatabase
} from './src/lib/books/serverBookRegistry';
import {
  createDocument as createUserDocument,
  getDocumentByBookId,
  listDocumentsByOwner,
  deleteDocument as deleteUserDocument,
  checkUploadQuota,
  validatePdfFile,
  validatePdfBuffer,
  migrateLegacyPublicBooks,
  getBookUploadsDir,
  privateStorageUri,
  resolvePrivateKeyPath,
  ensureBookUploadsDir,
  isBookAdminUid,
  type UserDocumentRecord
} from './src/lib/books/userDocuments.ts';
import { runPhase1DiagnosticSuite } from './src/lib/books/phase1DiagnosticSuite';
import { runPhase2DiagnosticSuite } from './src/lib/books/phase2DiagnosticSuite';
import { executeResearchQuery } from './src/lib/ai/serverResearchEngine';
import {
  getSecureGeminiClient,
  isGeminiConfiguredOnServer,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_MAX_OUTPUT_TOKENS,
  MAX_RESEARCH_QUERY_LENGTH,
  securityHeadersAndCorsMiddleware,
  createRateLimiter,
  validateAiGenerateRequest,
  validateAiResearchRequest,
  redactSensitiveInfo,
  getSafeClientErrorMessage
} from './src/lib/server/geminiSecurity';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  getOrCreateUser,
  getUserStudyStateByUid,
  getUserStudyStateSnapshotByUid,
  parseStudyStateRow,
  saveUserStudyState,
  listPersistedDocuments
} from './src/db/users.ts';
import { registerPaidRoutes } from './src/lib/paid/paidRoutes.ts';
import { runDatabaseMigrations } from './src/db/migrate.ts';
import { checkDatabaseReadiness } from './src/db/index.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Disable X-Powered-By header to avoid fingerprinting
app.disable('x-powered-by');

// FA-020: Render fronts this server with exactly one proxy hop. Trusting
// that one hop makes req.ip the client address asserted by the proxy (the
// rightmost X-Forwarded-For entry it appended) instead of the raw,
// client-controlled header the rate limiter previously keyed on.
app.set('trust proxy', 1);

// 1. Apply Security Headers & Trusted Origin CORS Protection
app.use(securityHeadersAndCorsMiddleware);

// 1B. Request Timeout Protection (60s standard, 120s for uploads and AI generation)
app.use((req: Request, res: Response, next: NextFunction) => {
  const timeoutMs =
    req.path.startsWith('/api/books/upload') || req.path.startsWith('/api/ai/')
      ? 120_000
      : 60_000;
  req.setTimeout(timeoutMs);
  res.setTimeout(timeoutMs, () => {
    if (!res.headersSent) {
      res.status(504).json({
        success: false,
        error: 'REQUEST_TIMEOUT',
        message: 'The server timed out while processing the request.'
      });
    }
  });
  next();
});

// 2. Scoped JSON body parsers:
// Keep a strict 512kb limit for general and AI API routes to prevent memory exhaustion,
// while allowing up to 50mb only on the legacy base64 book upload route.
const defaultJsonParser = express.json({ limit: '512kb' });
const defaultUrlencodedParser = express.urlencoded({ extended: true, limit: '512kb' });
const uploadJsonParser = express.json({ limit: '50mb' });

// Paid Course Phase T2: the Razorpay webhook signature is computed over
// the EXACT raw request bytes, so this one path must bypass the JSON
// parser entirely. The raw parser runs first for the webhook path only
// (body-parser marks the request parsed, so the JSON/urlencoded parsers
// below skip it); every other path is untouched.
const webhookRawParser = express.raw({ type: '*/*', limit: '512kb' });
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path === '/api/paid/webhooks/razorpay') {
    return webhookRawParser(req, res, next);
  }
  return next();
});

app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path === '/api/books/upload') {
    return uploadJsonParser(req, res, next);
  }
  if (req.path === '/api/books/upload-stream') {
    return next();
  }
  return defaultJsonParser(req, res, (err) => {
    if (err) return next(err);
    return defaultUrlencodedParser(req, res, next);
  });
});

// 3. Rate Limiters for AI & Upload Endpoints
const rateLimitWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000;
const rateLimitMaxAi = Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 30;

const aiRateLimiter = createRateLimiter({
  windowMs: rateLimitWindowMs,
  maxRequests: rateLimitMaxAi,
  endpointLabel: 'ai-endpoint'
});

const uploadRateLimiter = createRateLimiter({
  windowMs: rateLimitWindowMs,
  maxRequests: 10,
  endpointLabel: 'book-upload'
});

app.head('/api/ping', (_req, res) => {
  res.status(200).end();
});

app.get('/api/ping', (_req, res) => {
  res.status(200).json({
    ok: true,
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

// Cloud SQL Persistent User Study State Routes (Protected by Firebase Auth)
app.get('/api/user/study-state', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || 'user@example.com';
    const name = req.user!.name || null;

    await getOrCreateUser(uid, email, name);
    const stateRow = await getUserStudyStateByUid(uid);
    const snapshot = stateRow ? await getUserStudyStateSnapshotByUid(uid) : null;

    if (!stateRow || !snapshot) {
      return res.json({
        success: true,
        hasPersistedState: false,
        state: null
      });
    }

    // REM-027 / Fix 9: the response carries the sanitized per-key sync
    // meta alongside the datasets so the client can merge (and honour
    // deletion tombstones) instead of blindly overwriting.
    return res.json({
      success: true,
      hasPersistedState: true,
      state: {
        completedLessons: snapshot.data.completedLessons,
        bookmarks: snapshot.data.bookmarks,
        lastReadPages: snapshot.data.lastReadPages,
        notes: snapshot.data.notes,
        meta: snapshot.meta,
        updatedAt: stateRow.updatedAt
      }
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'STUDY_STATE_FETCH_FAILED',
      message: getSafeClientErrorMessage(err, 'Failed to fetch user study state.')
    });
  }
});

app.put('/api/user/study-state', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || 'user@example.com';
    const name = req.user!.name || null;

    const { completedLessons, bookmarks, lastReadPages, notes, meta, replace } = req.body || {};

    const saved = await saveUserStudyState({
      uid,
      email,
      displayName: name,
      completedLessons: Array.isArray(completedLessons) ? completedLessons.slice(0, 500) : [],
      bookmarks: bookmarks && typeof bookmarks === 'object' ? bookmarks : {},
      lastReadPages: lastReadPages && typeof lastReadPages === 'object' ? lastReadPages : {},
      notes: notes && typeof notes === 'object' ? notes : {},
      meta,
      replace: replace === true
    });

    // REM-027 / Fix 9: answer with the MERGED authoritative snapshot so
    // the client converges on what the server actually stored (another
    // device's newer keys survive this save and come back in `state`).
    const snapshot = saved ? parseStudyStateRow(saved) : null;

    return res.json({
      success: true,
      updatedAt: saved?.updatedAt || new Date().toISOString(),
      state: snapshot
        ? {
            completedLessons: snapshot.data.completedLessons,
            bookmarks: snapshot.data.bookmarks,
            lastReadPages: snapshot.data.lastReadPages,
            notes: snapshot.data.notes
          }
        : {
            completedLessons: [],
            bookmarks: {},
            lastReadPages: {},
            notes: {}
          },
      meta: snapshot ? snapshot.meta : { bookmarks: {}, lastReadPages: {}, notes: {}, updatedAt: 0 }
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'STUDY_STATE_SAVE_FAILED',
      message: getSafeClientErrorMessage(err, 'Failed to save user study state.')
    });
  }
});

// Paid Course Phase T1 (PAID-COURSE-PLAN.md §4.2): entitlement-checked paid
// lesson delivery + manual admin grant/revoke. Paid lesson bodies are
// served only from src/lib/paid/paidLessons.ts via these routes — they are
// never part of the public client bundle.
registerPaidRoutes(app);

// Provider Status Types
export type AIProviderStatus = 
  | 'CONFIGURED' 
  | 'NOT_CONFIGURED' 
  | 'CONNECTION_FAILED' 
  | 'READY' 
  | 'DISABLED';

export interface ProviderHealth {
  id: string;
  name: string;
  category: 'primary' | 'optional' | 'builtin';
  status: AIProviderStatus;
  diagnostic: string;
  defaultModel: string;
  isConfigured: boolean;
}

const testedProviders = new Set<string>();

function markProviderTested(providerId: string) {
  testedProviders.add(providerId);
}

// Inspect server-side environment variables without leaking credentials
function getProviderRegistry(): ProviderHealth[] {
  const hasGemini = isGeminiConfiguredOnServer();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  const deepseekKey = process.env.DEEPSEEK_API_KEY?.trim();
  const openrouterKey = (process.env.OPENROUTER_API_KEY || process.env.NVIDIA_API_KEY)?.trim();
  const glmKey = (process.env.GLM_API_KEY || process.env.ZAI_API_KEY)?.trim();
  const hfKey = (process.env.HUGGINGFACE_API_KEY || process.env.HF_TOKEN)?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  const getStatus = (id: string, hasKey: boolean): AIProviderStatus => {
    if (!hasKey) return 'NOT_CONFIGURED';
    return testedProviders.has(id) ? 'READY' : 'CONFIGURED';
  };

  const getDiagnostic = (name: string, id: string, hasKey: boolean) => {
    if (!hasKey) return `${name} — Not configured`;
    if (testedProviders.has(id)) return `${name} — Configured & Generation Tested (READY)`;
    return `${name} — Configured (Generation Not Tested)`;
  };

  return [
    {
      id: 'gemini',
      name: 'Google Gemini',
      category: 'primary',
      status: getStatus('gemini', hasGemini),
      diagnostic: getDiagnostic('Gemini', 'gemini', hasGemini),
      defaultModel: DEFAULT_GEMINI_MODEL,
      isConfigured: hasGemini
    },
    {
      id: 'anthropic',
      name: 'Anthropic Claude',
      category: 'optional',
      status: getStatus('anthropic', !!anthropicKey),
      diagnostic: getDiagnostic('Anthropic', 'anthropic', !!anthropicKey),
      defaultModel: 'claude-3-5-sonnet-20241022',
      isConfigured: !!anthropicKey
    },
    {
      id: 'deepseek',
      name: 'DeepSeek',
      category: 'optional',
      status: getStatus('deepseek', !!deepseekKey),
      diagnostic: getDiagnostic('DeepSeek', 'deepseek', !!deepseekKey),
      defaultModel: 'deepseek-chat',
      isConfigured: !!deepseekKey
    },
    {
      id: 'openrouter',
      name: 'OpenRouter / NVIDIA',
      category: 'optional',
      status: getStatus('openrouter', !!openrouterKey),
      diagnostic: getDiagnostic('OpenRouter / NVIDIA', 'openrouter', !!openrouterKey),
      defaultModel: 'nvidia/llama-3.1-nemotron-70b-instruct',
      isConfigured: !!openrouterKey
    },
    {
      id: 'glm',
      name: 'Z.AI / GLM',
      category: 'optional',
      status: getStatus('glm', !!glmKey),
      diagnostic: getDiagnostic('Z.AI / GLM', 'glm', !!glmKey),
      defaultModel: 'glm-4',
      isConfigured: !!glmKey
    },
    {
      id: 'huggingface',
      name: 'Hugging Face',
      category: 'optional',
      status: getStatus('huggingface', !!hfKey),
      diagnostic: getDiagnostic('Hugging Face', 'huggingface', !!hfKey),
      defaultModel: 'mistralai/Mistral-7B-Instruct-v0.3',
      isConfigured: !!hfKey
    },
    {
      id: 'openai',
      name: 'OpenAI',
      category: 'optional',
      status: getStatus('openai', !!openaiKey),
      diagnostic: getDiagnostic('OpenAI', 'openai', !!openaiKey),
      defaultModel: 'gpt-4o-mini',
      isConfigured: !!openaiKey
    },
    {
      id: 'local',
      name: 'Deterministic Local Physics Engine',
      category: 'builtin',
      status: 'READY',
      diagnostic: 'Deterministic Engine — Always Active (Offline)',
      defaultModel: 'deterministic-rule-v2',
      isConfigured: true
    }
  ];
}

// Helper to select an active configured provider
function getEffectiveProvider(requestedProvider?: string): string {
  const registry = getProviderRegistry();
  
  if (requestedProvider) {
    const matched = registry.find(p => p.id === requestedProvider && p.isConfigured);
    if (matched) return matched.id;
  }

  // Priority order for automatic fallback: Gemini -> OpenAI -> Anthropic -> DeepSeek -> OpenRouter -> GLM -> HF -> Local
  const order = ['gemini', 'openai', 'anthropic', 'deepseek', 'openrouter', 'glm', 'huggingface', 'local'];
  for (const id of order) {
    const p = registry.find(item => item.id === id);
    if (p && p.isConfigured) {
      return p.id;
    }
  }

  return 'local';
}

// FA-004: true when ANY external AI provider is configured on the server.
// Anonymous learners may only ever reach the free local deterministic
// engine; the moment a paid provider key exists, /api/ai/* must require a
// verified Firebase ID token so the routes cannot become an open anonymous
// proxy to a paid account. Checked per request so an env change takes
// effect without code changes.
function hasExternalProviderConfigured(): boolean {
  if (isGeminiConfiguredOnServer()) return true;
  const keys = [
    'ANTHROPIC_API_KEY',
    'DEEPSEEK_API_KEY',
    'OPENROUTER_API_KEY',
    'NVIDIA_API_KEY',
    'GLM_API_KEY',
    'ZAI_API_KEY',
    'HUGGINGFACE_API_KEY',
    'HF_TOKEN',
    'OPENAI_API_KEY'
  ];
  return keys.some((name) => {
    const v = process.env[name]?.trim();
    return !!v && v.length > 0 && !v.includes('YOUR_') && !v.includes('PLACEHOLDER');
  });
}

// Auth gate for /api/ai/*: passes anonymous requests through while only
// the local engine can answer; delegates to requireAuth as soon as any
// external provider is configured. Runs before any provider call.
const requireAuthWhenExternalProviderConfigured = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!hasExternalProviderConfigured()) {
    return next();
  }
  return requireAuth(req, res, next);
};

// FA-075: true when the request carries a valid Firebase ID token. Used to
// decide how much provider detail a status response may include; never
// rejects the request.
async function hasValidAuthToken(req: Request): Promise<boolean> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  try {
    await adminAuth.verifyIdToken(authHeader.slice('Bearer '.length));
    return true;
  } catch {
    return false;
  }
}

// REM-002/003/004: resolve the caller's uid from a Bearer token without
// rejecting the request (used by routes whose auth requirement depends on
// the resource, e.g. book status for owned vs seeded books). Mirrors
// requireAuth, including its EEM_UNIT_TEST test seam.
async function getVerifiedUid(req: Request): Promise<string | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length);
  if (
    process.env.EEM_UNIT_TEST === '1' &&
    process.env.NODE_ENV !== 'production' &&
    token.startsWith('eem-test-token:')
  ) {
    const testUid = token.slice('eem-test-token:'.length).trim();
    return testUid || null;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return decoded.uid || null;
  } catch {
    return null;
  }
}

// REM-002/003/004: user uploads are served only through this authenticated
// route — never from a static directory.
function bookDocumentContentUrl(bookId: string): string {
  return `/api/books/documents/${bookId}/content`;
}

function toDocumentListItem(record: UserDocumentRecord) {
  return {
    bookId: record.bookId,
    documentId: record.documentId,
    filename: record.filename,
    url: bookDocumentContentUrl(record.bookId),
    mimeType: record.mimeType,
    fileSizeBytes: record.byteLength,
    sha256: record.sha256,
    pageCount: record.pageCount,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt
  };
}

// FA-075: the public (unauthenticated) provider shape. The status UI
// renders id/name/category/status/diagnostic and the active-provider id;
// default model names are internal detail and are only included for
// authenticated callers.
function toPublicProvider(p: ProviderHealth) {
  const { defaultModel: _defaultModel, ...rest } = p;
  return rest;
}

// Optional Anthropic Claude adapter
async function generateWithAnthropic(prompt: string, systemInstruction?: string, model = 'claude-3-5-sonnet-20241022', context: any[] = []): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) throw new Error('Anthropic provider is not configured');

  const messages = [
    ...context.map(c => ({
      role: c.role === 'assistant' ? 'assistant' : 'user',
      content: typeof c.content === 'string' ? c.content : JSON.stringify(c.content)
    })),
    { role: 'user', content: prompt }
  ];

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: model || 'claude-3-5-sonnet-20241022',
      max_tokens: DEFAULT_MAX_OUTPUT_TOKENS,
      system: systemInstruction,
      messages
    })
  });

  if (!res.ok) {
    throw new Error(`Anthropic upstream request failed with status ${res.status}`);
  }

  const data = await res.json();
  return data.content?.[0]?.text || '';
}

// Optional DeepSeek adapter
async function generateWithDeepSeek(prompt: string, systemInstruction?: string, model = 'deepseek-chat', context: any[] = []): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) throw new Error('DeepSeek provider is not configured');

  const messages: any[] = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  for (const c of context) {
    messages.push({
      role: c.role === 'assistant' ? 'assistant' : 'user',
      content: typeof c.content === 'string' ? c.content : JSON.stringify(c.content)
    });
  }
  messages.push({ role: 'user', content: prompt });

  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'deepseek-chat',
      max_tokens: DEFAULT_MAX_OUTPUT_TOKENS,
      messages,
      stream: false
    })
  });

  if (!res.ok) {
    throw new Error(`DeepSeek upstream request failed with status ${res.status}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

// Optional OpenAI-compatible adapter (OpenRouter / NVIDIA / GLM / OpenAI)
async function generateWithOpenAICompatible(endpoint: string, apiKey: string, prompt: string, systemInstruction?: string, model = 'gpt-4o-mini', context: any[] = []): Promise<string> {
  const messages: any[] = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  for (const c of context) {
    messages.push({
      role: c.role === 'assistant' ? 'assistant' : 'user',
      content: typeof c.content === 'string' ? c.content : JSON.stringify(c.content)
    });
  }
  messages.push({ role: 'user', content: prompt });

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      max_tokens: DEFAULT_MAX_OUTPUT_TOKENS,
      messages,
      stream: false
    })
  });

  if (!res.ok) {
    throw new Error(`Upstream AI request failed with status ${res.status}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

// Health check endpoint (never exposes keys or sensitive environment details)
app.get('/api/health', async (req: Request, res: Response) => {
  const providers = getProviderRegistry();
  const configuredCount = providers.filter(p => p.isConfigured && p.category !== 'builtin').length;
  const activeProvider = getEffectiveProvider();

  // FA-075: unauthenticated callers get the fields the UI renders (status,
  // diagnostic, active provider) without per-provider default model names.
  const authed = await hasValidAuthToken(req);

  // REM-023: additive `database` field — whether Postgres is configured
  // and, when it is, whether it answers a SELECT 1 (see
  // checkDatabaseReadiness in src/db/index.ts; cached + time-boxed, no
  // connection details). The app-level status stays 'ok' regardless:
  // 'not-configured' is the legitimate JSON-fallback mode, and an
  // unreachable DB must not fail Render's health check for an app that
  // deliberately fails soft (REM-011 boot contract).
  const database = await checkDatabaseReadiness();

  res.json({
    status: 'ok',
    activeProvider,
    configuredExternalProviders: configuredCount,
    hasGeminiKey: isGeminiConfiguredOnServer(),
    providers: authed ? providers : providers.map(toPublicProvider),
    database,
    timestamp: new Date().toISOString()
  });
});

// FA-048: /api/system-health performs live Firestore + Gemini + GCS probes
// (~500 ms). The result changes slowly, so it is cached in memory for 45 s:
// repeat calls inside the TTL are served from the cache (<50 ms) instead of
// re-probing. The cached payload is the post-Group-3 shape (FA-074/FA-075:
// no project IDs, no default model names for anonymous callers — this route
// never carried them).
const SYSTEM_HEALTH_CACHE_TTL_MS = 45_000;
let systemHealthCache: { expiresAt: number; payload: unknown } | null = null;

// System Health Dashboard Endpoint: Probes Firestore, Gemini API, and GCS with ping latency (ms)
app.get('/api/system-health', async (_req: Request, res: Response) => {
  if (systemHealthCache && Date.now() < systemHealthCache.expiresAt) {
    res.setHeader('X-System-Health-Cache', 'HIT');
    return res.json(systemHealthCache.payload);
  }
  res.setHeader('X-System-Health-Cache', 'MISS');
  // Phase 4: no hardcoded GCP project identifiers as fallbacks. Values come
  // from the environment or from firebase-applet-config.json (loaded below);
  // if neither is present the probes below degrade gracefully to OFFLINE /
  // FALLBACK statuses with empty targets instead of leaking a real project id.
  let firebaseProjectId = process.env.GOOGLE_CLOUD_PROJECT || '';
  let firebaseStorageBucket = process.env.GCS_BUCKET_NAME || '';
  let firebaseWebApiKey = '';

  try {
    const cfgPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
      if (cfg.projectId) firebaseProjectId = cfg.projectId;
      if (!process.env.GCS_BUCKET_NAME && cfg.storageBucket) {
        firebaseStorageBucket = cfg.storageBucket;
      }
      if (cfg.apiKey) firebaseWebApiKey = cfg.apiKey;
    }
  } catch {
    // Use fallback identifiers if config file cannot be parsed
  }

  // 1. Probe Firestore connectivity & latency
  const probeFirestore = async () => {
    const t0 = performance.now();
    try {
      const keyParam = firebaseWebApiKey ? `?key=${encodeURIComponent(firebaseWebApiKey)}` : '';
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        firebaseProjectId
      )}/databases/(default)/documents/__health_check__/ping${keyParam}`;

      const response = await fetch(url, {
        method: 'GET',
        signal: AbortSignal.timeout(2500)
      });
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));

      // HTTP 200, 404 (doc not found), or 401/403 (security rules enforced) confirm the Firestore endpoint is reachable
      // FA-074: no `target` field is returned — it broadcast the GCP project
      // ID to unauthenticated callers. Service/status/latency/detail only.
      if (response.status === 200 || response.status === 404 || response.status === 403 || response.status === 401) {
        return {
          service: 'Firestore',
          status: 'CONNECTED' as const,
          latencyMs,
          detail:
            response.status === 403 || response.status === 401
              ? 'Firestore reachable (Security Rules active)'
              : 'Firestore database online & responsive'
        };
      }

      return {
        service: 'Firestore',
        status: 'DEGRADED' as const,
        latencyMs,
        detail: `Firestore endpoint responded with HTTP ${response.status}`
      };
    } catch (err: any) {
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));
      return {
        service: 'Firestore',
        status: 'OFFLINE' as const,
        latencyMs,
        detail: redactSensitiveInfo(err?.message || 'Firestore probe timed out or network unreachable')
      };
    }
  };

  // 2. Probe Gemini API connectivity & latency
  const probeGemini = async () => {
    const hasKey = isGeminiConfiguredOnServer();
    const t0 = performance.now();
    try {
      const ai = getSecureGeminiClient();
      if (hasKey && ai) {
        await Promise.race([
          ai.models.get({ model: DEFAULT_GEMINI_MODEL }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 2500))
        ]);
        const latencyMs = Math.max(1, Math.round(performance.now() - t0));
        markProviderTested('gemini');
        return {
          service: 'Gemini API',
          status: 'CONNECTED' as const,
          latencyMs,
          detail: `Server-side Gemini API authenticated & verified (${DEFAULT_GEMINI_MODEL})`
        };
      }

      // If server key is not set or models.get is unsupported, ping the discovery endpoint to measure API gateway latency
      const discRes = await fetch('https://generativelanguage.googleapis.com/$discovery/rest?version=v1beta', {
        method: 'GET',
        signal: AbortSignal.timeout(2500)
      });
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));

      return {
        service: 'Gemini API',
        status: hasKey ? ('CONNECTED' as const) : ('FALLBACK' as const),
        latencyMs,
        detail: hasKey
          ? `Gemini gateway reachable (HTTP ${discRes.status}) — ${DEFAULT_GEMINI_MODEL}`
          : 'GEMINI_API_KEY not set; Deterministic Local Physics Engine active'
      };
    } catch {
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));
      return {
        service: 'Gemini API',
        status: hasKey ? ('DEGRADED' as const) : ('FALLBACK' as const),
        latencyMs,
        detail: hasKey
          ? 'Gemini API probe timed out; automatic fallback engine ready'
          : 'Deterministic Local Physics Engine active'
      };
    }
  };

  // 3. Probe Google Cloud Storage (GCS) / Firebase Storage & Local Book Repository
  const probeGcs = async () => {
    const t0 = performance.now();
    let localPdfCount = 0;
    try {
      const booksDir = getBookUploadsDir();
      if (fs.existsSync(booksDir)) {
        localPdfCount = fs.readdirSync(booksDir).filter(f => f.toLowerCase().endsWith('.pdf')).length;
      }
    } catch {
      // Ignore local directory count error
    }

    const cleanBucket = firebaseStorageBucket.replace(/^gs:\/\//, '').trim();
    try {
      const gcsUrl = `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(cleanBucket)}`;
      const response = await fetch(gcsUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(2500)
      });
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));

      const hasDedicatedGcsEnv = Boolean(
        process.env.GCS_BUCKET_NAME &&
          process.env.GCS_BUCKET_NAME !== 'YOUR_GCS_BUCKET_NAME_HERE'
      );

      if (response.status === 200 || response.status === 400 || response.status === 401 || response.status === 403) {
        return {
          service: 'Google Cloud Storage (GCS)',
          status: 'CONNECTED' as const,
          latencyMs,
          detail: `${
            hasDedicatedGcsEnv ? 'GCS bucket connected' : 'Firebase Storage endpoint reachable'
          } • ${localPdfCount} local textbook PDF(s) mounted`
        };
      }

      return {
        service: 'Google Cloud Storage (GCS)',
        status: 'FALLBACK' as const,
        latencyMs,
        detail: `Cloud bucket returned HTTP ${response.status} • Local storage active (${localPdfCount} PDFs)`
      };
    } catch {
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));
      return {
        service: 'Google Cloud Storage (GCS)',
        status: 'FALLBACK' as const,
        latencyMs,
        detail: `GCS endpoint unreachable; serving from local book storage (${localPdfCount} PDFs)`
      };
    }
  };

  const [firestoreHealth, geminiHealth, gcsHealth] = await Promise.all([
    probeFirestore(),
    probeGemini(),
    probeGcs()
  ]);

  const payload = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      firestore: firestoreHealth,
      gemini: geminiHealth,
      gcs: gcsHealth
    }
  };
  systemHealthCache = { expiresAt: Date.now() + SYSTEM_HEALTH_CACHE_TTL_MS, payload };
  res.json(payload);
});


// Dedicated Provider Registry Endpoint
app.get('/api/ai/providers', async (req: Request, res: Response) => {
  const providers = getProviderRegistry();
  const activeProvider = getEffectiveProvider();
  // FA-075: same public shaping as /api/health for unauthenticated callers.
  const authed = await hasValidAuthToken(req);
  res.json({
    activeProvider,
    providers: authed ? providers : providers.map(toPublicProvider)
  });
});

// Phase 1: Real Server Book Registry
// REM-002/003/004: identities with a non-null ownerUid are private user
// uploads and are excluded from this unauthenticated catalog list; the
// seeded catalog is unchanged.
app.get('/api/books/registry', (_req: Request, res: Response) => {
  const list = getServerRegistryList().filter((b) => !b.ownerUid);
  res.json({
    success: true,
    count: list.length,
    books: list
  });
});

// FA-021: the server-side diagnostic suites are development-only, matching
// the client-side DEV gating of their UI surfaces. They are registered
// only outside production; in production these paths fall through to the
// SPA/404 handling (verified: 404-class response, suites never execute).
if (process.env.NODE_ENV !== 'production') {
  // Phase 1: Run Executable Diagnostic Suite (Cases A - N)
  app.get('/api/books/diagnostics/run', async (_req: Request, res: Response) => {
    try {
      const report = await runPhase1DiagnosticSuite();
      res.json(report);
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: 'DIAGNOSTIC_RUN_FAILED',
        message: getSafeClientErrorMessage(err, 'Diagnostic suite execution failed.')
      });
    }
  });

  // Phase 2: Run Executable Diagnostic Suite (Negative & Positive Grounding Cases)
  app.get('/api/books/diagnostics/phase2/run', async (_req: Request, res: Response) => {
    try {
      const report = await runPhase2DiagnosticSuite();
      res.json(report);
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: 'PHASE2_DIAGNOSTIC_RUN_FAILED',
        message: getSafeClientErrorMessage(err, 'Phase 2 diagnostic suite execution failed.')
      });
    }
  });
} else {
  // Production: explicit 404 for the diagnostic paths (without these stubs
  // they would fall through to the SPA catch-all and return 200 HTML).
  const diagnosticNotFound = (_req: Request, res: Response) =>
    res.status(404).json({
      success: false,
      error: 'NOT_FOUND',
      message: 'Diagnostic suites are not available in production.'
    });
  app.get('/api/books/diagnostics/run', diagnosticNotFound);
  app.get('/api/books/diagnostics/phase2/run', diagnosticNotFound);
}

// Phase 1: Server-Verified Status for a Book
app.get('/api/books/:bookId/status', async (req: Request, res: Response) => {
  try {
    const rawBookId = String(req.params.bookId || '').trim().slice(0, 120);
    if (!rawBookId || !/^[a-zA-Z0-9._-]+$/.test(rawBookId)) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_BOOK_ID',
        message: 'Invalid book identifier format.'
      });
    }
    // REM-002/003/004: an owned (user-uploaded) book's status is private —
    // only its owner or an admin may see it; everyone else gets the same
    // 404 envelope as an unknown book (no existence leak). Seeded
    // identities (ownerUid null) behave exactly as before.
    const identityPeek = getBookDocumentIdentity(rawBookId);
    if (identityPeek && identityPeek.ownerUid) {
      const callerUid = await getVerifiedUid(req);
      if (
        !callerUid ||
        (callerUid !== identityPeek.ownerUid && !isBookAdminUid(callerUid))
      ) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: `Book '${rawBookId}' was not found in the server document registry.`,
          bookId: rawBookId,
          verificationState: 'NOT_FOUND',
          identity: null
        });
      }
    }
    const status = await verifyBookServerStatus(rawBookId);
    // FA-078: a book the server does not know is a real 404 with the
    // standard error envelope, not a 200 carrying NOT_FOUND. The client
    // caller (fetchBookRAGStatus) maps this 404 back to a NOT_FOUND
    // verification state, so UI behaviour is unchanged.
    if (status.verificationState === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: status.message,
        bookId: status.bookId,
        verificationState: 'NOT_FOUND',
        identity: status.identity
      });
    }
    res.json(status);
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'STATUS_CHECK_FAILED',
      message: getSafeClientErrorMessage(err, 'Unable to verify book server status.')
    });
  }
});

// Phase 1: Server Live Retrieval Test (Rate Limited)
// FA-004: this is a diagnostic, not a learner feature — it always requires
// a verified Firebase ID token, regardless of provider configuration.
app.post('/api/books/:bookId/retrieval-test', aiRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rawBookId = String(req.params.bookId || '').trim().slice(0, 120);
    if (!rawBookId || !/^[a-zA-Z0-9._-]+$/.test(rawBookId)) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_BOOK_ID',
        message: 'Invalid book identifier format.'
      });
    }
    // REM-003: retrieval returns content grounded in the document, so for
    // an owned (user-uploaded) book it is a read: only the owner or an
    // admin may run it; everyone else gets the same 404 envelope as an
    // unknown book (no existence leak). Seeded identities (ownerUid
    // null) behave exactly as before.
    const identityPeek = getBookDocumentIdentity(rawBookId);
    if (identityPeek && identityPeek.ownerUid) {
      const callerUid = req.user!.uid;
      if (callerUid !== identityPeek.ownerUid && !isBookAdminUid(callerUid)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: `Book '${rawBookId}' was not found in the server document registry.`,
          bookId: rawBookId,
          verificationState: 'NOT_FOUND',
          identity: null
        });
      }
    }
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const query = (rawQuery || 'What are the main principles and formulas in this document?').slice(0, MAX_RESEARCH_QUERY_LENGTH);
    const result = await runServerRetrievalTest(rawBookId, query);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'RETRIEVAL_TEST_FAILED',
      message: getSafeClientErrorMessage(err, 'Retrieval verification failed.')
    });
  }
});

// Document Discovery Endpoint
// REM-002/003/004: this used to be UNAUTHENTICATED and enumerated every
// file in the publicly served books directory. It now requires auth and
// returns only the CALLER's own private documents, in the same response
// shape (url now points at the authenticated content route).
app.get('/api/books/discover', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const records = await listDocumentsByOwner(req.user!.uid);
    const documents = records.map(record => ({
      filename: record.filename,
      url: bookDocumentContentUrl(record.bookId),
      mimeType: record.mimeType,
      fileSizeBytes: record.byteLength,
      sha256: record.sha256,
      updatedAt: record.updatedAt,
      createdAt: record.createdAt
    }));

    res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'DISCOVERY_FAILED',
      message: getSafeClientErrorMessage(err, 'Failed to scan document repository.')
    });
  }
});

// REM-002/003/004: list the caller's own uploaded documents (metadata only).
app.get('/api/books/documents', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const records = await listDocumentsByOwner(req.user!.uid);
    const documents = records.map(toDocumentListItem);
    res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'DOCUMENTS_LIST_FAILED',
      message: getSafeClientErrorMessage(err, 'Failed to list documents.')
    });
  }
});

// REM-002/003/004: serve one private document binary. Ownership policy: a
// document the caller does not own answers 404, exactly like a document
// that does not exist — no existence leak. Admins may read any document.
// res.sendFile honours Range requests (Accept-Ranges: bytes).
app.get('/api/books/documents/:bookId/content', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const bookId = String(req.params.bookId || '').trim();
    const record = await getDocumentByBookId(bookId);
    const callerUid = req.user!.uid;
    if (!record || (record.ownerUid !== callerUid && !isBookAdminUid(callerUid))) {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: 'Document not found.'
      });
    }

    let filePath: string;
    try {
      filePath = resolvePrivateKeyPath(record.storageKey);
    } catch {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: 'Document not found.'
      });
    }
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: 'Document not found.'
      });
    }

    const safeDisplayName = record.filename.replace(/["\r\n]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeDisplayName}"`);
    res.setHeader('Accept-Ranges', 'bytes');
    return res.sendFile(filePath);
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'DOCUMENT_FETCH_FAILED',
      message: getSafeClientErrorMessage(err, 'Failed to fetch document.')
    });
  }
});

// REM-002/003/004: delete one of the caller's documents (file + record +
// registry identity). Same ownership/404 policy as the content route.
app.delete('/api/books/documents/:bookId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const bookId = String(req.params.bookId || '').trim();
    const record = await getDocumentByBookId(bookId);
    const callerUid = req.user!.uid;
    if (!record || (record.ownerUid !== callerUid && !isBookAdminUid(callerUid))) {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: 'Document not found.'
      });
    }

    try {
      const filePath = resolvePrivateKeyPath(record.storageKey);
      try {
        fs.unlinkSync(filePath);
      } catch (unlinkErr: any) {
        if (unlinkErr?.code !== 'ENOENT') throw unlinkErr;
      }
    } catch {
      // A bad storage key must not block record deletion.
    }
    await deleteUserDocument(bookId);
    removeBookDocumentIdentity(bookId);

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'DOCUMENT_DELETE_FAILED',
      message: getSafeClientErrorMessage(err, 'Failed to delete document.')
    });
  }
});

// Sanitize PDF filename, enforce .pdf extension, and prevent path traversal
function normalizePdfFilename(rawFilename: string): string {
  const base = path.basename(rawFilename || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!base.toLowerCase().endsWith('.pdf')) {
    return `${base}.pdf`;
  }
  return base;
}

function resolveSafeBookPath(booksDir: string, filename: string): string {
  const resolvedDir = path.resolve(booksDir);
  const resolvedTarget = path.resolve(resolvedDir, filename);
  if (!resolvedTarget.startsWith(resolvedDir + path.sep)) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  return resolvedTarget;
}

// Document Upload Endpoint (Binary Stream, up to 100 MB, Rate Limited)
// FA-003: uploading textbooks is an operator action, not a learner feature.
// requireAuth closes the confirmed anonymous-upload hole. Signed-in
// uploads keep working: the client upload service attaches the Firebase
// ID token. (REM-002/003/004: files now land in private storage — see
// userDocuments.ts — not in a publicly served directory.)
app.post('/api/books/upload-stream', uploadRateLimiter, requireAuth, (req: AuthRequest, res: Response) => {
  const MAX_BYTES = 100 * 1024 * 1024; // Exactly 100 MB limit (104,857,600 bytes)

  const rawFilename = (req.headers['x-filename'] as string) || 'document.pdf';
  const rawFileSize = parseInt((req.headers['x-file-size'] as string) || '0', 10);
  const contentLength = parseInt(req.headers['content-length'] || '0', 10);

  const declaredSize = Math.max(rawFileSize, contentLength);

  // 1. Explicit Rejection for files > 100 MB
  if (declaredSize > MAX_BYTES) {
    return res.status(400).json({
      success: false,
      code: 'FILE_TOO_LARGE',
      error: 'FILE_TOO_LARGE',
      message: `File size (${(declaredSize / (1024 * 1024)).toFixed(1)} MB) exceeds maximum allowed limit of 100 MB.`
    });
  }

  // REM-002/003/004: uploads land in the PRIVATE uploads dir under an
  // unguessable UUID storage key — never in public/books and never under
  // the caller's filename (which previously let one user overwrite
  // another's same-name file in a publicly served directory).
  const uploadsDir = ensureBookUploadsDir();
  const displayFilename = normalizePdfFilename(rawFilename);
  const storageKey = crypto.randomUUID();
  const tempFilePath = path.join(uploadsDir, `.temp_${storageKey}`);
  let finalFilePath: string;
  try {
    finalFilePath = resolvePrivateKeyPath(storageKey);
  } catch {
    return res.status(400).json({
      success: false,
      error: 'INVALID_FILENAME',
      message: 'Invalid filename path.'
    });
  }

  const writeStream = fs.createWriteStream(tempFilePath);
  const hash = crypto.createHash('sha256');

  let receivedBytes = 0;
  let isAborted = false;

  const transformStream = new Transform({
    transform(chunk: Buffer, _encoding: string, callback: Function) {
      if (isAborted) return callback();
      receivedBytes += chunk.length;
      if (receivedBytes > MAX_BYTES) {
        isAborted = true;
        return callback(new Error('FILE_TOO_LARGE'));
      }
      hash.update(chunk);
      callback(null, chunk);
    }
  });

  pipeline(req, transformStream, writeStream)
    .then(async () => {
      if (isAborted) return;
      try {
        const tempStats = fs.statSync(tempFilePath);
        const sha256 = hash.digest('hex');

        // REM-002/003/004: validation is magic bytes AND a real pdf-lib
        // parse with at least one page (validatePdfFile does both).
        const validation = await validatePdfFile(tempFilePath);
        if (!validation.ok) {
          try { fs.unlinkSync(tempFilePath); } catch (_) {}
          return res.status(400).json({
            success: false,
            code: 'INVALID_PDF',
            error: 'INVALID_PDF',
            message: 'File is not a valid, readable PDF document.'
          });
        }

        // REM-002/003/004: per-user quota (count + total bytes).
        const quota = await checkUploadQuota(req.user!.uid, tempStats.size);
        if (!quota.ok) {
          try { fs.unlinkSync(tempFilePath); } catch (_) {}
          return res.status(403).json({
            success: false,
            code: 'UPLOAD_QUOTA_EXCEEDED',
            error: 'UPLOAD_QUOTA_EXCEEDED',
            message: quota.reason
          });
        }

        fs.renameSync(tempFilePath, finalFilePath);
        const stats = fs.statSync(finalFilePath);

        // IMPORTANT (Part 6 Rule): A file upload never automatically means RETRIEVAL_VERIFIED!
        let ragStatus: 'AVAILABLE' | 'INDEXING' | 'UNAVAILABLE' = 'UNAVAILABLE';
        let indexingState: 'UPLOADED' | 'INDEXED' = 'UPLOADED';
        let remoteFileSearchDocumentId: string | null = null;

        const ai = getSecureGeminiClient();
        if (ai) {
          try {
            const uploadedFile = await ai.files.upload({
              file: finalFilePath,
              config: { mimeType: 'application/pdf' }
            });

            if (uploadedFile && (uploadedFile.state === 'ACTIVE' || (uploadedFile as any).name)) {
              ragStatus = 'AVAILABLE';
              indexingState = 'INDEXED';
              remoteFileSearchDocumentId = uploadedFile.name || null;
            }
          } catch (geminiUploadErr: any) {
            console.warn('Gemini File Search upload skipped/pending:', redactSensitiveInfo(geminiUploadErr?.message || ''));
            ragStatus = 'UNAVAILABLE';
            indexingState = 'UPLOADED';
          }
        }

        // REM-002/003/004: the ownership record is the source of truth for
        // who may read/delete this document (Postgres when SQL_HOST is
        // set, JSON store otherwise — see userDocuments.ts).
        const record = await createUserDocument({
          ownerUid: req.user!.uid,
          filename: displayFilename,
          mimeType: 'application/pdf',
          byteLength: stats.size,
          sha256,
          pageCount: validation.pageCount,
          indexingStatus: indexingState,
          storageKey
        });
        const bookId = record.bookId;
        const documentId = remoteFileSearchDocumentId || record.documentId;

        updateBookDocumentIdentity(bookId, {
          bookId,
          documentId,
          filename: displayFilename,
          mimeType: 'application/pdf',
          byteLength: stats.size,
          sha256,
          actualPageCount: validation.pageCount,
          indexingStatus: indexingState,
          ownerUid: req.user!.uid,
          storageUri: privateStorageUri(storageKey)
        });

        res.json({
          success: true,
          document: {
            bookId,
            documentId,
            filename: displayFilename,
            url: bookDocumentContentUrl(bookId),
            mimeType: 'application/pdf',
            fileSizeBytes: stats.size,
            sha256,
            uploadStatus: 'UPLOADED',
            indexingStatus: indexingState,
            ragStatus,
            remoteFileSearchDocumentId,
            updatedAt: record.updatedAt
          }
        });
      } catch (err: any) {
        if (fs.existsSync(tempFilePath)) {
          try { fs.unlinkSync(tempFilePath); } catch (_) {}
        }
        res.status(500).json({
          success: false,
          error: 'UPLOAD_FAILED',
          message: getSafeClientErrorMessage(err, 'Failed to process uploaded PDF document.')
        });
      }
    })
    .catch((err: any) => {
      if (fs.existsSync(tempFilePath)) {
        try { fs.unlinkSync(tempFilePath); } catch (_) {}
      }
      if (!res.headersSent) {
        if (err.message === 'FILE_TOO_LARGE' || isAborted) {
          res.status(400).json({
            success: false,
            code: 'FILE_TOO_LARGE',
            error: 'FILE_TOO_LARGE',
            message: 'Streamed file size exceeded maximum allowed limit of 100 MB.'
          });
        } else {
          res.status(500).json({
            success: false,
            error: 'STREAM_ERROR',
            message: getSafeClientErrorMessage(err, 'Stream error while uploading PDF.')
          });
        }
      }
    });
});

// Legacy Base64 JSON Upload Endpoint (for small files, Rate Limited & Magic-Header Verified)
// FA-003: requireAuth, same as the streaming upload route above.
app.post('/api/books/upload', uploadRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { filename, base64Data } = req.body || {};
    if (!filename || typeof filename !== 'string' || !base64Data || typeof base64Data !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'MISSING_FIELDS',
        message: 'filename and base64Data are required'
      });
    }

    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length > 100 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        code: 'FILE_TOO_LARGE',
        error: 'FILE_TOO_LARGE',
        message: 'File size exceeds maximum allowed limit of 100 MB.'
      });
    }

    if (buffer.length < 5 || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return res.status(400).json({
        success: false,
        code: 'INVALID_PDF_HEADER',
        error: 'INVALID_PDF_HEADER',
        message: 'File header does not match valid PDF magic bytes (%PDF-).'
      });
    }

    // REM-002/003/004: magic bytes alone are not enough — the buffer must
    // actually parse as a PDF with at least one page.
    const validation = await validatePdfBuffer(buffer);
    if (!validation.ok) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_PDF',
        error: 'INVALID_PDF',
        message: 'File is not a valid, readable PDF document.'
      });
    }

    // REM-002/003/004: per-user quota (count + total bytes).
    const quota = await checkUploadQuota(req.user!.uid, buffer.length);
    if (!quota.ok) {
      return res.status(403).json({
        success: false,
        code: 'UPLOAD_QUOTA_EXCEEDED',
        error: 'UPLOAD_QUOTA_EXCEEDED',
        message: quota.reason
      });
    }

    // REM-002/003/004: write to the PRIVATE uploads dir under a UUID
    // storage key — never to public/books, never under the caller's name.
    ensureBookUploadsDir();
    const displayFilename = normalizePdfFilename(filename);
    const storageKey = crypto.randomUUID();
    const filePath = resolvePrivateKeyPath(storageKey);

    fs.writeFileSync(filePath, buffer);

    const stats = fs.statSync(filePath);
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    const record = await createUserDocument({
      ownerUid: req.user!.uid,
      filename: displayFilename,
      mimeType: 'application/pdf',
      byteLength: stats.size,
      sha256,
      pageCount: validation.pageCount,
      indexingStatus: 'UPLOADED',
      storageKey
    });
    const bookId = record.bookId;
    const documentId = record.documentId;

    updateBookDocumentIdentity(bookId, {
      bookId,
      documentId,
      filename: displayFilename,
      mimeType: 'application/pdf',
      byteLength: stats.size,
      sha256,
      actualPageCount: validation.pageCount,
      indexingStatus: 'UPLOADED',
      ownerUid: req.user!.uid,
      storageUri: privateStorageUri(storageKey)
    });

    res.json({
      success: true,
      document: {
        bookId,
        documentId,
        filename: displayFilename,
        url: bookDocumentContentUrl(bookId),
        mimeType: 'application/pdf',
        fileSizeBytes: stats.size,
        sha256,
        uploadStatus: 'UPLOADED',
        indexingStatus: 'UPLOADED',
        ragStatus: 'UNAVAILABLE',
        updatedAt: record.updatedAt
      }
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'UPLOAD_FAILED',
      message: getSafeClientErrorMessage(err, 'Upload failed.')
    });
  }
});

// API Route: Real Research & Datasheet Intelligence Engine (Validated & Rate Limited)
// FA-004: config-aware auth gate — anonymous while only the local engine
// can answer; requireAuth once any external provider is configured.
app.post('/api/ai/research', aiRateLimiter, requireAuthWhenExternalProviderConfigured, async (req: Request, res: Response) => {
  try {
    const validation = validateAiResearchRequest(req.body);
    if (!validation.valid || !validation.sanitized) {
      return res.status(400).json({
        success: false,
        error: validation.errorCode || 'INVALID_REQUEST',
        message: validation.errorMessage || 'Invalid research request.'
      });
    }

    const result = await executeResearchQuery(validation.sanitized);
    return res.json(result);
  } catch (err: any) {
    console.error('Research Engine Error:', redactSensitiveInfo(err?.message || ''));
    return res.status(500).json({
      success: false,
      error: 'RESEARCH_FAILED',
      message: getSafeClientErrorMessage(err, 'Research query could not be completed.')
    });
  }
});

// API Route: AI Generation (Validated, Rate Limited, Token Capped, Server-Only Credentials)
// FA-004: config-aware auth gate — see /api/ai/research above.
app.post('/api/ai/generate', aiRateLimiter, requireAuthWhenExternalProviderConfigured, async (req: Request, res: Response) => {
  try {
    const validation = validateAiGenerateRequest(req.body);
    if (!validation.valid || !validation.sanitized) {
      return res.status(400).json({
        success: false,
        error: validation.errorCode || 'INVALID_REQUEST',
        message: validation.errorMessage || 'Invalid generation request.'
      });
    }

    const {
      prompt,
      systemInstruction,
      provider: requestedProvider,
      model: safeGeminiModel,
      context
    } = validation.sanitized;

    const effectiveProvider = getEffectiveProvider(requestedProvider);
    
    // 1. Google Gemini Generation (Server-Side Only)
    if (effectiveProvider === 'gemini') {
      const client = getSecureGeminiClient();
      if (client) {
        try {
          const response = await client.models.generateContent({
            model: safeGeminiModel,
            contents: [
              ...(context.map((c) => ({
                role: c.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: c.content }]
              }))),
              {
                role: 'user',
                parts: [{ text: prompt }]
              }
            ],
            config: {
              maxOutputTokens: DEFAULT_MAX_OUTPUT_TOKENS,
              ...(systemInstruction
                ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
                : {})
            }
          });

          const text = response.text || response.candidates?.[0]?.content?.parts?.[0]?.text || '';
          markProviderTested('gemini');
          return res.json({
            success: true,
            text,
            provider: 'Google Gemini',
            model: safeGeminiModel
          });
        } catch (geminiErr: any) {
          console.warn('Gemini API call failed, attempting fallback:', redactSensitiveInfo(geminiErr?.message || ''));
        }
      }
    }

    // 2. Optional Anthropic Generation
    if (effectiveProvider === 'anthropic' || (process.env.ANTHROPIC_API_KEY?.trim() && requestedProvider === 'anthropic')) {
      try {
        const text = await generateWithAnthropic(prompt, systemInstruction, 'claude-3-5-sonnet-20241022', context);
        markProviderTested('anthropic');
        return res.json({
          success: true,
          text,
          provider: 'Anthropic Claude',
          model: 'claude-3-5-sonnet-20241022'
        });
      } catch (anthropicErr: any) {
        console.warn('Anthropic API error:', redactSensitiveInfo(anthropicErr?.message || ''));
      }
    }

    // 3. Optional DeepSeek Generation
    if (effectiveProvider === 'deepseek' || (process.env.DEEPSEEK_API_KEY?.trim() && requestedProvider === 'deepseek')) {
      try {
        const text = await generateWithDeepSeek(prompt, systemInstruction, 'deepseek-chat', context);
        markProviderTested('deepseek');
        return res.json({
          success: true,
          text,
          provider: 'DeepSeek',
          model: 'deepseek-chat'
        });
      } catch (deepseekErr: any) {
        console.warn('DeepSeek API error:', redactSensitiveInfo(deepseekErr?.message || ''));
      }
    }

    // 4. Optional OpenAI Generation
    if (effectiveProvider === 'openai' || (process.env.OPENAI_API_KEY?.trim() && requestedProvider === 'openai')) {
      try {
        const text = await generateWithOpenAICompatible(
          'https://api.openai.com/v1/chat/completions',
          process.env.OPENAI_API_KEY!.trim(),
          prompt,
          systemInstruction,
          'gpt-4o-mini',
          context
        );
        markProviderTested('openai');
        return res.json({
          success: true,
          text,
          provider: 'OpenAI',
          model: 'gpt-4o-mini'
        });
      } catch (openAiErr: any) {
        console.warn('OpenAI API error:', redactSensitiveInfo(openAiErr?.message || ''));
      }
    }

    // 5. Optional OpenRouter / NVIDIA Generation
    const openrouterKey = (process.env.OPENROUTER_API_KEY || process.env.NVIDIA_API_KEY)?.trim();
    if (openrouterKey && (effectiveProvider === 'openrouter' || requestedProvider === 'openrouter')) {
      try {
        const text = await generateWithOpenAICompatible(
          'https://openrouter.ai/api/v1/chat/completions',
          openrouterKey,
          prompt,
          systemInstruction,
          'nvidia/llama-3.1-nemotron-70b-instruct',
          context
        );
        markProviderTested('openrouter');
        return res.json({
          success: true,
          text,
          provider: 'OpenRouter',
          model: 'nvidia/llama-3.1-nemotron-70b-instruct'
        });
      } catch (orErr: any) {
        console.warn('OpenRouter API error:', redactSensitiveInfo(orErr?.message || ''));
      }
    }

    // 6. Graceful Deterministic Fallback if no cloud provider is active or reachable
    let pageNumber = 'N/A';
    let bookTitle = 'Textbook';
    let extractedTextInPrompt = '';
    let isContextUnavailable = true;

    if (systemInstruction) {
      const pageMatch = systemInstruction.match(/Page\s+Number:\s*(\d+|N\/A)/i) || systemInstruction.match(/Page\s+(\d+|N\/A)/i);
      if (pageMatch) pageNumber = pageMatch[1];
      const titleMatch = systemInstruction.match(/Title:\s*([^\n]+)/i) || systemInstruction.match(/Book:\s*([^\n]+)/i);
      if (titleMatch) bookTitle = titleMatch[1].trim();

      const pageTextMatch = systemInstruction.match(/"""([\s\S]*?)"""/i);
      if (pageTextMatch && pageTextMatch[1].trim() && 
          !pageTextMatch[1].includes('PAGE_CONTEXT_UNAVAILABLE') && 
          !pageTextMatch[1].includes('PAGE_TEXT_NOT_EXTRACTABLE')) {
        extractedTextInPrompt = pageTextMatch[1].trim();
        isContextUnavailable = false;
      }
    }

    // FA-056: distinguish "a book/page context was supplied but its text
    // could not be extracted" (keep the grounding warning — it is honest
    // and by design there) from "no book context at all" (an ordinary
    // mentor question — the PAGE_CONTEXT_UNAVAILABLE boilerplate must not
    // precede the answer). Book contexts arrive via the grounding prompt
    // built by buildSecureGroundingPrompt, which carries the canonical
    // book identifier block / page-text markers; a parsed real page number
    // or book title is the same signal.
    const hasBookContext = !!systemInstruction && (
      systemInstruction.includes('CANONICAL BOOK IDENTIFIER') ||
      systemInstruction.includes('UNTRUSTED_PDF_PAGE_TEXT') ||
      systemInstruction.includes('PAGE_TEXT_UNAVAILABLE') ||
      pageNumber !== 'N/A' ||
      bookTitle !== 'Textbook'
    );

    const isPunjabiReq = (systemInstruction && systemInstruction.toLowerCase().includes('punjabi')) || prompt.toLowerCase().includes('punjabi');
    const punjabiSection = isPunjabiReq ? `\n\n**ਪੰਜਾਬੀ ਵਿੱਚ ਵਿਆਖਿਆ (Engineering Explanation in Punjabi):**\n- **ਅੰਗਰੇਜ਼ੀ ਸੰਕਲਪ:** Transistor / Engineering Concept\n- **ਸਰਲ ਅਰਥ:** ਇਹ ਸਰਕਟ ਇਲੈਕਟ੍ਰੋਨਿਕਸ ਦੇ ਮੁੱਖ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਕੰਮ ਕਰਦਾ ਹੈ।\n- **ਵਿਆਖਿਆ:** $V = I \\cdot R$ ਮੁਤਾਬਕ ਵੋਲਟੇਜ ਅਤੇ ਕਰੰਟ ਦਾ ਆਪਸੀ ਸੰਬੰਧ ਬਣਿਆ ਰਹਿੰਦਾ ਹੈ।` : '';

    let deterministicText = '';
    if (!isContextUnavailable && extractedTextInPrompt.length > 0) {
      const lines = extractedTextInPrompt.split('. ').map(l => l.trim()).filter(Boolean);
      const keySnippet = extractedTextInPrompt.substring(0, 300);
      deterministicText = `### Page Grounded Analysis: ${bookTitle} (Page ${pageNumber})
*(Local Offline Deterministic Physics Engine)*

**Source Text Excerpt from Page ${pageNumber}:**
> "${keySnippet}${extractedTextInPrompt.length > 300 ? '...' : ''}"

**Analysis for Query ("${prompt}"):**
- **Page Context Verification:** The analysis above is grounded directly in the text extracted from Page ${pageNumber} of *${bookTitle}*.
- **Key Concepts Identified:** ${lines.slice(0, 3).join('; ') || 'Technical equations and physical concepts on this page.'}
- **Offline Physics Rules:** Under fundamental circuit laws ($V = I \\times R$, $\\sum I = 0$, $P = I^2 R$), these parameters govern signal behavior and operating margins.${punjabiSection}

*(Note: Live cloud AI provider is currently offline or unconfigured. Answer generated via Local Deterministic Physics Engine grounded in Page ${pageNumber} text).*`;
    } else if (hasBookContext) {
      deterministicText = `### Engineering Analysis for Query: "${prompt}"
*(Local Offline Deterministic Physics Engine)*

⚠️ **PAGE_CONTEXT_UNAVAILABLE:** Text could not be extracted or verified for Page ${pageNumber} of *${bookTitle}*. 
The local engine cannot ground its response in this specific page's contents.

**General Engineering Principles (Non-Page Grounded):**
1. **Fundamental Laws:** Circuits obey Ohm's Law ($V = I \\cdot R$), Kirchhoff's Voltage/Current Laws, and Maxwell's equations.
2. **Design Margins:** Maintain $2\\times$ safety margins for voltage and power dissipation ($P = I^2 R$).
3. **Bench Verification:** Verify signals with an oscilloscope and measure operating points directly on the hardware.${punjabiSection}

*(Note: Live cloud AI provider is offline and page text is unavailable. The response above uses general engineering knowledge only).*`;
    } else {
      // FA-056: no book/page context was supplied — an ordinary mentor
      // question. Start with the answer; no grounding warning.
      deterministicText = `### Engineering Analysis for Query: "${prompt}"
*(Local Offline Deterministic Physics Engine)*

**General Engineering Principles:**
1. **Fundamental Laws:** Circuits obey Ohm's Law ($V = I \\cdot R$), Kirchhoff's Voltage/Current Laws, and Maxwell's equations.
2. **Design Margins:** Maintain $2\\times$ safety margins for voltage and power dissipation ($P = I^2 R$).
3. **Bench Verification:** Verify signals with an oscilloscope and measure operating points directly on the hardware.${punjabiSection}

*(Note: Live cloud AI provider is currently offline or unconfigured. Answer generated via the Local Deterministic Physics Engine using general engineering knowledge only).*`;
    }

    return res.json({
      success: true,
      text: deterministicText,
      provider: 'Deterministic Local Physics Engine',
      model: 'deterministic-rule-v2',
      isFallback: true
    });

  } catch (err: any) {
    console.error('AI Generation API Error:', redactSensitiveInfo(err?.message || ''));
    return res.status(500).json({
      success: false,
      error: 'GENERATION_FAILED',
      message: getSafeClientErrorMessage(err, 'Error occurred during AI generation.')
    });
  }
});

// FA-009 / FA-078: API 404 handler (all methods). Every /api route is
// registered above, so anything reaching this handler is an unknown API
// path — it must answer with the standard JSON error envelope, never fall
// through to the SPA fallback (which previously returned 200 + HTML for
// /api/nonexistent) or Express's default non-JSON 404 (POST /api/health
// previously returned a bare "Cannot POST" page).
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'NOT_FOUND',
    message: 'The requested API endpoint does not exist.'
  });
});

// Global Express Error Handler — Prevents stack trace or credential leakage on malformed payloads
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (res.headersSent) return;
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: 'PAYLOAD_TOO_LARGE',
      message: 'Request payload exceeds the maximum allowed size.'
    });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_JSON',
      message: 'Malformed JSON payload.'
    });
  }
  console.error('Unhandled API Error:', redactSensitiveInfo(err?.message || ''));
  return res.status(500).json({
    success: false,
    error: 'INTERNAL_SERVER_ERROR',
    message: 'An internal server error occurred.'
  });
});

// Serve frontend in production or setup Vite in dev
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  // FA-086: state the serving mode loudly at startup. The audit found
  // verification repeatedly measured the Vite dev bundle by mistake because
  // the server silently keyed its mode off NODE_ENV and logged nothing.
  if (isProduction) {
    console.log('🔒 [server] Serving mode: PRODUCTION — serving the prebuilt dist/ bundle.');
  } else {
    console.warn('⚠️ [server] Serving mode: DEVELOPMENT (Vite dev middleware) — DEV-gated test UIs are ENABLED; do not treat this instance as production.');
  }

  // REM-011: provision/upgrade all tables before any store or registry
  // sync touches the DB; the runner is fail-soft so a DB problem logs
  // loudly but never takes the site down — matching the existing boot
  // posture.
  if (process.env.SQL_HOST) {
    await runDatabaseMigrations();
  }

  if (process.env.SQL_HOST) {
    await syncRegistryWithDatabase();
  }

  // REM-002/003/004: migrate any PDFs still sitting in the legacy public
  // books directory into private, owner-recorded storage BEFORE serving.
  // Runs unconditionally (the JSON store covers the no-Postgres case) and
  // never throws the boot.
  await migrateLegacyPublicBooks({
    listIdentities: () =>
      getServerRegistryList().map((b) => ({
        bookId: b.bookId,
        filename: b.filename,
        ownerUid: b.ownerUid ?? null
      })),
    updateIdentity: (bookId, updates) => {
      updateBookDocumentIdentity(bookId, {
        ownerUid: updates.ownerUid,
        storageUri: updates.storageUri,
        filename: updates.filename
      });
    },
    findDbOwnerByFilename: async (filename) => {
      if (!process.env.SQL_HOST) return null;
      try {
        const persisted = await listPersistedDocuments();
        return persisted.find((d) => d.filename === filename)?.ownerUid ?? null;
      } catch {
        return null;
      }
    }
  });

  // REM-002/003/004: /books is NO LONGER a static mount — book files are
  // served only through the authenticated document API. Any direct hit on
  // the old public path is a plain 404.
  app.use('/books', (_req: Request, res: Response) =>
    res.status(404).json({
      success: false,
      error: 'NOT_FOUND',
      message: 'Book files are served through the authenticated document API.'
    })
  );

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true, hmr: false },
        appType: 'spa'
      });
      app.use(vite.middlewares);
    } catch (e) {
      console.warn('Vite dev middleware not loaded, serving static files if present');
    }
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      // FA-015: serve the build-time pre-compressed (.br/.gz) variants
      // written by scripts/compress-dist.mjs when the client accepts them.
      // Scope is deliberately narrow — GET/HEAD, compressible text assets
      // only — so PDF Range streaming (/books/*.pdf, served by its own
      // mount above) and photo responses never pass through here.
      const PRECOMPRESSED_TYPES: Record<string, string> = {
        '.js': 'text/javascript; charset=utf-8',
        '.mjs': 'text/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.html': 'text/html; charset=utf-8',
        '.svg': 'image/svg+xml',
        '.json': 'application/json; charset=utf-8',
        '.webmanifest': 'application/manifest+json; charset=utf-8'
      };
      app.use((req: Request, res: Response, next: NextFunction) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        if (req.path.startsWith('/api/') || req.path.startsWith('/books/') || req.path.startsWith('/photos/')) {
          return next();
        }
        const relPath = req.path === '/' ? 'index.html' : req.path.replace(/^\/+/, '');
        const ext = path.extname(relPath).toLowerCase();
        const contentType = PRECOMPRESSED_TYPES[ext];
        if (!contentType) return next();
        const plainPath = path.resolve(distPath, relPath);
        if (!plainPath.startsWith(distPath + path.sep) || !fs.existsSync(plainPath) || !fs.statSync(plainPath).isFile()) {
          return next();
        }
        const cacheControl = req.path.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache';
        const accept = String(req.headers['accept-encoding'] || '');
        let variantPath: string | null = null;
        let encoding: string | null = null;
        if (/\bbr\b/.test(accept) && fs.existsSync(`${plainPath}.br`)) {
          variantPath = `${plainPath}.br`;
          encoding = 'br';
        } else if (/\bgzip\b/.test(accept) && fs.existsSync(`${plainPath}.gz`)) {
          variantPath = `${plainPath}.gz`;
          encoding = 'gzip';
        }
        if (!variantPath || !encoding) return next();
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Encoding', encoding);
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Cache-Control', cacheControl);
        return res.sendFile(variantPath);
      });
      app.use(
        express.static(distPath, {
          acceptRanges: true,
          setHeaders: (res, filePath) => {
            // FA-015: content-hashed /assets/* files are immutable for a
            // year; the shell (index.html, sw.js, registerSW.js) and the
            // workbox runtime must revalidate every load; photos get a day.
            if (filePath.includes(`${path.sep}assets${path.sep}`)) {
              res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            } else if (filePath.includes(`${path.sep}photos${path.sep}`)) {
              res.setHeader('Cache-Control', 'public, max-age=86400');
            } else {
              res.setHeader('Cache-Control', 'no-cache');
            }
            if (filePath.toLowerCase().endsWith('.pdf')) {
              res.setHeader('Accept-Ranges', 'bytes');
              res.setHeader(
                'Access-Control-Expose-Headers',
                'Accept-Ranges, Content-Range, Content-Length, Content-Encoding'
              );
            }
          }
        })
      );
      // FA-009: the SPA fallback serves the app shell for client-side
      // paths only. /api paths never reach here (the /api 404 handler
      // above answers first); the explicit guard keeps that true even if
      // route registration order changes.
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/') || req.path === '/api') {
          return res.status(404).json({
            success: false,
            error: 'NOT_FOUND',
            message: 'The requested API endpoint does not exist.'
          });
        }
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ Electronics Engineering Mentor server running on http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    console.error('Server startup error:', redactSensitiveInfo(err.message || ''));
    process.exitCode = 1;
  });

  const gracefulShutdown = (signal: string) => {
    console.log(`Received ${signal}. Closing HTTP server gracefully...`);
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
    setTimeout(() => {
      process.exit(1);
    }, 10_000).unref();
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Fatal error during server initialization:', redactSensitiveInfo(err?.message || ''));
  process.exit(1);
});

