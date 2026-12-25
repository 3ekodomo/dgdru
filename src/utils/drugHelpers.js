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
