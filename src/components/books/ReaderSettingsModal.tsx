import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  X, 
  Eye, 
  Palette, 
  ZoomIn, 
  Sparkles, 
  Monitor, 
  Sun, 
  Moon,
  Highlighter
} from 'lucide-react';
import { ReaderSettings, HighlightColor } from '../../lib/books/types';
import { getReaderSettings, saveReaderSettings, DEFAULT_READER_SETTINGS } from '../../lib/books/annotationsService';

interface ReaderSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange?: (newSettings: ReaderSettings) => void;
}

const COLOR_PRESETS: { id: HighlightColor; name: string; dot: string }[] = [
  { id: 'yellow', name: 'Amber Yellow', dot: 'bg-amber-400' },
  { id: 'green', name: 'Emerald Green', dot: 'bg-emerald-400' },
  { id: 'blue', name: 'Sky Blue', dot: 'bg-sky-400' },
  { id: 'pink', name: 'Rose Pink', dot: 'bg-pink-400' },
  { id: 'orange', name: 'Vibrant Orange', dot: 'bg-orange-400' },
];

export const ReaderSettingsModal: React.FC<ReaderSettingsModalProps> = ({
  isOpen,
  onClose,
  onSettingsChange
}) => {
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_READER_SETTINGS);

  useEffect(() => {
    if (!isOpen) return;
    async function load() {
      const current = await getReaderSettings();
      setSettings(current);
    }
    load();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUpdate = async (patch: Partial<ReaderSettings>) => {
    const updated = await saveReaderSettings(patch);
    setSettings(updated);
    if (onSettingsChange) {
      onSettingsChange(updated);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Reader Settings</h3>
              <p className="text-[11px] text-slate-400">Customize reading layout & AI behavior</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Setting Groups */}
        <div className="space-y-4 text-xs">
          
          {/* Page Display Mode */}
          <div className="space-y-2">
            <label className="font-bold text-slate-300 block">Page Display</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleUpdate({ pageDisplay: 'fit-width' })}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  settings.pageDisplay === 'fit-width'
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Fit Width (Default)
              </button>
              <button
                onClick={() => handleUpdate({ pageDisplay: 'fit-page' })}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  settings.pageDisplay === 'fit-page'
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Fit Entire Page
              </button>
            </div>
          </div>

          {/* Default Highlight Color */}
          <div className="space-y-2">
            <label className="font-bold text-slate-300 flex items-center gap-1.5">
              <Highlighter className="w-3.5 h-3.5 text-amber-400" />
              <span>Default Highlight Color</span>
            </label>
            <div className="flex items-center gap-2">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleUpdate({ defaultHighlightColor: c.id })}
                  className={`flex-1 p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    settings.defaultHighlightColor === c.id
                      ? 'bg-slate-800 border-amber-400/80 shadow-md ring-1 ring-amber-400'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                  title={c.name}
                >
                  <span className={`w-4 h-4 rounded-full ${c.dot}`} />
                  <span className="text-[11px] text-slate-300 font-medium capitalize">{c.id}</span>
                </button>
              ))}
            </div>
          </div>

          {/* AI Panel Behavior */}
          <div className="space-y-2">
            <label className="font-bold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI Reading Assistant</span>
            </label>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <div className="text-slate-200 font-medium">Open AI Panel on Book Start</div>
                <div className="text-[11px] text-slate-400">Keep side-by-side or open only on demand</div>
              </div>
              <input
                type="checkbox"
                checked={settings.aiPanelDefaultOpen}
                onChange={(e) => handleUpdate({ aiPanelDefaultOpen: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="space-y-2">
            <label className="font-bold text-slate-300">Navigation Shortcuts</label>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Previous / Next Page:</span>
                <span className="font-mono text-slate-200">← / → or PageUp / PageDown</span>
              </div>
              <div className="flex justify-between">
                <span>Full Screen Toggle:</span>
                <span className="font-mono text-slate-200">F / Esc</span>
              </div>
              <div className="flex justify-between">
                <span>Mobile Page Turn:</span>
                <span className="font-mono text-slate-200">Swipe Left / Right</span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
