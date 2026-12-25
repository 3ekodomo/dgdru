import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Shuffle,
  Volume2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  ExternalLink,
} from 'lucide-react';
import {
  getImageUrl,
  getWikimediaUrl,
  getFOIUrl,
  getPlantnetUrl,
  speakText,
  generateSpokenText,
  getRasaVipakaVeeryaClue,
} from '../utils/drugHelpers';

export default function FlashcardsView({
  drugsData,
  theme,
  ttsEnabled,
  bookmarkedIds,
  seenDrugs,
  onToggleBookmark,
  onPreviewImage,
}) {
  const [deckMode, setDeckMode] = useState('all'); // 'all' | 'saved' | 'unseen'
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const deck = useMemo(() => {
    if (deckMode === 'saved') {
      return drugsData.filter((d) => bookmarkedIds.includes(d.name));
    }
    if (deckMode === 'unseen') {
      return drugsData.filter((d) => !seenDrugs.includes(d.name));
    }
    return drugsData;
  }, [drugsData, deckMode, bookmarkedIds, seenDrugs]);

  useEffect(() => {
    setIndex(0);
    setIsFlipped(false);
  }, [deckMode, deck.length]);

  const currentCard = deck[index] || null;

  const goNext = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (deck.length === 0) return;
      setIsFlipped(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % deck.length);
      }, 120);
    },
    [deck.length]
  );

  const goPrev = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (deck.length === 0) return;
      setIsFlipped(false);
      setTimeout(() => {
        setIndex((prev) => (prev - 1 + deck.length) % deck.length);
      }, 120);
    },
    [deck.length]
  );

  const goRandom = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (deck.length <= 1) return;
      setIsFlipped(false);
      setTimeout(() => {
        let nextIdx = Math.floor(Math.random() * deck.length);
        if (nextIdx === index) nextIdx = (nextIdx + 1) % deck.length;
        setIndex(nextIdx);
      }, 120);
    },
    [deck.length, index]
  );

  const flipCard = useCallback(() => {
    if (!currentCard) return;
    setIsFlipped((prev) => {
      const next = !prev;
      if (next && ttsEnabled) {
        speakText(generateSpokenText(currentCard));
      }
      return next;
    });
  }, [currentCard, ttsEnabled]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        flipCard();
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key.toLowerCase() === 's' && currentCard) {
        onToggleBookmark(currentCard.name);
      } else if (e.key.toLowerCase() === 'a' && currentCard) {
        speakText(generateSpokenText(currentCard));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipCard, goNext, goPrev, currentCard, onToggleBookmark]);

  const cardSurface = isFlipped
    ? theme === 'black'
      ? 'bg-zinc-950 border-emerald-500/50'
      : theme === 'dark'
      ? 'bg-slate-800 border-emerald-500/50'
      : 'bg-white border-emerald-400'
    : theme === 'black'
    ? 'bg-gradient-to-br from-emerald-950/40 to-black border-zinc-800'
    : theme === 'dark'
    ? 'bg-gradient-to-br from-emerald-900/30 to-slate-800 border-slate-700'
    : 'bg-gradient-to-br from-emerald-50/90 to-white border-slate-200';

  return (
    <div className="max-w-xl mx-auto w-full pt-2 pb-10 flex flex-col items-center">
      {/* Deck Filter Pills */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex bg-slate-200/60 dark:bg-slate-800/70 p-1 rounded-xl">
          {[
            { id: 'all', label: `All (${drugsData.length})` },
            { id: 'saved', label: `Saved (${bookmarkedIds.length})` },
            {
              id: 'unseen',
              label: `To Review (${Math.max(0, drugsData.length - seenDrugs.length)})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setDeckMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                deckMode === tab.id
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {deck.length > 0 && (
          <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
            {index + 1} / {deck.length}
          </span>
        )}
      </div>

      {!currentCard ? (
        <div className="w-full min-h-[360px] rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center p-8 text-center">
          <BookOpen size={40} className="text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-lg font-bold mb-1">No cards in this deck</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            {deckMode === 'saved'
              ? 'Bookmark drugs from the Browse tab to study them here.'
              : 'You have mastered every drug in your list!'}
          </p>
          <button
            onClick={() => setDeckMode('all')}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
          >
            Switch to All Drugs
          </button>
        </div>
      ) : (
        <>
          {/* Card */}
          <div
            onClick={flipCard}
            className={`w-full min-h-[420px] sm:min-h-[460px] rounded-3xl p-6 sm:p-8 cursor-pointer border-2 transition-all duration-300 flex flex-col justify-center relative shadow-lg hover:shadow-xl ${cardSurface}`}
          >
            {!isFlipped ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-md">
                  <BookOpen className="text-emerald-600 dark:text-emerald-400" size={32} />
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-white tracking-tight">
                  {currentCard.name}
                </h2>
                {(() => {
                  const clue = getRasaVipakaVeeryaClue(currentCard);
                  return clue ? (
                    <div className="inline-flex flex-col items-center gap-1">
                      <span
                        title={clue.label}
                        className="px-3.5 py-1 rounded-full text-sm font-extrabold tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                      >
                        {clue.code}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {clue.label}
                      </span>
                    </div>
                  ) : null;
                })()}
                <p className="text-xs sm:text-sm text-slate-400 font-medium uppercase tracking-widest pt-8 animate-pulse">
                  Tap or press Space to reveal
                </p>
              </div>
            ) : (
              <div className="h-full flex flex-col animation-fadeIn">
                <div className="border-b pb-3 mb-4 border-slate-100 dark:border-slate-700/70 flex justify-between items-start gap-2">
                  <div>
                    <h2 className="text-2xl font-bold">{currentCard.name}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                      {currentCard.botanical}
                    </p>
                  </div>
                  <button
                    onClick={(e) => speakText(generateSpokenText(currentCard), e)}
                    className="p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-500 shrink-0"
                    title="Listen (A)"
                  >
                    <Volume2 size={20} />
                  </button>
                </div>

                <div className="space-y-3.5 flex-grow overflow-y-auto pr-1 custom-scrollbar text-sm sm:text-base">
                  {currentCard.image && (
                    <div className="w-full h-40 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 relative group">
                      <img
                        src={getImageUrl(currentCard.image)}
                        alt={currentCard.name}
                        className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform duration-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewImage(getImageUrl(currentCard.image));
                        }}
                      />
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <Search className="text-white" size={28} />
                      </div>
                    </div>
                  )}

                  {currentCard.botanical && (
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      {[
                        { label: 'Wikimedia', url: getWikimediaUrl(currentCard.botanical) },
                        { label: 'FOI', url: getFOIUrl(currentCard.botanical) },
                        { label: 'PlantNet', url: getPlantnetUrl(currentCard.botanical) },
                      ].map((link) => (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-700/60 text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {link.label} <ExternalLink size={10} />
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    {currentCard.family && (
                      <div>
                        <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                          Family
                        </h4>
                        <p className="font-medium bg-slate-100 dark:bg-slate-700/50 inline-block px-2 py-0.5 rounded-lg text-xs sm:text-sm">
                          {currentCard.family}
                        </p>
                      </div>
                    )}
                    {currentCard.parts && (
                      <div>
                        <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                          Parts (अङ्ग)
                        </h4>
                        <p className="font-serif text-sm">{currentCard.parts}</p>
                      </div>
                    )}
                  </div>

                  {currentCard.rasa && (
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl">
                      <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">
                        Properties
                      </h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300 font-serif leading-relaxed">
                        <span className="text-emerald-600 dark:text-emerald-400">रस:</span>{' '}
                        {currentCard.rasa} ·{' '}
                        <span className="text-emerald-600 dark:text-emerald-400">गुण:</span>{' '}
                        {currentCard.guna}
                        <br />
                        <span className="text-emerald-600 dark:text-emerald-400">वीर्य:</span>{' '}
                        {currentCard.veerya} ·{' '}
                        <span className="text-emerald-600 dark:text-emerald-400">विपाक:</span>{' '}
                        {currentCard.vipaka}
                      </p>
                    </div>
                  )}

                  {currentCard.indications && (
                    <div>
                      <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                        Indications (रोगघ्नता)
                      </h4>
                      <p className="leading-relaxed font-serif text-sm">{currentCard.indications}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="grid grid-cols-4 gap-2.5 mt-5 w-full">
            <button
              onClick={goPrev}
              className="py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center gap-1.5 font-medium text-sm transition-colors"
              title="Previous (←)"
            >
              <ChevronLeft size={18} />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(currentCard.name, e);
              }}
              className={`py-3.5 rounded-2xl border flex items-center justify-center gap-1.5 font-medium text-sm transition-colors ${
                bookmarkedIds.includes(currentCard.name)
                  ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-400'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
              title="Save (S)"
            >
              {bookmarkedIds.includes(currentCard.name) ? (
                <BookmarkCheck size={18} />
              ) : (
                <Bookmark size={18} />
              )}
              <span className="hidden sm:inline">
                {bookmarkedIds.includes(currentCard.name) ? 'Saved' : 'Save'}
              </span>
            </button>

            <button
              onClick={goRandom}
              className="py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center gap-1.5 font-medium text-sm transition-colors"
              title="Random Card"
            >
              <Shuffle size={18} />
              <span className="hidden sm:inline">Shuffle</span>
            </button>

            <button
              onClick={goNext}
              className="py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 font-medium text-sm transition-colors shadow-md shadow-emerald-600/20"
              title="Next (→)"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight size={18} />
            </button>
          </div>

          <p className="hidden sm:block text-xs text-slate-400 mt-4">
            Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">Space</kbd> Flip ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">←</kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">→</kbd> Navigate ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">S</kbd> Save ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">A</kbd> Listen
          </p>
        </>
      )}
    </div>
  );
}
