import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, GraduationCap, Loader2, RefreshCw } from 'lucide-react';
import { fetchVerifyCertificate } from './paidApi';

// Public certificate verification page (route /verify/<id> in App.tsx).
// No sign-in: the endpoint is public and returns only the name, course
// title and issue date printed on the certificate itself.

type VerifyState =
  | { kind: 'loading' }
  | {
      kind: 'ok';
      view: { displayName: string; courseTitle: string; issuedDate: string };
      disclaimer: string;
    }
  | { kind: 'not-found' }
  | { kind: 'error'; message: string };

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatIssuedDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return iso;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export const VerifyCertificatePage: React.FC<{ verifyId: string }> = ({ verifyId }) => {
  const [state, setState] = useState<VerifyState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async () => {
    setState({ kind: 'loading' });
    const result = await fetchVerifyCertificate(verifyId);
    if (result.kind === 'ok') {
      setState({ kind: 'ok', view: result.view, disclaimer: result.disclaimer });
    } else if (result.kind === 'not-found') {
      setState({ kind: 'not-found' });
    } else {
      setState({ kind: 'error', message: result.message });
    }
  }, [verifyId]);

  useEffect(() => {
    void load();
  }, [load, attempt]);

  return (
    <div data-testid="verify-page" className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-6">
      {state.kind === 'loading' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <Loader2 className="w-8 h-8 text-amber-400 mx-auto animate-spin" />
          <p className="text-sm text-slate-300">Checking this certificate…</p>
        </div>
      )}

      {state.kind === 'ok' && (
        <div
          data-testid="verify-found"
          className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-10 text-center space-y-4 shadow-sm"
        >
          <GraduationCap className="w-10 h-10 text-emerald-400 mx-auto" />
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
            Certificate verified
          </h1>
          <p className="text-xl sm:text-2xl font-bold text-white">{state.view.displayName}</p>
          <p className="text-sm sm:text-base text-slate-300">{state.view.courseTitle}</p>
          <p className="text-sm text-slate-300">Issued {formatIssuedDate(state.view.issuedDate)}</p>
          <p className="text-sm text-slate-400">Verify ID: {verifyId}</p>
          {state.disclaimer && (
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{state.disclaimer}</p>
          )}
          <p className="text-sm text-slate-300 leading-relaxed max-w-xl mx-auto">
            This page confirms that a certificate with this ID was issued by Electronics
            Engineering Mentor.
          </p>
        </div>
      )}

      {state.kind === 'not-found' && (
        <div
          data-testid="verify-not-found"
          className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-10 text-center space-y-4 shadow-sm"
        >
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
            No certificate found with this ID
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto">
            Check the ID on the certificate for typing mistakes — IDs look like EEM-XXXXXXXX and
            never contain 0, 1, I, L or O.
          </p>
        </div>
      )}

      {state.kind === 'error' && (
        <div className="bg-slate-900 border border-red-500/30 rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
          <h1 className="text-2xl font-bold font-serif text-white">Could not check this certificate</h1>
          <p className="text-sm text-slate-300 max-w-md mx-auto">{state.message}</p>
          <button
            type="button"
            onClick={() => setAttempt((a) => a + 1)}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <p className="text-center">
        <a
          href="/"
          className="text-sm font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
        >
          Go to Electronics Engineering Mentor
        </a>
      </p>
    </div>
  );
};

export default VerifyCertificatePage;
