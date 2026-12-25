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

export const speakText = (text, e) => {
  if (e) e.stopPropagation();
  if (!('speechSynthesis' in window)) {
    alert('Text-to-Speech is not supported in this browser.');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = 0.85;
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
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    const fields = [
      drug.name,
      drug.botanical,
      drug.family,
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

