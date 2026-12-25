import React from 'react';
import { X, GitCompare } from 'lucide-react';
import { getImageUrl } from '../utils/drugHelpers';

const COMPARE_ROWS = [
  { label: 'Botanical Name', key: 'botanical', italic: true },
  { label: 'Family', key: 'family' },
  { label: 'Parts Used (प्रयोज्याङ्ग)', key: 'parts', serif: true },
  { label: 'Rasa (रस)', key: 'rasa', serif: true },
  { label: 'Guna (गुण)', key: 'guna', serif: true },
  { label: 'Veerya (वीर्य)', key: 'veerya', serif: true },
  { label: 'Vipaka (विपाक)', key: 'vipaka', serif: true },
  { label: 'Dosha Karma (दोष)', key: 'dosha', serif: true },
  { label: 'Agrya (अग्र्य)', key: 'agrya', serif: true },
  { label: 'Karma (कर्म)', key: 'karma', serif: true },
  { label: 'Indications (रोगघ्नता)', key: 'indications', serif: true },
];

export default function CompareModal({ drugs, theme, onClose, onRemove }) {
  if (!drugs || drugs.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4 animation-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full sm:max-w-4xl max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl border shadow-2xl overflow-hidden ${
          theme === 'black'
            ? 'bg-zinc-950 border-zinc-800 text-slate-100'
            : theme === 'dark'
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg">
            <GitCompare size={20} className="text-emerald-500" />
            <span>Compare Drugs</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close comparison"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 custom-scrollbar">
          <div className="grid grid-cols-2 gap-4 mb-5">
            {drugs.map((drug) => (
              <div
                key={drug.name}
                className={`p-4 rounded-2xl border relative ${
                  theme === 'black'
                    ? 'bg-zinc-900 border-zinc-800'
                    : theme === 'dark'
                    ? 'bg-slate-800/70 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <button
                  onClick={() => onRemove(drug.name)}
                  className="absolute top-2.5 right-2.5 p-1 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                  title="Remove from comparison"
                >
                  <X size={16} />
                </button>
                <div className="flex items-center gap-3 pr-6">
                  {drug.image && (
                    <img
                      src={getImageUrl(drug.image)}
                      alt={drug.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="font-bold text-base sm:text-lg truncate">{drug.name}</h3>
                    <p className="text-xs italic text-slate-500 dark:text-slate-400 truncate">
                      {drug.botanical}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {COMPARE_ROWS.map((row) => (
              <div key={row.key} className="py-3 grid grid-cols-2 gap-4">
                {drugs.map((drug) => (
                  <div key={`${drug.name}-${row.key}`}>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-0.5">
                      {row.label}
                    </span>
                    <p
                      className={`text-sm ${row.italic ? 'italic' : ''} ${
                        row.serif ? 'font-serif' : ''
                      } text-slate-700 dark:text-slate-300`}
                    >
                      {drug[row.key] || '-'}
                    </p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
