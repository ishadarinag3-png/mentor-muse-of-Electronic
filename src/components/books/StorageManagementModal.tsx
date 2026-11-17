import React, { useEffect, useState } from 'react';
import { HardDrive, X, CheckCircle2, Trash2, Database, ShieldCheck, DownloadCloud, Activity, Wifi, WifiOff, Cpu } from 'lucide-react';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';
import { getAllLocalBooks, deleteLocalBook, LocalBookRecord } from '../../lib/offline/offlineStorage';
import { idbGetAll, STORES } from '../../lib/offline/idb';
import { useNetwork } from '../common/NetworkProvider';
import { fetchProviderHealth } from '../../lib/ai/aiClient';
import { useModalFocus } from '../../lib/useModalFocus';

interface StorageManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearCache?: () => void;
}

export const StorageManagementModal: React.FC<StorageManagementModalProps> = ({
  isOpen,
  onClose,
  onClearCache
}) => {
  // FA-014: shared modal focus (also gives this modal its first Esc handler).
  const dialogRef = useModalFocus<HTMLDivElement>(isOpen, onClose);
  const [localBooks, setLocalBooks] = useState<LocalBookRecord[]>([]);
  const [lessonCount, setLessonCount] = useState(0);
  const [noteCount, setNoteCount] = useState(0);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const { status: networkStatus } = useNetwork();
  const [aiProvider, setAiProvider] = useState<string>('Loading...');

  useEffect(() => {
    if (isOpen) {
      loadStats();
      checkAiStatus();
    }
  }, [isOpen, networkStatus]);

  const checkAiStatus = async () => {
    if (networkStatus === 'OFFLINE') {
      setAiProvider('Offline Local (Deterministic Engine)');
      return;
    }
    const health = await fetchProviderHealth();
    if (health) {
      const active = health.providers.find(p => p.id === health.activeProvider);
      setAiProvider(active ? active.name : 'Unknown / Offline');
    } else {
      setAiProvider('Offline Local (Deterministic Engine)');
    }
  };

  const loadStats = async () => {
    try {
      const books = await getAllLocalBooks();
      setLocalBooks(books);
      
      const lessons = await idbGetAll(STORES.LESSON_CACHE);
      setLessonCount(lessons.length);
      
      const notes = await idbGetAll(STORES.NOTES);
      setNoteCount(notes.length);
      
      const bookmarks = await idbGetAll(STORES.BOOKMARKS);
      setBookmarkCount(bookmarks.length);
    } catch (e) {
      console.warn("Error loading offline stats:", e);
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    if (confirm('Are you sure you want to delete this offline copy? Progress and notes will be preserved.')) {
      await deleteLocalBook(bookId);
      await loadStats();
    }
  };

  if (!isOpen) return null;

  const totalBytes = localBooks.reduce((acc, b) => acc + (b.byteLength || 0), 0);
  const totalMB = (totalBytes / (1024 * 1024)).toFixed(1);

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Storage Management"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Storage Management</h2>
              <p className="text-xs text-slate-400">Offline Books, Cached Lessons, Notes & Bookmarks</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close Storage Management" className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Storage Summary Cards */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* Diagnostic Panel */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-xl p-4 shadow-inner space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-500" />
              Technical Diagnostics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 flex items-center gap-2 text-xs">
                  {networkStatus === 'OFFLINE' ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
                  Network Status
                </span>
                <span className={`font-mono font-bold text-xs ${networkStatus === 'OFFLINE' ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {networkStatus}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 flex items-center gap-2 text-xs">
                  <Cpu className="w-3.5 h-3.5" />
                  Active AI Engine
                </span>
                <span className="font-mono font-bold text-indigo-300 truncate max-w-[120px] text-xs" title={aiProvider}>
                  {aiProvider}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 flex items-center gap-2 text-xs">
                  <Database className="w-3.5 h-3.5" />
                  PDF.js Worker
                </span>
                <span className="font-mono font-bold text-emerald-400 text-xs">
                  local (bundled)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 flex items-center gap-2 text-xs">
                  <HardDrive className="w-3.5 h-3.5" />
                  IndexedDB Size
                </span>
                <span className="font-mono font-bold text-amber-400 text-xs">
                  {totalMB} MB
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Total Book Storage</span>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{totalMB} MB</div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Offline Books</span>
              <div className="text-2xl font-bold text-white mt-1">{localBooks.length}</div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Cached Lessons</span>
              <div className="text-2xl font-bold text-indigo-400 mt-1">{lessonCount}</div>
            </div>
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Notes / Bookmarks</span>
              <div className="text-2xl font-bold text-amber-400 mt-1">{noteCount} / {bookmarkCount}</div>
            </div>
          </div>

          {/* Table of Books & Status */}
          <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 text-xs font-semibold text-slate-400 grid grid-cols-12">
              <span className="col-span-6">Offline Books</span>
              <span className="col-span-2">Size</span>
              <span className="col-span-2">Status</span>
              <span className="col-span-2 text-right">Actions</span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {localBooks.length === 0 && (
                <div className="p-8 text-center text-slate-500 text-sm">
                  No offline books currently stored.
                </div>
              )}
              {localBooks.map((b) => (
                <div key={b.bookId} className="px-4 py-3 text-xs grid grid-cols-12 items-center">
                  <div className="col-span-6 pr-2">
                    <p className="font-bold text-white truncate">{b.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">{b.filename}</p>
                  </div>
                  <div className="col-span-2 text-slate-300 font-mono">
                    {b.byteLength ? `${(b.byteLength / (1024 * 1024)).toFixed(1)} MB` : 'N/A'}
                  </div>
                  <div className="col-span-2 text-indigo-300 font-mono">
                    {b.localStatus === 'LOCAL_VERIFIED' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    ) : (
                      <span className="text-amber-400">Unverified</span>
                    )}
                  </div>
                  <div className="col-span-2 text-right">
                    <button 
                      onClick={() => handleDeleteBook(b.bookId)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded"
                      title="Delete offline copy"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Offline Data Stored Securely in IndexedDB
          </span>
          <button 
            onClick={() => {
              if (onClearCache) onClearCache();
              else onClose();
            }}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
