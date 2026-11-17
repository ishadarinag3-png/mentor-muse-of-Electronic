import React, { useState, useRef } from 'react';
import { BookMetadata } from '../../lib/books/types';
import { 
  AlertTriangle, 
  Upload, 
  FileText, 
  CheckCircle, 
  RefreshCw, 
  X, 
  Loader2, 
  ShieldAlert, 
  BookOpen,
  FileCheck,
  Info
} from 'lucide-react';
import { attachBookPDF } from '../../lib/books/bookRegistry';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';

interface BookDiagnosticModalProps {
  book: BookMetadata;
  isOpen: boolean;
  onClose: () => void;
  onAttachPdf: (file: File) => void;
  onSync: () => void;
  onOpenBook?: (bookId: string, page?: number) => void;
  onOpenSuiteModal?: () => void;
}

export const BookDiagnosticModal: React.FC<BookDiagnosticModalProps> = ({
  book,
  isOpen,
  onClose,
  onAttachPdf,
  onSync,
  onOpenBook,
  onOpenSuiteModal
}) => {
  if (!isOpen) return null;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAttaching, setIsAttaching] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [progressPct, setProgressPct] = useState(0);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [attachedSuccess, setAttachedSuccess] = useState<{
    sha256: string;
    actualPageCount: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = async (file: File) => {
    setAttachError(null);
    setAttachedSuccess(null);
    setIsAttaching(true);
    setProgressMsg('Initializing PDF verification...');
    setProgressPct(5);

    try {
      const bookId = book.bookId || book.id || '';
      const result = await attachBookPDF(
        bookId,
        file,
        BOOKS_LIBRARY,
        (msg, pct) => {
          setProgressMsg(msg);
          setProgressPct(pct);
        }
      );

      if (result.success && result.sha256) {
        setAttachedSuccess({
          sha256: result.sha256,
          actualPageCount: result.actualPageCount || book.totalPages || 1
        });
        onAttachPdf(file);
      } else {
        setAttachError(result.errorMessage || 'Failed to attach PDF file.');
      }
    } catch (err: any) {
      setAttachError(err.message || 'An unexpected error occurred during attachment.');
    } finally {
      setIsAttaching(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const bookKey = book.bookId || book.id || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-2xl w-full shadow-2xl text-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-amber-950/40 border-b border-amber-500/30 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-amber-200">
                Document Availability Diagnostic & Recovery
              </h3>
              <div className="flex items-center gap-2 text-xs text-amber-400/90 font-mono">
                <span>Code: PDF_RESOURCE_UNAVAILABLE</span>
                <span>•</span>
                <span>State: ATTACH_REQUIRED</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Status Message */}
          <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-4 text-amber-100 text-xs sm:text-sm space-y-1.5">
            <p className="font-semibold text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Physical PDF Binary Required for Page-by-Page Reading</span>
            </p>
            <p className="text-amber-300/80 leading-relaxed text-xs">
              The catalog record for <span className="font-semibold text-white">"{book.title}"</span> is registered in the engineering syllabus, but the underlying PDF binary stream is not pre-bundled. To ensure mathematical accuracy and authentic circuit schematics, please attach your PDF copy below.
            </p>
          </div>

          {/* Technical Diagnostics Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono space-y-2">
            <div className="text-slate-400 font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-between">
              <span>Synchronized Identity State</span>
              <span className="text-[11px] text-cyan-400 font-mono">Registry Reconciled</span>
            </div>
            <div className="grid grid-cols-3 gap-1 border-b border-slate-800/80 pb-1.5">
              <span className="text-slate-500">Book ID:</span>
              <span className="col-span-2 text-cyan-400 font-semibold">{book.bookId || book.id}</span>
            </div>
            <div className="grid grid-cols-3 gap-1 border-b border-slate-800/80 pb-1.5">
              <span className="text-slate-500">Storage Identifier:</span>
              <span className="col-span-2 text-emerald-400">{book.storageIdentifier || `doc_${book.bookId}`}</span>
            </div>
            <div className="grid grid-cols-3 gap-1 border-b border-slate-800/80 pb-1.5">
              <span className="text-slate-500">Expected File:</span>
              <span className="col-span-2 text-slate-300">{book.filename || `${book.bookId}.pdf`}</span>
            </div>
            <div className="grid grid-cols-3 gap-1 border-b border-slate-800/80 pb-1.5">
              <span className="text-slate-500">Server PDF Stream:</span>
              <span className="col-span-2 text-amber-400">{book.pdfUrl || `/books/${book.filename}`} (404 / Missing on disk)</span>
            </div>
            <div className="grid grid-cols-3 gap-1 border-b border-slate-800/80 pb-1.5">
              <span className="text-slate-500">IndexedDB Storage:</span>
              <span className={`col-span-2 font-bold ${attachedSuccess || book.hasLocalPdf ? 'text-emerald-400' : 'text-rose-400'}`}>
                {attachedSuccess || book.hasLocalPdf ? 'VERIFIED STORED (Local Browser)' : 'NOT FOUND IN BROWSER'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1 border-b border-slate-800/80 pb-1.5">
              <span className="text-slate-500">RAG File Search:</span>
              <span className="col-span-2 text-indigo-400 font-semibold">{book.ragAvailabilityStatus || 'NOT_INDEXED'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500">Reader Availability:</span>
              <span className={`col-span-2 font-bold ${attachedSuccess || book.hasLocalPdf ? 'text-emerald-400' : 'text-amber-400'}`}>
                {attachedSuccess || book.hasLocalPdf ? 'LOCAL_ONLY (Ready to Read)' : 'ATTACH_REQUIRED'}
              </span>
            </div>
          </div>

          {/* Attached Success State */}
          {attachedSuccess && (
            <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-4 text-emerald-100 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-300 text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span>PDF Successfully Verified & Attached!</span>
              </div>
              <p className="text-emerald-200/80 leading-relaxed font-mono text-[11px]">
                SHA-256: {attachedSuccess.sha256.slice(0, 16)}... | Total Pages: {attachedSuccess.actualPageCount}
              </p>
              <div className="pt-2 flex gap-3">
                {onOpenBook && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenBook(bookKey, 1);
                    }}
                    className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-on-accent font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-600/20"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Open in Reader Now</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Error Banner */}
          {attachError && (
            <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-3.5 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-300">Attachment Error: </strong>
                <span>{attachError}</span>
              </div>
            </div>
          )}

          {/* Drag & Drop / Upload Zone */}
          {!attachedSuccess && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                isDragging
                  ? 'border-cyan-400 bg-cyan-950/30'
                  : 'border-slate-700 bg-slate-950/40 hover:border-slate-600'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="application/pdf"
                className="hidden"
              />

              {isAttaching ? (
                <div className="space-y-3 py-2">
                  <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
                  <div className="text-xs font-semibold text-cyan-300">{progressMsg}</div>
                  <div className="w-full max-w-xs bg-slate-800 h-2 rounded-full mx-auto overflow-hidden">
                    <div
                      className="bg-cyan-500 h-full transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">{progressPct}% Complete</div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 mx-auto">
                    <Upload className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white">
                      Drag and drop your PDF here, or click to browse
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Supports valid PDF documents up to 100 MB. Validates %PDF- header and SHA-256.
                    </p>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-on-accent font-bold text-xs rounded-xl inline-flex items-center gap-2 transition-all shadow-md shadow-indigo-600/20"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Select PDF from Computer</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Secondary Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            {onOpenSuiteModal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenSuiteModal();
                }}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <FileCheck className="w-4 h-4" />
                <span>Run Phase 5A Sync Diagnostics</span>
              </button>
            )}

            <button
              onClick={onSync}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-cyan-400" />
              <span>Re-sync Document Catalog</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
