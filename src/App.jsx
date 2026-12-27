import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Moon,
  Sun,
  Search,
  Volume2,
  VolumeX,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  List,
  LayoutGrid,
  Layers,
  HelpCircle,
  X,
  SlidersHorizontal,
  GitCompare,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  StickyNote,
  Shuffle,
  ArrowUp,
} from 'lucide-react';
import {
  RASA_OPTIONS,
  VEERYA_OPTIONS,
  VIPAKA_OPTIONS,
  HABIT_OPTIONS,
  getImageUrl,
  speakText,
  generateSpokenText,
  matchesSearchAndFilters,
  getRasaVipakaVeeryaClue,
  getVeeryaBadgeClass,
} from './utils/drugHelpers';
import DrugDetailContent from './components/DrugDetailContent';
import FlashcardsView from './components/FlashcardsView';
import SwipeView from './components/SwipeView';
import QuizView from './components/QuizView';
import CompareModal from './components/CompareModal';

export default function App() {
  const [drugsData, setDrugsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('light');
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'flashcards' | 'swipe' | 'quiz'
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [ttsRate, setTtsRate] = useState(0.85);

  // Browse & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState('name'); // 'name' | 'family'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    rasa: '',
    veerya: '',
    vipaka: '',
    family: '',
    habit: '',
    status: 'all', // 'all' | 'unmastered' | 'mastered' | 'notes'
    bookmarksOnly: false,
  });

  // Selection & Modals
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [compareDrugs, setCompareDrugs] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [mnemonicGuideOpen, setMnemonicGuideOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showMnemonic, setShowMnemonic] = useState(() => {
    const saved = localStorage.getItem('ayurveda-show-mnemonic');
    return saved === null ? true : saved === 'true';
  });

  // Persisted user data
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [seenDrugsLocal, setSeenDrugsLocal] = useState([]);
  const [drugNotes, setDrugNotes] = useState({});

  // Swipe state
  const [swipeSettings, setSwipeSettings] = useState({
    noRepeat: false,
    randomOrder: true,
    repeatDontKnow: true,
  });
  const [swipeDeck, setSwipeDeck] = useState([]);
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [swipeFlipped, setSwipeFlipped] = useState(false);
  const [swipeHistory, setSwipeHistory] = useState([]);

  const searchInputRef = useRef(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}drugsinfo.json`)
      .then((res) => res.json())
      .then((data) => {
        const arr = Array.isArray(data) ? data : data.drugs || [];
        setDrugsData(arr);
        if (arr.length > 0) {
          const sortedFirst = [...arr].sort((a, b) =>
            (a.name || '').localeCompare(b.name || '')
          )[0];
          setSelectedDrug(sortedFirst);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch drugs data:', err);
        setLoading(false);
      });

    const savedTheme = localStorage.getItem('ayurveda-theme');
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      setTheme('dark');
    }

    const loadJson = (key, setter) => {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          setter(JSON.parse(raw));
        } catch (e) {}
      }
    };
    loadJson('ayurveda-bookmarks', setBookmarkedIds);
    loadJson('ayurveda-seen-drugs', setSeenDrugsLocal);
    loadJson('ayurveda-swipe-settings', setSwipeSettings);
    loadJson('ayurveda-drug-notes', setDrugNotes);
  }, []);

  useEffect(() => {
    localStorage.setItem('ayurveda-swipe-settings', JSON.stringify(swipeSettings));
  }, [swipeSettings]);

  useEffect(() => {
    if (theme === 'dark' || theme === 'black') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('ayurveda-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ayurveda-show-mnemonic', String(showMnemonic));
  }, [showMnemonic]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewImage) setPreviewImage(null);
        else if (mnemonicGuideOpen) setMnemonicGuideOpen(false);
        else if (compareModalOpen) setCompareModalOpen(false);
        else if (statsModalOpen) setStatsModalOpen(false);
        else if (mobileDetailOpen) setMobileDetailOpen(false);
        return;
      }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
        return;
      }
      if (e.key === '/' && activeTab === 'list') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, previewImage, mnemonicGuideOpen, compareModalOpen, statsModalOpen, mobileDetailOpen]);

  const toggleTheme = () =>
    setTheme((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'black';
      return 'light';
    });

  const toggleBookmark = (drugName, e) => {
    if (e) e.stopPropagation();
    setBookmarkedIds((prev) => {
      const updated = prev.includes(drugName)
        ? prev.filter((name) => name !== drugName)
        : [...prev, drugName];
      localStorage.setItem('ayurveda-bookmarks', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleKnown = (drugName) => {
    setSeenDrugsLocal((prev) => {
      const updated = prev.includes(drugName)
        ? prev.filter((n) => n !== drugName)
        : [...prev, drugName];
      localStorage.setItem('ayurveda-seen-drugs', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSaveNote = (drugName, text) => {
    setDrugNotes((prev) => {
      const updated = { ...prev };
      if (text) updated[drugName] = text;
      else delete updated[drugName];
      localStorage.setItem('ayurveda-drug-notes', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleCompare = (drug) => {
    setCompareDrugs((prev) => {
      if (prev.some((d) => d.name === drug.name)) {
        return prev.filter((d) => d.name !== drug.name);
      }
      if (prev.length >= 2) {
        return [prev[1], drug];
      }
      return [...prev, drug];
    });
  };

  const startSwipeSession = () => {
    let deck = [...drugsData];
    if (swipeSettings.noRepeat) {
      deck = deck.filter((d) => !seenDrugsLocal.includes(d.name));
    }
    if (swipeSettings.randomOrder) {
      deck = deck.sort(() => Math.random() - 0.5);
    }
    setSwipeDeck(deck);
    setSwipeIndex(0);
    setSwipeFlipped(false);
    setSwipeHistory([]);
  };

  useEffect(() => {
    if (drugsData.length > 0) {
      startSwipeSession();
    }
  }, [drugsData, swipeSettings.noRepeat, swipeSettings.randomOrder]);

  const handleSwipe = (isKnow, e) => {
    if (e) e.stopPropagation();
    const currentDrug = swipeDeck[swipeIndex];
    if (!currentDrug) return;

    setSwipeHistory((prev) => [
      ...prev,
      { index: swipeIndex, drug: currentDrug, isKnow, deckLength: swipeDeck.length },
    ]);

    if (isKnow) {
      setSeenDrugsLocal((prev) => {
        const updated = [...new Set([...prev, currentDrug.name])];
        localStorage.setItem('ayurveda-seen-drugs', JSON.stringify(updated));
        return updated;
      });
    } else if (swipeSettings.repeatDontKnow) {
      setSwipeDeck((prev) => [...prev, currentDrug]);
    }

    setSwipeFlipped(false);
    setTimeout(() => {
      setSwipeIndex((prev) => prev + 1);
    }, 140);
  };

  const handleUndoSwipe = () => {
    if (swipeHistory.length === 0) return;
    const last = swipeHistory[swipeHistory.length - 1];
    setSwipeHistory((prev) => prev.slice(0, -1));
    if (!last.isKnow && swipeSettings.repeatDontKnow) {
      setSwipeDeck((prev) => prev.slice(0, last.deckLength));
    }
    setSwipeIndex(last.index);
    setSwipeFlipped(false);
  };

  const familiesList = useMemo(() => {
    const set = new Set(drugsData.map((d) => d.family).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [drugsData]);

  const activeFilterCount = useMemo(() => {
    return [
      filters.rasa,
      filters.veerya,
      filters.vipaka,
      filters.family,
      filters.habit,
      filters.status !== 'all',
      filters.bookmarksOnly,
    ].filter(Boolean).length;
  }, [filters]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setFilters({
      rasa: '',
      veerya: '',
      vipaka: '',
      family: '',
      habit: '',
      status: 'all',
      bookmarksOnly: false,
    });
  };

  const processedDrugs = useMemo(() => {
    const filtered = drugsData.filter((d) => {
      if (!matchesSearchAndFilters(d, searchQuery, filters, bookmarkedIds)) return false;
      if (filters.status === 'mastered') return seenDrugsLocal.includes(d.name);
      if (filters.status === 'unmastered') return !seenDrugsLocal.includes(d.name);
      if (filters.status === 'notes') return Boolean(drugNotes[d.name]);
      return true;
    });
    if (sortMode === 'name') {
      filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortMode === 'family') {
      filtered.sort(
        (a, b) =>
          (a.family || '').localeCompare(b.family || '') ||
          (a.name || '').localeCompare(b.name || '')
      );
    }
    return filtered;
  }, [drugsData, searchQuery, filters, sortMode, bookmarkedIds, seenDrugsLocal, drugNotes]);

  const handleSelectDrug = (drug) => {
    setSelectedDrug(drug);
    if (window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
    if (ttsEnabled) {
      speakText(generateSpokenText(drug));
    }
  };

  const resetAllProgress = () => {
    setSeenDrugsLocal([]);
    localStorage.removeItem('ayurveda-seen-drugs');
    localStorage.removeItem('ayurveda-best-streak');
    setStatsModalOpen(false);
  };

  const navItems = [
    { id: 'list', label: 'Browse', icon: List },
    { id: 'flashcards', label: 'Flashcards', icon: BookOpen },
    { id: 'swipe', label: 'Swipe', icon: Layers },
    { id: 'quiz', label: 'Quiz', icon: HelpCircle },
  ];

  const surfaceClass =
    theme === 'black'
      ? 'bg-black text-slate-100'
      : theme === 'dark'
      ? 'bg-slate-900 text-slate-100'
      : 'bg-slate-50 text-slate-800';

  const cardBgClass =
    theme === 'black'
      ? 'bg-zinc-950 border-zinc-800'
      : theme === 'dark'
      ? 'bg-slate-800/90 border-slate-700'
      : 'bg-white border-slate-200';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 font-sans ${surfaceClass}`}>
      {/* Sticky Top Header */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-md border-b ${
          theme === 'black'
            ? 'bg-black/85 border-zinc-800'
            : theme === 'dark'
            ? 'bg-slate-900/85 border-slate-800'
            : 'bg-white/85 border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold font-serif shadow-sm shadow-emerald-600/30">
              अ
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight leading-none">
                AyurBotanica
              </h1>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Dravyaguna Reference
              </span>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
                    active
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon size={17} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {drugsData.length > 0 && (
              <button
                onClick={() => setStatsModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50 transition-colors"
                title="Study Progress"
              >
                <Sparkles size={14} />
                <span>
                  {seenDrugsLocal.length}/{drugsData.length}
                </span>
              </button>
            )}

            <button
              onClick={() => setTtsEnabled(!ttsEnabled)}
              className={`p-2 rounded-xl transition-colors ${
                ttsEnabled
                  ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
              }`}
              title={ttsEnabled ? 'Disable Auto-TTS' : 'Enable Auto-TTS on Tap'}
            >
              {ttsEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300 transition-colors"
              title={`Theme: ${theme} (click to switch)`}
            >
              {theme === 'light' ? (
                <Moon size={20} />
              ) : theme === 'dark' ? (
                <Moon size={20} fill="currentColor" />
              ) : (
                <Sun size={20} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 pb-24 md:pb-10">
        {loading && (
          <div className="flex flex-col justify-center items-center py-24 text-emerald-600 gap-3">
            <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-emerald-600"></div>
            <span className="font-medium text-sm">Loading Dravyaguna Materia Medica...</span>
          </div>
        )}

        {/* TAB 1: BROWSE (Master-Detail on Desktop, Grid/List + Sheet on Mobile) */}
        {!loading && activeTab === 'list' && (
          <div className="space-y-5">
            {/* Search & Toolbar */}
            <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
              <div className="relative flex-1 max-w-xl">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search name, botanical, rasa, karma, indications... (/)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-10 pr-10 py-2.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow ${
                    theme === 'black'
                      ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                      : theme === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400'
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Filter Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-3.5 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-2 transition-colors ${
                    showFilters || activeFilterCount > 0
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-300'
                      : `${cardBgClass} hover:bg-slate-100 dark:hover:bg-slate-800`
                  }`}
                >
                  <SlidersHorizontal size={16} />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-emerald-600 text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {/* Bookmarks Quick Filter */}
                <button
                  onClick={() =>
                    setFilters((f) => ({ ...f, bookmarksOnly: !f.bookmarksOnly }))
                  }
                  className={`px-3.5 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${
                    filters.bookmarksOnly
                      ? 'bg-rose-50 border-rose-300 text-rose-600 dark:bg-rose-900/30 dark:border-rose-800 dark:text-rose-300'
                      : `${cardBgClass} hover:bg-slate-100 dark:hover:bg-slate-800`
                  }`}
                >
                  <Bookmark size={15} fill={filters.bookmarksOnly ? 'currentColor' : 'none'} />
                  <span>Saved ({bookmarkedIds.length})</span>
                </button>

                {/* Sort Select */}
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value)}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 ${cardBgClass}`}
                >
                  <option value="name">Sort: Name</option>
                  <option value="family">Sort: Family</option>
                </select>

                {/* Random Drug ("Surprise Me") */}
                <button
                  onClick={() => {
                    const list = processedDrugs.length > 0 ? processedDrugs : drugsData;
                    if (list.length === 0) return;
                    const pick = list[Math.floor(Math.random() * list.length)];
                    handleSelectDrug(pick);
                  }}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${cardBgClass} hover:bg-slate-100 dark:hover:bg-slate-800`}
                  title="Pick a random drug to study"
                >
                  <Shuffle size={15} className="text-emerald-500" />
                  <span className="hidden sm:inline">Random</span>
                </button>

                {/* Grid / List Toggle */}
                <div className="flex bg-slate-200/60 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-500'
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid size={17} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'list'
                        ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-500'
                    }`}
                    title="List View"
                  >
                    <List size={17} />
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Filter Panel */}
            {showFilters && (
              <div className={`p-4 rounded-2xl border space-y-4 animation-fadeIn ${cardBgClass}`}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Rasa */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Rasa (रस)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {RASA_OPTIONS.map((r) => (
                        <button
                          key={r.value}
                          onClick={() =>
                            setFilters((f) => ({
                              ...f,
                              rasa: f.rasa === r.value ? '' : r.value,
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                            filters.rasa === r.value
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Veerya & Vipaka */}
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                        Veerya (वीर्य)
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {VEERYA_OPTIONS.map((v) => (
                          <button
                            key={v.value}
                            onClick={() =>
                              setFilters((f) => ({
                                ...f,
                                veerya: f.veerya === v.value ? '' : v.value,
                              }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                              filters.veerya === v.value
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                        Vipaka (विपाक)
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {VIPAKA_OPTIONS.map((v) => (
                          <button
                            key={v.value}
                            onClick={() =>
                              setFilters((f) => ({
                                ...f,
                                vipaka: f.vipaka === v.value ? '' : v.value,
                              }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                              filters.vipaka === v.value
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Family & Habit */}
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Botanical Family
                      </label>
                      <select
                        value={filters.family}
                        onChange={(e) =>
                          setFilters((f) => ({ ...f, family: e.target.value }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${cardBgClass}`}
                      >
                        <option value="">All Families ({familiesList.length})</option>
                        {familiesList.map((fam) => (
                          <option key={fam} value={fam}>
                            {fam}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                        Habit (स्वरूप)
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {HABIT_OPTIONS.map((h) => (
                          <button
                            key={h.value}
                            onClick={() =>
                              setFilters((f) => ({
                                ...f,
                                habit: f.habit === h.value ? '' : h.value,
                              }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                              filters.habit === h.value
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            {h.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Study Status Filter */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
                      Progress:
                    </span>
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'unmastered', label: 'To Review' },
                      { id: 'mastered', label: 'Mastered' },
                      { id: 'notes', label: 'With Notes' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setFilters((f) => ({ ...f, status: s.id }))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                          filters.status === s.id
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {(activeFilterCount > 0 || searchQuery) && (
                    <button
                      onClick={clearAllFilters}
                      className="text-xs font-semibold text-rose-500 hover:underline"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Result Count */}
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Showing <strong className="text-slate-700 dark:text-slate-200">{processedDrugs.length}</strong> of {drugsData.length} drugs
              </span>
              {compareDrugs.length > 0 && (
                <button
                  onClick={() => setCompareModalOpen(true)}
                  className="text-amber-600 dark:text-amber-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <GitCompare size={14} /> Compare ({compareDrugs.length}/2)
                </button>
              )}
            </div>

            {/* Master-Detail Layout */}
            {processedDrugs.length === 0 ? (
              <div className="text-center py-16 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
                <p className="text-slate-500">No drugs match your search or filters.</p>
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Drug Cards / List */}
                <div
                  className={`lg:col-span-7 ${
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                      : 'space-y-2.5'
                  }`}
                >
                  {processedDrugs.map((drug) => {
                    const isBookmarked = bookmarkedIds.includes(drug.name);
                    const isKnown = seenDrugsLocal.includes(drug.name);
                    const isSelected = selectedDrug?.name === drug.name;
                    const hasNote = Boolean(drugNotes[drug.name]);
                    const imageUrl = getImageUrl(drug.image);

                    const clue = getRasaVipakaVeeryaClue(drug);

                    return (
                      <div
                        key={drug.name}
                        onClick={() => handleSelectDrug(drug)}
                        className={`rounded-2xl border p-3.5 cursor-pointer transition-all flex items-center gap-3.5 ${
                          isSelected
                            ? 'border-emerald-500 ring-2 ring-emerald-500/20 ' + cardBgClass
                            : cardBgClass + ' hover:border-emerald-300 dark:hover:border-emerald-700'
                        }`}
                      >
                        {/* Thumbnail (click to preview on desktop) */}
                        {imageUrl ? (
                          <div
                            className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 group/thumb"
                            onClick={(e) => {
                              if (window.innerWidth >= 1024) {
                                e.stopPropagation();
                                setSelectedDrug(drug);
                                setPreviewImage(imageUrl);
                              }
                            }}
                            title="Click to preview image"
                          >
                            <img
                              src={imageUrl}
                              alt={drug.name}
                              loading="lazy"
                              className="w-full h-full object-cover lg:cursor-zoom-in group-hover/thumb:scale-105 transition-transform duration-200"
                            />
                            <div className="hidden lg:flex absolute inset-0 bg-black/35 items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity pointer-events-none">
                              <Search className="text-white" size={18} />
                            </div>
                          </div>
                        ) : (
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 font-serif font-bold text-lg shrink-0">
                            {drug.name?.[0]}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h2 className="font-bold text-base sm:text-lg truncate">
                              {drug.name}
                            </h2>
                            {isKnown && (
                              <CheckCircle2
                                size={15}
                                className="text-emerald-500 shrink-0"
                                title="Mastered"
                              />
                            )}
                            {hasNote && (
                              <StickyNote
                                size={14}
                                className="text-amber-500 shrink-0"
                                title="Has personal note"
                              />
                            )}
                          </div>
                          <p className="text-xs sm:text-sm italic text-slate-500 dark:text-slate-400 truncate">
                            {drug.botanical}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            {drug.family && (
                              <span className="text-[11px] bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-300 truncate max-w-[140px]">
                                {drug.family}
                              </span>
                            )}
                            {drug.veerya && (
                              <span
                                className={`text-[11px] font-serif px-2 py-0.5 rounded-md border ${getVeeryaBadgeClass(
                                  drug.veerya
                                )}`}
                              >
                                {drug.veerya}
                              </span>
                            )}
                            {clue && (
                              <span
                                title={clue.label}
                                className="text-[11px] font-bold tracking-wide bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200/70 dark:border-emerald-800/50"
                              >
                                {clue.code}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={(e) => toggleBookmark(drug.name, e)}
                          className={`p-2 rounded-xl shrink-0 transition-colors ${
                            isBookmarked
                              ? 'text-rose-500 bg-rose-50 dark:bg-rose-900/20'
                              : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                        >
                          {isBookmarked ? (
                            <BookmarkCheck size={18} fill="currentColor" />
                          ) : (
                            <Bookmark size={18} />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Right: Sticky Desktop Inspector Panel */}
                <div
                  className={`hidden lg:block lg:col-span-5 sticky top-20 rounded-3xl border p-6 shadow-sm max-h-[calc(100vh-6.5rem)] overflow-y-auto custom-scrollbar ${cardBgClass}`}
                >
                  {selectedDrug ? (
                    <div className="space-y-4">
                      <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                        <h2 className="text-2xl font-extrabold">{selectedDrug.name}</h2>
                        <p className="text-sm italic text-slate-500 dark:text-slate-400">
                          {selectedDrug.botanical}
                          {selectedDrug.family ? ` · ${selectedDrug.family}` : ''}
                        </p>
                      </div>
                      <DrugDetailContent
                        drug={selectedDrug}
                        theme={theme}
                        isBookmarked={bookmarkedIds.includes(selectedDrug.name)}
                        onToggleBookmark={toggleBookmark}
                        isKnown={seenDrugsLocal.includes(selectedDrug.name)}
                        onToggleKnown={toggleKnown}
                        isCompared={compareDrugs.some((d) => d.name === selectedDrug.name)}
                        onToggleCompare={toggleCompare}
                        note={drugNotes[selectedDrug.name] || ''}
                        onSaveNote={handleSaveNote}
                        onPreviewImage={setPreviewImage}
                        compact
                      />
                    </div>
                  ) : (
                    <div className="text-center py-16 text-slate-400">
                      Select any drug to view full Dravyaguna details.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: FLASHCARDS */}
        {!loading && activeTab === 'flashcards' && (
          <FlashcardsView
            drugsData={drugsData}
            theme={theme}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
            bookmarkedIds={bookmarkedIds}
            seenDrugs={seenDrugsLocal}
            onToggleBookmark={toggleBookmark}
            onToggleKnown={toggleKnown}
            onPreviewImage={setPreviewImage}
            showMnemonic={showMnemonic}
            onToggleMnemonic={() => setShowMnemonic((v) => !v)}
            onOpenMnemonicGuide={() => setMnemonicGuideOpen(true)}
          />
        )}

        {/* TAB 3: SWIPE */}
        {!loading && activeTab === 'swipe' && (
          <SwipeView
            swipeDeck={swipeDeck}
            swipeIndex={swipeIndex}
            swipeFlipped={swipeFlipped}
            setSwipeFlipped={setSwipeFlipped}
            swipeSettings={swipeSettings}
            setSwipeSettings={setSwipeSettings}
            onStartSession={startSwipeSession}
            onSwipe={handleSwipe}
            onUndoSwipe={handleUndoSwipe}
            canUndo={swipeHistory.length > 0}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={toggleBookmark}
            theme={theme}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
            onPreviewImage={setPreviewImage}
            showMnemonic={showMnemonic}
            onToggleMnemonic={() => setShowMnemonic((v) => !v)}
            onOpenMnemonicGuide={() => setMnemonicGuideOpen(true)}
          />
        )}

        {/* TAB 4: QUIZ */}
        {!loading && activeTab === 'quiz' && (
          <QuizView
            drugsData={drugsData}
            bookmarkedIds={bookmarkedIds}
            theme={theme}
            ttsEnabled={ttsEnabled}
            onPreviewImage={setPreviewImage}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className={`md:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-lg pb-safe ${
          theme === 'black'
            ? 'bg-black/90 border-zinc-800'
            : theme === 'dark'
            ? 'bg-slate-900/90 border-slate-800'
            : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Compare Pill */}
      {compareDrugs.length > 0 && activeTab === 'list' && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-30 flex items-center gap-2 bg-slate-900 dark:bg-emerald-600 text-white px-4 py-2.5 rounded-2xl shadow-xl">
          <GitCompare size={17} />
          <span className="text-xs sm:text-sm font-semibold">
            {compareDrugs.map((d) => d.name).join(' vs ')}
          </span>
          {compareDrugs.length === 2 && (
            <button
              onClick={() => setCompareModalOpen(true)}
              className="ml-1 px-2.5 py-1 rounded-lg bg-emerald-500 dark:bg-white dark:text-emerald-700 text-white text-xs font-bold"
            >
              Compare
            </button>
          )}
          <button
            onClick={() => setCompareDrugs([])}
            className="p-1 hover:opacity-75"
            aria-label="Clear compare"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Mobile / Tablet Drug Detail Sheet */}
      {mobileDetailOpen && selectedDrug && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center animation-fadeIn"
          onClick={() => setMobileDetailOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl border shadow-2xl overflow-hidden ${cardBgClass}`}
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">{selectedDrug.name}</h2>
                <p className="text-xs sm:text-sm italic text-slate-500 dark:text-slate-400">
                  {selectedDrug.botanical}
                  {selectedDrug.family ? ` · ${selectedDrug.family}` : ''}
                </p>
              </div>
              <button
                onClick={() => setMobileDetailOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto custom-scrollbar">
              <DrugDetailContent
                drug={selectedDrug}
                theme={theme}
                isBookmarked={bookmarkedIds.includes(selectedDrug.name)}
                onToggleBookmark={toggleBookmark}
                isKnown={seenDrugsLocal.includes(selectedDrug.name)}
                onToggleKnown={toggleKnown}
                isCompared={compareDrugs.some((d) => d.name === selectedDrug.name)}
                onToggleCompare={toggleCompare}
                note={drugNotes[selectedDrug.name] || ''}
                onSaveNote={handleSaveNote}
                onPreviewImage={setPreviewImage}
              />
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {compareModalOpen && (
        <CompareModal
          drugs={compareDrugs}
          theme={theme}
          onClose={() => setCompareModalOpen(false)}
          onRemove={(name) => {
            setCompareDrugs((prev) => {
              const next = prev.filter((d) => d.name !== name);
              if (next.length === 0) setCompareModalOpen(false);
              return next;
            });
          }}
        />
      )}

      {/* Study Progress Modal */}
      {statsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animation-fadeIn"
          onClick={() => setStatsModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl space-y-5 ${cardBgClass}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-500" /> Study Progress
              </h3>
              <button
                onClick={() => setStatsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>Mastered Drugs</span>
                <span>
                  {seenDrugsLocal.length} / {drugsData.length}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{
                    width: `${
                      drugsData.length
                        ? Math.round((seenDrugsLocal.length / drugsData.length) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70">
                <span className="text-2xl font-extrabold text-rose-500 block">
                  {bookmarkedIds.length}
                </span>
                <span className="text-xs text-slate-500">Saved Drugs</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70">
                <span className="text-2xl font-extrabold text-amber-500 block">
                  {Object.keys(drugNotes).length}
                </span>
                <span className="text-xs text-slate-500">Personal Notes</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Audio Speed (TTS)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[0.75, 0.85, 1.0, 1.25].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setTtsRate(rate)}
                    className={`py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      ttsRate === rate
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={resetAllProgress}
              className="w-full py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw size={15} /> Reset Mastery & Quiz Streak
            </button>
          </div>
        </div>
      )}

      {/* Mnemonic Guide Modal */}
      {mnemonicGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animation-fadeIn"
          onClick={() => setMnemonicGuideOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl space-y-4 ${cardBgClass}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Mnemonic Code Guide (e.g. KaKU)</h3>
              <button
                onClick={() => setMnemonicGuideOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Format: <strong>[Rasa][Vipaka][Veerya]</strong> — e.g. <strong>KaKU</strong> = Kashaya, Katu, Ushna.
            </p>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70 space-y-1">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 block uppercase">Rasa</span>
                <p><strong>M</strong> · Madhura</p>
                <p><strong>A</strong> · Amla</p>
                <p><strong>L</strong> · Lavana</p>
                <p><strong>K</strong> · Katu</p>
                <p><strong>T</strong> · Tikta</p>
                <p><strong>Ka</strong> · Kashaya</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70 space-y-1">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 block uppercase">Vipaka</span>
                <p><strong>M</strong> · Madhura</p>
                <p><strong>A</strong> · Amla</p>
                <p><strong>K</strong> · Katu</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70 space-y-1">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 block uppercase">Veerya</span>
                <p className="text-orange-600 dark:text-orange-400"><strong>U</strong> · Ushna</p>
                <p className="text-sky-600 dark:text-sky-400"><strong>S</strong> · Sheeta</p>
                <p className="text-teal-600 dark:text-teal-400"><strong>An</strong> · Anushna</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scroll-to-Top Floating Button */}
      {showScrollTop && activeTab === 'list' && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-20 md:bottom-6 left-4 sm:left-6 z-30 p-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/30 transition-all"
          title="Back to top"
          aria-label="Back to top"
        >
          <ArrowUp size={18} />
        </button>
      )}

      {/* Global Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 animation-fadeIn"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-5xl max-h-full flex items-center justify-center">
            <button
              className="absolute -top-12 right-0 sm:-right-12 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewImage(null);
              }}
            >
              <X size={24} />
            </button>
            <img
              src={previewImage}
              alt="Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}

      {/* Global Styles */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom, 0px);
        }
        .animation-fadeIn {
          animation: fadeIn 0.28s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 20px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #475569;
        }
      `,
        }}
      />
    </div>
  );
}
