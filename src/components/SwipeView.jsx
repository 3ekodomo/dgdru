import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Layers,
  Settings2,
  Check,
  X,
  Volume2,
  RotateCcw,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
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

export default function SwipeView({
  swipeDeck,
  swipeIndex,
  swipeFlipped,
  setSwipeFlipped,
  swipeSettings,
  setSwipeSettings,
  onStartSession,
  onSwipe,
  theme,
  ttsEnabled,
  onPreviewImage,
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const horizontalLockRef = useRef(null);

  const currentDrug = swipeDeck[swipeIndex] || null;
  const isComplete = swipeIndex >= swipeDeck.length;

  useEffect(() => {
    setDragX(0);
    setIsDragging(false);
    horizontalLockRef.current = null;
  }, [swipeIndex]);

  const triggerSwipe = useCallback(
    (isKnow, e) => {
      if (e) e.stopPropagation();
      if (!currentDrug) return;
      onSwipe(isKnow, e);
    },
    [currentDrug, onSwipe]
  );

  // Keyboard shortcuts on desktop
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isComplete) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setSwipeFlipped((prev) => {
          const next = !prev;
          if (next && ttsEnabled && currentDrug) {
            speakText(generateSpokenText(currentDrug));
          }
          return next;
        });
      } else if (e.key === 'ArrowRight') {
        triggerSwipe(true);
      } else if (e.key === 'ArrowLeft') {
        triggerSwipe(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isComplete, setSwipeFlipped, ttsEnabled, currentDrug, triggerSwipe]);

  const handlePointerDown = (e) => {
    if (e.target.closest('button, a, img')) return;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    horizontalLockRef.current = null;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (horizontalLockRef.current === null) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        horizontalLockRef.current = Math.abs(dx) > Math.abs(dy);
      }
    }
    if (horizontalLockRef.current) {
      setDragX(dx);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 95;
    if (dragX > threshold) {
      setDragX(0);
      triggerSwipe(true);
    } else if (dragX < -threshold) {
      setDragX(0);
      triggerSwipe(false);
    } else {
      setDragX(0);
    }
    horizontalLockRef.current = null;
  };

  const progressPct =
    swipeDeck.length > 0 ? Math.min(100, Math.round((swipeIndex / swipeDeck.length) * 100)) : 0;

  return (
    <div className="max-w-xl mx-auto w-full pt-2 pb-10 flex flex-col items-center">
      {/* Collapsible Settings Bar */}
      <div
        className={`w-full rounded-2xl border mb-5 overflow-hidden ${
          theme === 'black'
            ? 'bg-zinc-950 border-zinc-800'
            : theme === 'dark'
            ? 'bg-slate-800 border-slate-700'
            : 'bg-white border-slate-200'
        }`}
      >
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Settings2 size={16} className="text-emerald-500" />
            Session Settings
          </span>
          <span className="flex items-center gap-2 text-xs text-slate-400 font-normal">
            {swipeDeck.length} cards
            {showSettings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>

        {showSettings && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-700/60 flex flex-col gap-3 text-sm">
            <label className="flex items-center gap-2.5 cursor-pointer pt-2">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-500 w-4 h-4"
                checked={swipeSettings.noRepeat}
                onChange={(e) =>
                  setSwipeSettings({ ...swipeSettings, noRepeat: e.target.checked })
                }
              />
              <span>Hide drugs I already mastered</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-500 w-4 h-4"
                checked={swipeSettings.randomOrder}
                onChange={(e) =>
                  setSwipeSettings({ ...swipeSettings, randomOrder: e.target.checked })
                }
              />
              <span>Randomize card order</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-500 w-4 h-4"
                checked={swipeSettings.repeatDontKnow}
                onChange={(e) =>
                  setSwipeSettings({ ...swipeSettings, repeatDontKnow: e.target.checked })
                }
              />
              <span>Re-queue "Don't Know" cards at the end</span>
            </label>

            <button
              onClick={() => {
                onStartSession();
                setShowSettings(false);
              }}
              className="mt-1 py-2 px-4 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:hover:bg-emerald-800/40 text-emerald-700 dark:text-emerald-300 rounded-xl font-medium transition-colors text-center inline-flex items-center justify-center gap-2"
            >
              <RotateCcw size={15} /> Restart Session
            </button>
          </div>
        )}
      </div>

      {isComplete ? (
        <div className="w-full min-h-[380px] flex flex-col items-center justify-center text-center space-y-4 p-8 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-emerald-500">
            <Check size={40} />
          </div>
          <h2 className="text-2xl font-bold">Session Complete!</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm">
            {swipeDeck.length === 0
              ? 'All drugs are marked as mastered! Uncheck "Hide mastered drugs" or reset progress to review again.'
              : "You've reviewed all cards in this session."}
          </p>
          <button
            onClick={onStartSession}
            className="mt-2 py-3 px-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-colors shadow-lg shadow-emerald-600/20"
          >
            Start New Session
          </button>
        </div>
      ) : (
        <>
          {/* Progress Bar */}
          <div className="w-full mb-4">
            <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              <span>
                Card {swipeIndex + 1} of {swipeDeck.length}
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Draggable Swipe Card */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={(e) => {
              if (Math.abs(dragX) > 6) return;
              if (!swipeFlipped) {
                setSwipeFlipped(true);
                if (ttsEnabled) {
                  speakText(generateSpokenText(currentDrug));
                }
              }
            }}
            style={{
              transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
              transition: isDragging ? 'none' : 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
              touchAction: 'pan-y',
            }}
            className={`w-full min-h-[420px] sm:min-h-[450px] rounded-3xl p-6 sm:p-8 cursor-grab active:cursor-grabbing border-2 flex flex-col justify-center relative shadow-xl select-none overflow-hidden ${
              swipeFlipped
                ? theme === 'black'
                  ? 'bg-zinc-950 border-emerald-500/50'
                  : theme === 'dark'
                  ? 'bg-slate-800 border-emerald-500/50'
                  : 'bg-white border-emerald-400'
                : theme === 'black'
                ? 'bg-gradient-to-br from-emerald-950/40 to-black border-zinc-800'
                : theme === 'dark'
                ? 'bg-gradient-to-br from-emerald-900/30 to-slate-800 border-slate-700'
                : 'bg-gradient-to-br from-emerald-50 to-white border-slate-200'
            }`}
          >
            {/* Swipe Stamp Overlays */}
            {dragX > 35 && (
              <div
                className="absolute top-6 left-6 z-30 px-4 py-1.5 rounded-xl border-4 border-emerald-500 text-emerald-500 font-extrabold text-xl tracking-wider -rotate-12 pointer-events-none"
                style={{ opacity: Math.min(1, (dragX - 35) / 70) }}
              >
                I KNOW
              </div>
            )}
            {dragX < -35 && (
              <div
                className="absolute top-6 right-6 z-30 px-4 py-1.5 rounded-xl border-4 border-rose-500 text-rose-500 font-extrabold text-xl tracking-wider rotate-12 pointer-events-none"
                style={{ opacity: Math.min(1, (-dragX - 35) / 70) }}
              >
                REVIEW
              </div>
            )}

            {!swipeFlipped ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-md">
                  <Layers className="text-emerald-600 dark:text-emerald-400" size={32} />
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-white">
                  {currentDrug?.name}
                </h2>
                {(() => {
                  const clue = getRasaVipakaVeeryaClue(currentDrug);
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
                  Tap to reveal · Drag left or right to sort
                </p>
              </div>
            ) : (
              <div className="h-full flex flex-col animation-fadeIn">
                <div className="border-b pb-3 mb-4 border-slate-100 dark:border-slate-700/70 flex justify-between items-start gap-2">
                  <div>
                    <h2 className="text-2xl font-bold">{currentDrug?.name}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                      {currentDrug?.botanical}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(generateSpokenText(currentDrug), e);
                    }}
                    className="p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-500 shrink-0"
                  >
                    <Volume2 size={20} />
                  </button>
                </div>

                <div className="space-y-3.5 flex-grow overflow-y-auto pr-1 custom-scrollbar text-sm sm:text-base">
                  {currentDrug?.image && (
                    <div className="w-full h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 relative group">
                      <img
                        src={getImageUrl(currentDrug.image)}
                        alt={currentDrug.name}
                        className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform duration-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewImage(getImageUrl(currentDrug.image));
                        }}
                      />
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <Search className="text-white" size={26} />
                      </div>
                    </div>
                  )}

                  {currentDrug?.botanical && (
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      {[
                        { label: 'Wikimedia', url: getWikimediaUrl(currentDrug.botanical) },
                        { label: 'FOI', url: getFOIUrl(currentDrug.botanical) },
                        { label: 'PlantNet', url: getPlantnetUrl(currentDrug.botanical) },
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
                    {currentDrug?.family && (
                      <div>
                        <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                          Family
                        </h4>
                        <p className="font-medium bg-slate-100 dark:bg-slate-700/50 inline-block px-2 py-0.5 rounded-lg text-xs sm:text-sm">
                          {currentDrug.family}
                        </p>
                      </div>
                    )}
                    {currentDrug?.parts && (
                      <div>
                        <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                          Parts (अङ्ग)
                        </h4>
                        <p className="font-serif text-sm">{currentDrug.parts}</p>
                      </div>
                    )}
                  </div>

                  {currentDrug?.rasa && (
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl">
                      <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">
                        Properties
                      </h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300 font-serif leading-relaxed">
                        <span className="text-emerald-600 dark:text-emerald-400">रस:</span>{' '}
                        {currentDrug.rasa} ·{' '}
                        <span className="text-emerald-600 dark:text-emerald-400">गुण:</span>{' '}
                        {currentDrug.guna}
                        <br />
                        <span className="text-emerald-600 dark:text-emerald-400">वीर्य:</span>{' '}
                        {currentDrug.veerya} ·{' '}
                        <span className="text-emerald-600 dark:text-emerald-400">विपाक:</span>{' '}
                        {currentDrug.vipaka}
                      </p>
                    </div>
                  )}

                  {currentDrug?.indications && (
                    <div>
                      <h4 className="text-[11px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                        Indications (रोगघ्नता)
                      </h4>
                      <p className="leading-relaxed font-serif text-sm">{currentDrug.indications}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Explicit Accessible Action Buttons */}
          <div className="grid grid-cols-3 gap-3 mt-5 w-full">
            <button
              onClick={(e) => triggerSwipe(false, e)}
              className="py-3.5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center gap-2 font-semibold text-sm transition-colors"
              title="Don't Know (←)"
            >
              <X size={18} />
              <span>Review</span>
            </button>

            <button
              onClick={() => setSwipeFlipped((f) => !f)}
              className="py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 font-semibold text-sm transition-colors"
              title="Flip Card (Space)"
            >
              {swipeFlipped ? 'Hide' : 'Reveal'}
            </button>

            <button
              onClick={(e) => triggerSwipe(true, e)}
              className="py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 font-semibold text-sm transition-colors shadow-md shadow-emerald-600/20"
              title="I Know (→)"
            >
              <Check size={18} />
              <span>I Know</span>
            </button>
          </div>

          <p className="hidden sm:block text-xs text-slate-400 mt-4">
            Drag card or use <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">←</kbd> Review ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">Space</kbd> Flip ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">→</kbd> I Know
          </p>
        </>
      )}
    </div>
  );
}
