import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  HelpCircle,
  Trophy,
  Flame,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Volume2,
} from 'lucide-react';
import { getImageUrl, speakText, generateSpokenText } from '../utils/drugHelpers';

const QUIZ_TYPES = [
  { id: 'mixed', label: 'Mixed' },
  { id: 'botanical', label: 'Botanical Name' },
  { id: 'family', label: 'Family' },
  { id: 'synonyms', label: 'Synonyms (पर्याय)' },
  { id: 'karma', label: 'Agrya / Karma' },
  { id: 'image', label: 'Identify Photo' },
];

export default function QuizView({ drugsData, bookmarkedIds, theme, ttsEnabled, onPreviewImage }) {
  const [quizType, setQuizType] = useState('mixed');
  const [savedOnly, setSavedOnly] = useState(false);
  const [question, setQuestion] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(() => {
    const saved = localStorage.getItem('ayurveda-best-streak');
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  const pool = useMemo(() => {
    if (savedOnly) {
      const saved = drugsData.filter((d) => bookmarkedIds.includes(d.name));
      if (saved.length >= 4) return saved;
    }
    return drugsData;
  }, [drugsData, savedOnly, bookmarkedIds]);

  const buildQuestion = useCallback(() => {
    if (pool.length < 4) return;

    const availableTypes = ['botanical', 'family', 'synonyms', 'karma', 'image'];
    let type = quizType === 'mixed' ? availableTypes[Math.floor(Math.random() * availableTypes.length)] : quizType;

    // Pick eligible target drug
    let candidates = pool;
    if (type === 'image') {
      const withImg = pool.filter((d) => d.image);
      if (withImg.length >= 4) candidates = withImg;
      else type = 'botanical';
    } else if (type === 'synonyms') {
      const withSyn = pool.filter((d) => d.synonyms);
      if (withSyn.length >= 4) candidates = withSyn;
      else type = 'botanical';
    } else if (type === 'karma') {
      const withKarma = pool.filter((d) => d.agrya || d.karma);
      if (withKarma.length >= 4) candidates = withKarma;
      else type = 'botanical';
    } else if (type === 'family') {
      const withFamily = pool.filter((d) => d.family);
      if (withFamily.length >= 4) candidates = withFamily;
      else type = 'botanical';
    }

    const target = candidates[Math.floor(Math.random() * candidates.length)];

    // Pick 3 distractors with distinct answer strings
    const getAnswerLabel = (d) => {
      if (type === 'botanical') return d.botanical || d.name;
      if (type === 'family') return d.family || 'Unknown';
      return d.name;
    };

    const targetLabel = getAnswerLabel(target);
    const distractors = [];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);

    for (const item of shuffled) {
      if (distractors.length >= 3) break;
      if (item.name === target.name) continue;
      const lbl = getAnswerLabel(item);
      if (!lbl || lbl === targetLabel) continue;
      if (distractors.some((x) => x.label === lbl)) continue;
      distractors.push({ drug: item, label: lbl, isCorrect: false });
    }

    const options = [
      { drug: target, label: targetLabel, isCorrect: true },
      ...distractors,
    ].sort(() => Math.random() - 0.5);

    let prompt = '';
    let subPrompt = '';
    let imageUrl = null;

    if (type === 'botanical') {
      prompt = `What is the botanical name of ${target.name}?`;
      subPrompt = target.family ? `Family: ${target.family}` : '';
    } else if (type === 'family') {
      prompt = `Which botanical family does ${target.name} belong to?`;
      subPrompt = target.botanical || '';
    } else if (type === 'synonyms') {
      prompt = 'Which drug has these synonyms (पर्याय)?';
      subPrompt = target.synonyms;
    } else if (type === 'karma') {
      prompt = 'Which drug matches these properties?';
      subPrompt = [
        target.agrya ? `Agrya: ${target.agrya}` : null,
        target.karma ? `Karma: ${target.karma}` : null,
        target.rasa ? `Rasa: ${target.rasa}` : null,
      ]
        .filter(Boolean)
        .join(' · ');
    } else if (type === 'image') {
      prompt = 'Identify this medicinal plant:';
      imageUrl = getImageUrl(target.image);
    }

    setQuestion({ target, type, prompt, subPrompt, imageUrl, options });
    setSelectedIdx(null);
  }, [pool, quizType]);

  useEffect(() => {
    buildQuestion();
  }, [buildQuestion]);

  const handleSelect = useCallback(
    (idx) => {
      if (selectedIdx !== null || !question) return;
      setSelectedIdx(idx);
      setAnsweredCount((c) => c + 1);

      const chosen = question.options[idx];
      if (chosen.isCorrect) {
        setScore((s) => s + 1);
        setStreak((st) => {
          const next = st + 1;
          if (next > bestStreak) {
            setBestStreak(next);
            localStorage.setItem('ayurveda-best-streak', String(next));
          }
          return next;
        });
      } else {
        setStreak(0);
      }

      if (ttsEnabled) {
        speakText(generateSpokenText(question.target));
      }
    },
    [selectedIdx, question, bestStreak, ttsEnabled]
  );

  // Keyboard shortcuts: 1-4 to pick option, Enter/Space for next
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (selectedIdx === null) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = parseInt(e.key, 10) - 1;
          if (question?.options[idx]) handleSelect(idx);
        }
      } else if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        buildQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIdx, question, handleSelect, buildQuestion]);

  const resetStats = () => {
    setScore(0);
    setAnsweredCount(0);
    setStreak(0);
    buildQuestion();
  };

  if (drugsData.length < 4) {
    return (
      <div className="text-center py-16 text-slate-500">
        Need at least 4 drugs loaded to start a quiz.
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full pt-2 pb-12 space-y-5">
      {/* Stats & Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-semibold">
            Score: {score}/{answeredCount}
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs sm:text-sm font-semibold inline-flex items-center gap-1">
            <Flame size={15} /> {streak}
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-semibold inline-flex items-center gap-1">
            <Trophy size={14} className="text-amber-500" /> Best: {bestStreak}
          </div>
        </div>

        <button
          onClick={resetStats}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* Quiz Type Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 overflow-x-auto pb-1 w-full sm:w-auto custom-scrollbar">
          {QUIZ_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setQuizType(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                quizType === t.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {bookmarkedIds.length >= 4 && (
          <label className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => setSavedOnly(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>Saved drugs only ({bookmarkedIds.length})</span>
          </label>
        )}
      </div>

      {/* Question Card */}
      {question && (
        <div
          className={`rounded-3xl border p-5 sm:p-8 shadow-sm space-y-6 ${
            theme === 'black'
              ? 'bg-zinc-950 border-zinc-800'
              : theme === 'dark'
              ? 'bg-slate-800 border-slate-700'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <HelpCircle size={14} /> Question {answeredCount + (selectedIdx === null ? 1 : 0)}
              </span>
              {selectedIdx !== null && (
                <button
                  onClick={(e) => speakText(generateSpokenText(question.target), e)}
                  className="p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-500"
                  title="Listen"
                >
                  <Volume2 size={18} />
                </button>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold leading-snug">{question.prompt}</h2>
            {question.subPrompt && (
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-serif">
                {question.subPrompt}
              </p>
            )}
          </div>

          {question.imageUrl && (
            <div className="w-full max-w-xs mx-auto aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
              <img
                src={question.imageUrl}
                alt="Identify plant"
                className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform duration-300"
                onClick={() => onPreviewImage && onPreviewImage(question.imageUrl)}
              />
            </div>
          )}

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isAnswered = selectedIdx !== null;

              let btnStyle =
                theme === 'black'
                  ? 'bg-zinc-900 border-zinc-800 hover:border-emerald-500/60'
                  : theme === 'dark'
                  ? 'bg-slate-900/60 border-slate-700 hover:border-emerald-500/60'
                  : 'bg-slate-50 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40';

              if (isAnswered) {
                if (opt.isCorrect) {
                  btnStyle =
                    'bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-200';
                } else if (isSelected) {
                  btnStyle =
                    'bg-rose-50 border-rose-500 text-rose-800 dark:bg-rose-950/60 dark:border-rose-500 dark:text-rose-200';
                } else {
                  btnStyle = 'opacity-50 border-slate-200 dark:border-slate-800';
                }
              }

              return (
                <button
                  key={`${opt.label}-${idx}`}
                  disabled={isAnswered}
                  onClick={() => handleSelect(idx)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span
                      className={`font-medium text-sm sm:text-base truncate ${
                        question.type === 'botanical' ? 'italic' : ''
                      }`}
                    >
                      {opt.label}
                    </span>
                  </div>
                  {isAnswered && opt.isCorrect && (
                    <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {isAnswered && isSelected && !opt.isCorrect && (
                    <XCircle size={20} className="text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation & Next Button */}
          {selectedIdx !== null && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animation-fadeIn">
              <div className="text-sm space-y-0.5">
                <p className="font-bold text-slate-800 dark:text-slate-100">
                  {question.target.name}{' '}
                  <span className="font-normal italic text-slate-500 dark:text-slate-400">
                    ({question.target.botanical})
                  </span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-serif">
                  {[question.target.rasa, question.target.veerya, question.target.vipaka]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>

              <button
                onClick={buildQuestion}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-md shadow-emerald-600/20 shrink-0"
              >
                Next Question <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      <p className="hidden sm:block text-center text-xs text-slate-400">
        Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">1</kbd>–
        <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">4</kbd> Select ·{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">Enter</kbd> Next
      </p>
    </div>
  );
}
