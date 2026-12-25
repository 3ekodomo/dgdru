export const RASA_OPTIONS = [
  { label: 'मधुर (Madhura)', value: 'मधुर' },
  { label: 'अम्ल (Amla)', value: 'अम्ल' },
  { label: 'लवण (Lavana)', value: 'लवण' },
  { label: 'कटु (Katu)', value: 'कटु' },
  { label: 'तिक्त (Tikta)', value: 'तिक्त' },
  { label: 'कषाय (Kashaya)', value: 'कषाय' },
];

export const VEERYA_OPTIONS = [
  { label: 'उष्ण (Ushna)', value: 'उष्ण' },
  { label: 'शीत (Sheeta)', value: 'शीत' },
  { label: 'अनुष्णशीत (Anushnasheeta)', value: 'अनुष्णशीत' },
];

export const VIPAKA_OPTIONS = [
  { label: 'मधुर (Madhura)', value: 'मधुर' },
  { label: 'कटु (Katu)', value: 'कटु' },
  { label: 'अम्ल (Amla)', value: 'अम्ल' },
];

export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith('http')) return imagePath;
  return `https://raw.githubusercontent.com/3ekodomo/dgdru/refs/heads/main/${imagePath}`;
};

export const getWikimediaUrl = (botanical) => {
  if (!botanical) return '#';
  const primaryName = botanical.split('/')[0].trim();
  const query = encodeURIComponent(primaryName).replace(/%20/g, '+');
  return `https://commons.wikimedia.org/w/index.php?search=${query}&title=Special%3AMediaSearch&type=image`;
};

export const getFOIUrl = (botanical) => {
  if (!botanical) return '#';
  const primaryName = botanical.split('/')[0].trim();
  const query = encodeURIComponent(primaryName).replace(/%20/g, '+');
  return `https://www.flowersofindia.net/risearch/search.php?query=${query}&stpos=0&stype=AND`;
};

export const getPlantnetUrl = (botanical) => {
  if (!botanical) return '#';
  const primaryName = botanical.split('/')[0].trim();
  const query = encodeURIComponent(primaryName);
  return `https://identify.plantnet.org/k-world-flora/species?search=${query}&sortBy=name&sortOrder=asc`;
};

