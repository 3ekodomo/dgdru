import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Bookmark,
  BookmarkCheck,
  Image as ImageIcon,
  Info,
  Search,
  ExternalLink,
  CheckCircle2,
  Circle,
  GitCompare,
  StickyNote,
  Save,
  ChevronDown,
  ChevronUp,
  Leaf,
  Copy,
  Check,
} from 'lucide-react';
import {
  getImageUrl,
  getWikimediaUrl,
  getFOIUrl,
  getPlantnetUrl,
  speakText,
  generateSpokenText,
  getVeeryaColorClass,
  getRasaTextColorClass,
} from '../utils/drugHelpers';

export default function DrugDetailContent({
  drug,
  theme,
  isBookmarked,
  onToggleBookmark,
  isKnown,
  onToggleKnown,
  isCompared,
  onToggleCompare,
  note,
  onSaveNote,
  onPreviewImage,
  compact = false,
}) {
  const [editingNote, setEditingNote] = useState(false);
  const [draftNote, setDraftNote] = useState(note || '');
  const [showMore, setShowMore] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraftNote(note || '');
    setEditingNote(false);
    setShowMore(false);
    setCopied(false);
  }, [drug?.name, note]);

  if (!drug) return null;

  const imageUrl = getImageUrl(drug.image);

  const handleSave = () => {
    onSaveNote(drug.name, draftNote.trim());
    setEditingNote(false);
  };

  const handleCopySummary = (e) => {
    e.stopPropagation();
    const lines = [
      `${drug.name}${drug.botanical ? ` (${drug.botanical})` : ''}`,
      drug.family ? `Family: ${drug.family}` : null,
      drug.synonyms ? `Synonyms: ${drug.synonyms}` : null,
      drug.habit ? `Habit: ${drug.habit}` : null,
      drug.parts ? `Parts Used: ${drug.parts}` : null,
      `Rasa: ${drug.rasa || '-'} | Guna: ${drug.guna || '-'} | Veerya: ${drug.veerya || '-'} | Vipaka: ${drug.vipaka || '-'}`,
      drug.dosha ? `Dosha: ${drug.dosha}` : null,
      drug.agrya ? `Agrya: ${drug.agrya}` : null,
      drug.karma ? `Karma: ${drug.karma}` : null,
      drug.indications ? `Indications: ${drug.indications}` : null,
    ].filter(Boolean);
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="space-y-5">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={(e) => speakText(generateSpokenText(drug), e)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50 transition-colors"
        >
          <Volume2 size={16} />
          Listen
        </button>

        <button
          onClick={(e) => onToggleBookmark(drug.name, e)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors border ${
            isBookmarked
              ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-900/30 dark:border-rose-800 dark:text-rose-300'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          {isBookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          {isBookmarked ? 'Saved' : 'Save'}
        </button>

        {onToggleKnown && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleKnown(drug.name);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors border ${
              isKnown
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {isKnown ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            {isKnown ? 'Mastered' : 'Mark Mastered'}
          </button>
        )}

        {onToggleCompare && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(drug);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors border ${
              isCompared
                ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-300'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <GitCompare size={16} />
            {isCompared ? 'In Compare' : 'Compare'}
          </button>
        )}

        <button
          onClick={handleCopySummary}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors border ${
            copied
              ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-300'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
          title="Copy formatted drug summary"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className={`flex flex-col ${compact ? '' : 'md:flex-row'} gap-5`}>
        {/* Image & External Links */}
        <div className={`w-full ${compact ? '' : 'md:w-1/3'} shrink-0 flex flex-col items-center`}>
          <div
            className={`aspect-square w-full max-w-[260px] rounded-2xl overflow-hidden flex items-center justify-center border relative group ${
              theme === 'black'
                ? 'border-zinc-800 bg-zinc-950'
                : theme === 'dark'
                ? 'border-slate-700 bg-slate-900'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            {imageUrl ? (
              <>
                <img
                  src={imageUrl}
                  alt={drug.name}
                  loading="lazy"
                  className="w-full h-full object-cover cursor-zoom-in group-hover:scale-105 transition-transform duration-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreviewImage(imageUrl);
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="absolute inset-0 bg-black/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <Search className="text-white drop-shadow-md" size={28} />
                </div>
              </>
            ) : null}
            <div
              className={`flex-col items-center justify-center text-slate-400 p-4 text-center ${
                imageUrl ? 'hidden' : 'flex'
              }`}
            >
              <ImageIcon size={32} className="mb-2 opacity-50" />
              <span className="text-xs">No image available</span>
            </div>
          </div>

          {drug.botanical && (
            <div className="mt-3 flex items-center justify-center gap-2 w-full flex-wrap">
              {[
                { label: 'Wikimedia', url: getWikimediaUrl(drug.botanical) },
                { label: 'FOI', url: getFOIUrl(drug.botanical) },
                { label: 'PlantNet', url: getPlantnetUrl(drug.botanical) },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 transition-colors"
                >
                  {link.label}
                  <ExternalLink size={11} />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Properties & Clinical Details */}
        <div className={`w-full ${compact ? '' : 'md:w-2/3'} space-y-4 text-sm sm:text-base`}>
          {/* Rasa Panchaka Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { title: 'Rasa (रस)', val: drug.rasa, colorClass: getRasaTextColorClass(drug.rasa) },
              { title: 'Guna (गुण)', val: drug.guna, colorClass: '' },
              { title: 'Veerya (वीर्य)', val: drug.veerya, colorClass: getVeeryaColorClass(drug.veerya) },
              { title: 'Vipaka (विपाक)', val: drug.vipaka, colorClass: '' },
            ].map((item) => (
              <div
                key={item.title}
                className={`p-3 rounded-xl border text-center ${
                  theme === 'black'
                    ? 'bg-zinc-900/70 border-zinc-800'
                    : theme === 'dark'
                    ? 'bg-slate-800/60 border-slate-700'
                    : 'bg-slate-50/80 border-slate-200'
                }`}
              >
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 block uppercase tracking-wide mb-1">
                  {item.title}
                </span>
                <span className={`font-serif font-medium text-sm ${item.colorClass}`}>
                  {item.val || '-'}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {drug.parts && (
              <div>
                <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">
                  Parts Used (प्रयोज्याङ्ग)
                </h4>
                <p className="font-serif">{drug.parts}</p>
              </div>
            )}
            {drug.dosha && (
              <div>
                <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">
                  Dosha Karma (दोष)
                </h4>
                <p className="font-serif font-medium text-amber-600 dark:text-amber-400">
                  {drug.dosha}
                </p>
              </div>
            )}
          </div>

          {drug.agrya && (
            <div>
              <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">
                Agrya (अग्र्य)
              </h4>
              <p className="font-serif text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 inline-block px-2.5 py-1 rounded-lg text-sm">
                {drug.agrya}
              </p>
            </div>
          )}

          {drug.karma && (
            <div>
              <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">
                Karma (कर्म)
              </h4>
              <p className="font-serif leading-relaxed text-slate-700 dark:text-slate-300">
                {drug.karma}
              </p>
            </div>
          )}

          {drug.indications && (
            <div>
              <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">
                Indications (रोगघ्नता)
              </h4>
              <p className="font-serif leading-relaxed text-slate-700 dark:text-slate-300">
                {drug.indications}
              </p>
            </div>
          )}

          {drug.info && (
            <div
              className={`p-3.5 rounded-xl border-l-4 border-emerald-500 flex items-start gap-3 ${
                theme === 'black'
                  ? 'bg-zinc-900'
                  : theme === 'dark'
                  ? 'bg-slate-800/70'
                  : 'bg-emerald-50/60'
              }`}
            >
              <Info size={18} className="text-emerald-500 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700 dark:text-slate-300 italic">{drug.info}</p>
            </div>
          )}

          {/* Show More (Synonyms & Habit) */}
          {(drug.synonyms || drug.habit) && (
            <div
              className={`rounded-xl border overflow-hidden ${
                theme === 'black'
                  ? 'bg-zinc-900/50 border-zinc-800'
                  : theme === 'dark'
                  ? 'bg-slate-800/40 border-slate-700'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMore((s) => !s);
                }}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Leaf size={15} />
                  {showMore ? 'Hide Extra Details' : 'Show More (Synonyms & Habit)'}
                </span>
                {showMore ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {showMore && (
                <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-200/70 dark:border-slate-700/60 space-y-3 animation-fadeIn">
                  {drug.synonyms && (
                    <div>
                      <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-0.5">
                        Important Synonyms (पर्याय)
                      </h4>
                      <p className="font-serif text-sm text-slate-700 dark:text-slate-200">
                        {drug.synonyms}
                      </p>
                    </div>
                  )}
                  {drug.habit && (
                    <div>
                      <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-0.5">
                        Botanical Habit (स्वरूप)
                      </h4>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {drug.habit}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Personal Study Notes */}
          {onSaveNote && (
            <div
              className={`p-3.5 rounded-xl border ${
                theme === 'black'
                  ? 'bg-zinc-900/60 border-zinc-800'
                  : theme === 'dark'
                  ? 'bg-slate-800/40 border-slate-700'
                  : 'bg-amber-50/40 border-amber-200/70'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <h4 className="text-xs uppercase font-bold tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <StickyNote size={14} /> Personal Study Note
                </h4>
                {!editingNote ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingNote(true);
                    }}
                    className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    {note ? 'Edit' : '+ Add Note'}
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSave();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <Save size={12} /> Save
                  </button>
                )}
              </div>

              {editingNote ? (
                <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                  <textarea
                    rows={2}
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    placeholder="Add mnemonics, exam tips, or clinical notes..."
                    className={`w-full rounded-lg border p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      theme === 'black'
                        ? 'bg-black border-zinc-700 text-white'
                        : theme === 'dark'
                        ? 'bg-slate-900 border-slate-600 text-white'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setDraftNote(note || '');
                        setEditingNote(false);
                      }}
                      className="px-2.5 py-1 text-xs rounded-lg text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-3 py-1 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              ) : note ? (
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {note}
                </p>
              ) : (
                <p className="text-xs text-slate-400 italic">
                  No personal notes yet. Tap "+ Add Note" to save mnemonics.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
