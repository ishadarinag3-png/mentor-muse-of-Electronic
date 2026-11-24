import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Download,
  GraduationCap,
  Loader2,
  Lock,
  LogIn,
} from 'lucide-react';
import { getAuthIdToken, type User } from '../../lib/firebase';
import {
  fetchCertificatePdf,
  issueCertificateRequest,
  type PaidCertificateStatus,
} from './paidApi';

// Certificate panel for the paid course tab. All progress state comes from
// the server (GET /api/paid/certificate) via the parent section; this panel
// only renders it and handles issuing + the PDF download.

export const PaidCertificatePanel: React.FC<{
  currentUser: User | null;
  entitled: boolean;
  onSignIn: () => void;
  status: PaidCertificateStatus | null;
  onRefreshStatus: () => void;
}> = ({ currentUser, entitled, onSignIn, status, onRefreshStatus }) => {
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [issueBusy, setIssueBusy] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // Prefill the issue form with the signed-in name until the learner edits it.
  useEffect(() => {
    if (!nameTouched) {
      setName(currentUser?.displayName ?? '');
    }
  }, [currentUser, nameTouched]);

  const downloadPdf = async () => {
    if (!status?.issued) return;
    setPdfError(null);
    setPdfBusy(true);
    try {
      const token = await getAuthIdToken();
      if (!token) throw new Error('Please sign in again to download your certificate PDF.');
      const blob = await fetchCertificatePdf(token);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `eem-certificate-${status.issued.verifyId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : 'Failed to download the certificate PDF.'
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const issueCertificate = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setIssueError('Please enter the name to print on the certificate.');
      return;
    }
    setIssueError(null);
    setIssueBusy(true);
    try {
      const token = await getAuthIdToken();
      if (!token) throw new Error('Please sign in again to issue your certificate.');
      await issueCertificateRequest(token, trimmed);
      onRefreshStatus();
    } catch (err) {
      setIssueError(err instanceof Error ? err.message : 'Failed to issue the certificate.');
    } finally {
      setIssueBusy(false);
    }
  };

  const checklistRow = (
    testId: string,
    done: boolean,
    label: React.ReactNode
  ) => (
    <li
      data-testid={testId}
      className="flex items-start gap-3 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3"
    >
      {done ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
      ) : (
        <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
      )}
      <span className="text-sm text-slate-200 leading-relaxed">{label}</span>
    </li>
  );

  return (
    <section data-testid="paid-certificate-section" className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg sm:text-xl font-bold font-serif text-white inline-flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-amber-400" />
            Certificate of completion
          </h2>
          {!currentUser && (
            <span
              data-testid="paid-certificate-lock"
              className="shrink-0 px-2.5 py-1 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300 inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              Locked
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          {status?.disclaimer ?? 'Certificate of completion — not an accredited qualification'}
        </p>

        {!currentUser ? (
          <div className="space-y-3">
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              The certificate is earned by completing all lessons, a capstone project lesson and
              a mock-test pass, and is issued to enrolled learners. Sign in to see your progress.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in</span>
            </button>
          </div>
        ) : status === null ? (
          <p className="text-sm text-slate-400 leading-relaxed">
            Progress could not be loaded — reopen this tab to retry.
          </p>
        ) : (
          <div className="space-y-4">
            <ul className="space-y-2">
              {checklistRow(
                'cert-row-lessons',
                status.completedCount >= status.totalLessons && status.totalLessons > 0,
                <>
                  Lessons complete — {status.completedCount} of {status.totalLessons}
                </>
              )}
              {checklistRow(
                'cert-row-capstone',
                status.capstoneCompleted,
                <>
                  Capstone project lesson complete{' '}
                  <span className="text-slate-400">
                    (either of the two capstone lessons counts)
                  </span>
                </>
              )}
              {checklistRow(
                'cert-row-mock',
                status.mockPass,
                <>Mock test passed (at or above the pass mark)</>
              )}
            </ul>

            {!entitled && (
              <p className="text-sm text-slate-400 leading-relaxed">
                Progress is recorded on this account once you are enrolled in the course.
              </p>
            )}

            {status.issued ? (
              <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-2xl p-5 sm:p-6 space-y-3">
                <p className="text-base sm:text-lg font-bold text-emerald-300 inline-flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Your certificate has been issued</span>
                </p>
                <div className="space-y-1 text-sm sm:text-base text-slate-200">
                  <p className="font-bold text-white">{status.issued.displayName}</p>
                  <p>{status.issued.courseTitle}</p>
                  <p className="text-slate-300">Issued {status.issued.issuedDate}</p>
                  <p data-testid="cert-verify-id" className="text-slate-300">
                    Verify ID: {status.issued.verifyId}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    data-testid="cert-download-pdf"
                    onClick={downloadPdf}
                    disabled={pdfBusy}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {pdfBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>{pdfBusy ? 'Preparing PDF…' : 'Download certificate PDF'}</span>
                  </button>
                  <a
                    data-testid="cert-verify-link"
                    href={`/verify/${status.issued.verifyId}`}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Open the public verify page</span>
                  </a>
                </div>
                {pdfError && (
                  <p className="text-sm text-red-300 inline-flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{pdfError}</span>
                  </p>
                )}
              </div>
            ) : status.eligible ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <label
                    htmlFor="cert-name-input"
                    className="block text-sm font-bold text-slate-200"
                  >
                    Name on the certificate
                  </label>
                  <input
                    id="cert-name-input"
                    data-testid="cert-name-input"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setNameTouched(true);
                      setName(e.target.value);
                    }}
                    className="w-full px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Check the spelling — the name is printed exactly as entered and cannot be
                    changed after issue.
                  </p>
                </div>
                {issueError && (
                  <p className="text-sm text-red-300 inline-flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{issueError}</span>
                  </p>
                )}
                <button
                  type="button"
                  data-testid="cert-issue-button"
                  onClick={issueCertificate}
                  disabled={issueBusy}
                  className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  {issueBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <GraduationCap className="w-4 h-4" />
                  )}
                  <span>{issueBusy ? 'Issuing…' : 'Issue my certificate'}</span>
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-400 leading-relaxed">
                Your certificate unlocks when all three rows above are complete.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default PaidCertificatePanel;