export const speakText = (text, e, rate = 0.85) => {
  if (e) e.stopPropagation();
  if (!('speechSynthesis' in window)) {
    alert('Text-to-Speech is not supported in this browser.');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
};

export const stopSpeaking = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

export const generateSpokenText = (drug) => {
  if (!drug) return '';
  let text = `${drug.name || ''}. `;
  if (drug.botanical) text += `Botanical name: ${drug.botanical}. `;
  if (drug.family) text += `Family: ${drug.family}. `;
  if (drug.indications) text += `Indications: ${drug.indications}. `;
  if (drug.info) text += `${drug.info}`;
  return text;
};

export const HABIT_OPTIONS = [
  { label: 'Herb', value: 'herb' },
  { label: 'Shrub', value: 'shrub' },
  { label: 'Tree', value: 'tree' },
  { label: 'Climber', value: 'climb' },
];

export const matchesSearchAndFilters = (drug, searchQuery, filters, bookmarkedIds) => {
  if (filters.bookmarksOnly && !bookmarkedIds.includes(drug.name)) {
    return false;
  }
  if (filters.family && drug.family !== filters.family) {
    return false;
  }
  if (filters.veerya && !(drug.veerya || '').includes(filters.veerya)) {
    return false;
  }
  if (filters.vipaka && !(drug.vipaka || '').includes(filters.vipaka)) {
    return false;
  }
  if (filters.rasa && !(drug.rasa || '').includes(filters.rasa)) {
    return false;
  }
  if (filters.habit && !(drug.habit || '').toLowerCase().includes(filters.habit)) {
    return false;
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    const fields = [
      drug.name,
      drug.botanical,
      drug.family,
      drug.synonyms,
      drug.habit,
      drug.rasa,
      drug.guna,
      drug.veerya,
      drug.vipaka,
      drug.agrya,
      drug.karma,
      drug.dosha,
      drug.indications,
      drug.parts,
      drug.info,
    ];
    return fields.some((f) => f && f.toLowerCase().includes(q));
  }
  return true;
};

export const getVeeryaColorClass = (veerya) => {
  if (!veerya) return 'text-slate-700 dark:text-slate-300';
  if (veerya.includes('अनुष्ण')) {
    return 'text-teal-700 dark:text-teal-300 font-semibold';
  }
  if (veerya.includes('उष्ण')) {
    return 'text-orange-600 dark:text-orange-400 font-semibold';
  }
  if (veerya.includes('शीत')) {
    return 'text-sky-600 dark:text-sky-400 font-semibold';
  }
  return 'text-slate-700 dark:text-slate-300';
};

export const getVeeryaBadgeClass = (veerya) => {
  if (!veerya) return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
  if (veerya.includes('अनुष्ण')) {
    return 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60';
  }
  if (veerya.includes('उष्ण')) {
    return 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60';
  }
  if (veerya.includes('शीत')) {
    return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60';
  }
  return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
};

export const getRasaTextColorClass = (rasa) => {
  if (!rasa) return 'text-slate-700 dark:text-slate-300';
  const first = rasa.split(',')[0].trim();
  if (first.includes('मधुर')) return 'text-rose-600 dark:text-rose-400 font-semibold';
  if (first.includes('अम्ल') || first.includes('आम्ल')) return 'text-amber-600 dark:text-amber-400 font-semibold';
  if (first.includes('लवण')) return 'text-sky-600 dark:text-sky-400 font-semibold';
  if (first.includes('कटु')) return 'text-red-600 dark:text-red-400 font-semibold';
  if (first.includes('तिक्त')) return 'text-emerald-600 dark:text-emerald-400 font-semibold';
  if (first.includes('कषाय')) return 'text-amber-700 dark:text-amber-300 font-semibold';
  return 'text-emerald-700 dark:text-emerald-300 font-semibold';
};

const RASA_CLUE_MAP = [
  { match: 'कषाय', code: 'Ka', name: 'Kashaya' },
  { match: 'मधुर', code: 'M', name: 'Madhura' },
  { match: 'अम्ल', code: 'A', name: 'Amla' },
  { match: 'आम्ल', code: 'A', name: 'Amla' },
  { match: 'लवण', code: 'L', name: 'Lavana' },
  { match: 'कटु', code: 'K', name: 'Katu' },
  { match: 'तिक्त', code: 'T', name: 'Tikta' },
];

const VIPAKA_CLUE_MAP = [
  { match: 'मधुर', code: 'M', name: 'Madhura' },
  { match: 'अम्ल', code: 'A', name: 'Amla' },
  { match: 'आम्ल', code: 'A', name: 'Amla' },
  { match: 'कटु', code: 'K', name: 'Katu' },
];

const VEERYA_CLUE_MAP = [
  { match: 'अनुष्णशीत', code: 'An', name: 'Anushnasheeta' },
  { match: 'अनुष्ण', code: 'An', name: 'Anushna' },
  { match: 'उष्ण', code: 'U', name: 'Ushna' },
  { match: 'शीत', code: 'S', name: 'Sheeta' },
];

export const getRasaVipakaVeeryaClue = (drug) => {
  if (!drug) return null;

  let rasaItem = null;
  if (drug.rasa) {
    if (drug.rasa.includes('प्रधान')) {
      const pradhanaPart = drug.rasa.split(',').find((p) => p.includes('प्रधान')) || drug.rasa;
      rasaItem = RASA_CLUE_MAP.find((r) => pradhanaPart.includes(r.match));
    }
    if (!rasaItem) {
      const firstRasa = drug.rasa.split(',')[0].trim();
      rasaItem = RASA_CLUE_MAP.find((r) => firstRasa.includes(r.match));
    }
  }

  const vipakaItem = drug.vipaka
    ? VIPAKA_CLUE_MAP.find((v) => drug.vipaka.includes(v.match))
    : null;

  const veeryaItem = drug.veerya
    ? VEERYA_CLUE_MAP.find((v) => drug.veerya.includes(v.match))
    : null;

  if (!rasaItem && !vipakaItem && !veeryaItem) return null;

  const code = `${rasaItem?.code || '?'}${vipakaItem?.code || '?'}${veeryaItem?.code || '?'}`;
  const label = [rasaItem?.name, vipakaItem?.name, veeryaItem?.name].filter(Boolean).join(', ');

  return { code, label };
};

