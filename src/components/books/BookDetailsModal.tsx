import React, { useRef } from 'react';
import { BookMetadata } from '../../lib/books/types';
import { getBookTruthReport } from '../../lib/books/sourceTruthLayer';
import { 
  BookOpen, 
  FileText, 
  Bot, 
  Database, 
  CheckCircle, 
  X, 
  Upload, 
  RefreshCw, 
  AlertTriangle,
  Layers,
  HardDrive,
  Info,
  Calendar,
  Hash,
  List,
  ArrowLeft
} from 'lucide-react';

interface BookDetailsModalProps {
  book: BookMetadata;
  isOpen: boolean;
  onClose: () => void;
  onOpenBook: (book: BookMetadata) => void;
  onAskAI: (book: BookMetadata) => void;
  onAttachPdf: (book: BookMetadata, file: File) => void;
  onSync: () => void;
}

export const BookDetailsModal: React.FC<BookDetailsModalProps> = ({
  book,
  isOpen,
  onClose,
  onOpenBook,
  onAskAI,
  onAttachPdf,
  onSync
}) => {
  if (!isOpen) return null;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAttachPdf(book, file);
    }
  };

  const formattedSize = book.fileSizeBytes
    ? `${(book.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB`
    : 'Unknown Size';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-xl max-w-3xl w-full shadow-2xl text-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <button
              onClick={onClose}
              className="mt-0.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
              title="Back to Library"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
              <span>Back</span>
            </button>
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg mt-0.5 hidden sm:block">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block px-2 py-0.5 bg-slate-800 text-indigo-400 font-mono text-[11px] rounded uppercase font-semibold mb-1">
                {book.category}
              </span>
              <h2 className="text-xl font-bold text-white leading-tight">{book.title}</h2>
              <p className="text-sm text-slate-400">{book.author} — <span className="text-slate-300">{book.edition}</span></p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {/* Status Badges Grid */}
          {(() => {
            const truthReport = getBookTruthReport(book.bookId || book.id || '');
            return (
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Live System Evidence Truth</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {/* PDF Status */}
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <span className="text-[11px] text-slate-400 font-medium block mb-1">PDF BINARY STATUS</span>
                    <span className={`inline-flex items-center gap-1.5 font-medium text-xs px-2 py-0.5 rounded-full ${
                      truthReport.pdfStatus === 'AVAILABLE' 
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      <FileText className="w-3 h-3" />
                      {truthReport.pdfStatus === 'AVAILABLE' ? 'PDF BYTES VERIFIED' : 'UNAVAILABLE'}
                    </span>
                  </div>

                  {/* RAG Status */}
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <span className="text-[11px] text-slate-400 font-medium block mb-1">RAG STORE STATUS</span>
                    <span className={`inline-flex items-center gap-1.5 font-medium text-xs px-2 py-0.5 rounded-full ${
                      truthReport.ragStatus === 'VERIFIED'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}>
                      <Database className="w-3 h-3" />
                      {truthReport.ragStatus === 'VERIFIED' ? 'RAG INDEXED' : 'UNAVAILABLE'}
                    </span>
                  </div>

                  {/* Reader Status */}
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <span className="text-[11px] text-slate-400 font-medium block mb-1">READER STATUS</span>
                    <span className={`inline-flex items-center gap-1.5 font-medium text-xs px-2 py-0.5 rounded-full ${
                      truthReport.readerStatus === 'AVAILABLE'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}>
                      <Bot className="w-3 h-3" />
                      {truthReport.readerStatus === 'AVAILABLE' ? 'CANVAS READY' : 'UNAVAILABLE'}
                    </span>
                  </div>

                  {/* Citation Status */}
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <span className="text-[11px] text-slate-400 font-medium block mb-1">DOCUMENT TYPE</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      {truthReport.documentType}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Description */}
          <div className="bg-slate-950/50 border border-slate-800/80 rounded-lg p-4">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Book Summary</h4>
            <p className="text-slate-300 leading-relaxed text-sm">{book.description}</p>
          </div>

          {/* System & Storage Identifiers */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-2">
            <h4 className="text-xs font-sans font-semibold text-slate-400 uppercase tracking-wider mb-2">Technical Registry Identifiers</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <div>
                <span className="text-slate-500 block">Book ID:</span>
                <span className="text-cyan-400 font-semibold">{book.id}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Storage ID:</span>
                <span className="text-emerald-400 font-semibold">{book.storageIdentifier}</span>
              </div>
              <div>
                <span className="text-slate-500 block">File Search Store ID:</span>
                <span className="text-indigo-400 font-semibold">{book.fileSearchStoreId || 'None (Unindexed)'}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
              <div>
                <span className="text-slate-500 block">Filename:</span>
                <span className="text-slate-200">{book.filename}</span>
              </div>
              <div>
                <span className="text-slate-500 block">File Size:</span>
                <span className="text-slate-200">{formattedSize}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Pages:</span>
                <span className="text-slate-200">{book.totalPages} Pages</span>
              </div>
            </div>

            {book.sha256 && (
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-slate-500 block">SHA-256 Fingerprint:</span>
                <span className="text-cyan-300 font-mono text-[11px] break-all">{book.sha256}</span>
              </div>
            )}
          </div>

          {/* Table of Contents / Chapters */}
          {book.chapters && book.chapters.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <List className="w-4 h-4 text-indigo-400" />
                Table of Contents ({book.chapters.length} Chapters)
              </h4>
              <div className="bg-slate-950 border border-slate-800 rounded-lg divide-y divide-slate-800/60 max-h-48 overflow-y-auto">
                {book.chapters.map((ch, idx) => (
                  <div key={ch.id || idx} className="p-3 flex items-center justify-between hover:bg-slate-900/50 transition-colors">
                    <span className="text-slate-200 font-medium text-xs">{ch.title}</span>
                    <span className="text-xs font-mono text-indigo-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      pp. {ch.startPage} - {ch.endPage}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-950 px-6 py-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="application/pdf"
            className="hidden"
          />

          <div className="flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-2 border border-slate-700 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              Attach Local PDF
            </button>

            <button
              onClick={onSync}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-2 border border-slate-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
              Re-sync
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                onClose();
                onAskAI(book);
              }}
              className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors"
            >
              <Bot className="w-4 h-4" />
              Ask AI
            </button>

            <button
              onClick={() => {
                onClose();
                onOpenBook(book);
              }}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-on-accent rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-indigo-600/20"
            >
              <BookOpen className="w-4 h-4" />
              Open Book
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
