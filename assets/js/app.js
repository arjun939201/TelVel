/* TelVel - Linguistic Corpus Loader, Search Engine & UI Utilities */

const TelVel = (() => {
  const CACHE = {};

  function basePath() {
    return window.location.pathname.includes('/pages/') ? '../' : './';
  }

  function encodeRelPath(relPath) {
    return relPath
      .split('/')
      .filter(Boolean)
      .map(seg => encodeURIComponent(seg))
      .join('/');
  }

  async function fetchText(relPath) {
    const url = basePath() + encodeRelPath(relPath);
    if (CACHE[url]) return CACHE[url];
    try {
      const res = await fetch(url);
      if (!res.ok) return '';
      const txt = await res.text();
      CACHE[url] = txt;
      return txt;
    } catch {
      return '';
    }
  }

  async function fetchJson(relPath) {
    const url = basePath() + encodeRelPath(relPath);
    if (CACHE[url]) return CACHE[url];
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      CACHE[url] = data;
      return data;
    } catch {
      return null;
    }
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlight(text, query) {
    const safe = esc(text);
    if (!query) return safe;
    const escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escapedQ})`, 'gi'), '<mark>$1</mark>');
  }

  function parseBnDictionaryText(raw) {
    if (!raw) return [];
    const clean = raw.replace(/^\uFEFF/, '');
    const entries = [];

    for (const line of clean.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || /^(page|pg\.?)\s*\d+/i.test(trimmed)) continue;

      const match = trimmed.match(/^(.+?)\s*(?:[-–—:=|]|\t+)\s*(.+)$/);
      const word = (match ? match[1] : trimmed).trim();
      const meaning = (match ? match[2] : '').trim();

      if (!word) continue;
      entries.push({
        word,
        meaning,
        element: 'noun',
        elementTe: 'పేరుకలు',
        elementEn: 'Nouns',
        morphology: 'బంగారు నేలలు (1–450)',
        examples: []
      });
    }
    return entries;
  }

  // Load unified corpus organized strictly by linguistic elements (నుడిపాయలు & మాటకట్టు)
  async function loadAllDictionary() {
    if (CACHE.allDict) return CACHE.allDict;

    const master = await fetchJson('data/corpus/06_master_linguistic_corpus/telvel_linguistic_corpus.json');
    const list = [];

    if (Array.isArray(master) && master.length > 0) {
      for (const item of master) {
        list.push({
          word: item.term || '',
          meaning: item.meaning || '',
          element: item.element || 'noun',
          elementTe: item.element_te || 'పేరుకలు',
          elementEn: item.element_en || 'Nouns',
          morphology: item.morphology || 'మూలపదం (Base Lexeme)',
          examples: Array.isArray(item.examples) ? item.examples : []
        });
      }
    }

    // Try exact archive casing first, then lowercase fallback
    let bnRaw = await fetchText('data/corpus/BN Text (1 to 450).txt');
    if (!bnRaw) {
      bnRaw = await fetchText('data/corpus/Bn Text (1 to 450).txt');
    }

    if (bnRaw) {
      const bnEntries = parseBnDictionaryText(bnRaw);
      const seen = new Set(list.map(e => e.word.trim()));
      for (const entry of bnEntries) {
        if (!seen.has(entry.word)) {
          seen.add(entry.word);
          list.push(entry);
        }
      }
    }

    CACHE.allDict = list;
    return CACHE.allDict;
  }

  function parseNumberedTexts(raw, tag, source) {
    if (!raw) return [];
    const items = [];
    const parts = raw.split(/\n(?=\d+\.\s+)/).map(p => p.trim()).filter(Boolean);
    for (const p of parts) {
      const lines = p.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) continue;
      items.push({
        id: source + '-' + items.length,
        title: lines[0].replace(/^\d+\.\s*/, ''),
        body: lines.slice(1).join('\n'),
        glossary: '',
        tag,
        source
      });
    }
    return items;
  }

  function splitArticleAndGlossary(raw, id, tag, source) {
    const lines = raw.trim().split('\n');
    const title = lines[0].replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
    const rest = lines.slice(1).join('\n').trim();
    const match = rest.match(/\n\s*([\*]?\([^()]*=[^()]*\)[\*]?)\s*$/);
    let body = rest;
    let glossary = '';
    if (match && (match[1].match(/=/g) || []).length >= 2) {
      glossary = match[1].replace(/^\*?\(|\)\*?$/g, '').trim();
      body = rest.slice(0, match.index).trim();
    }
    return { id, title, body: body || rest, glossary, tag, source };
  }

  async function loadAllArticles() {
    if (CACHE.allArticles) return CACHE.allArticles;

    const articleFiles = [
      ['data/corpus/05_discourse_and_texts/modern_expressibility_essay.txt', 'వ్యాసం (Essay)', 'మేలిమి తెలుగు'],
      ['data/corpus/05_discourse_and_texts/lifelong_learner_essay.txt', 'వ్యాసం (Essay)', 'మేలిమి తెలుగు'],
      ['data/corpus/05_discourse_and_texts/ai_and_internet_essays.txt', 'విజ్ఞానం (Knowledge)', 'మేలిమి తెలుగు'],
      ['data/corpus/05_discourse_and_texts/software_solutions_modern_workplace.txt', 'విజ్ఞానం (Knowledge)', 'మేలిమి తెలుగు'],
      ['data/corpus/05_discourse_and_texts/world_news_digest_nov2026.txt', 'వార్త / విశ్లేషణ', 'ఒలవు క్రోచిదాలు'],
      ['data/corpus/05_discourse_and_texts/global_economy_and_gdp_2026.txt', 'వార్త / విశ్లేషణ', 'రోకోటి'],
      ['data/corpus/05_discourse_and_texts/yuga_yugeen_bharat_museum.txt', 'వార్త / విశ్లేషణ', 'క్రోచిదాలు'],
      ['data/corpus/05_discourse_and_texts/social_media_ban_for_minors.txt', 'వ్యాసం (Essay)', 'సామాజిక విశ్లేషణ'],
      ['data/corpus/05_discourse_and_texts/protests_and_regime_change_analysis.txt', 'వార్త / విశ్లేషణ', 'ప్రెమ్మాట విశ్లేషణ'],
      ['data/corpus/05_discourse_and_texts/secularism_and_national_identity.txt', 'వ్యాసం (Essay)', 'కాకడెర్మి'],
      ['data/corpus/05_discourse_and_texts/world_mental_health_day.txt', 'విజ్ఞానం (Knowledge)', 'ససిమి కోటి'],
      ['data/corpus/05_discourse_and_texts/international_security_crisis.txt', 'వార్త / విశ్లేషణ', 'ప్రెమ్మాట కోటి'],
      ['data/corpus/05_discourse_and_texts/unemployment_crisis_analysis.txt', 'వార్త / విశ్లేషణ', 'రోకోటి'],
      ['data/corpus/05_discourse_and_texts/nature_and_geography_features.txt', 'విజ్ఞానం (Knowledge)', 'ఐకలి & పేర్బైలు'],
      ['data/corpus/05_discourse_and_texts/journalism_and_geopolitics_reports.txt', 'వార్త / విశ్లేషణ', 'వనికరం'],
      ['data/corpus/05_discourse_and_texts/melimi_telugu_manifesto_intro.txt', 'వ్యాసం (Essay)', 'పరిచయం'],
      ['data/corpus/05_discourse_and_texts/raavakuvalu_part_1_paridora.txt', 'వాకువ (Story)', 'రావాకువలు'],
      ['data/corpus/05_discourse_and_texts/raavakuvalu_part_2_velugukootam.txt', 'వాకువ (Story)', 'రావాకువలు'],
      ['data/corpus/03_semantic_relations/dravidian_etymology_and_cognates.txt', 'నుడి పరిశోధన', 'వెదాయి'],
      ['data/corpus/03_semantic_relations/comparative_pronoun_declensions.txt', 'నుడి పరిశోధన', 'తులనాత్మక పట్టిక'],
      ['data/corpus/04_idioms_and_phrases/proverbial_sentences_and_maxims.txt', 'ఉటంకనాలు', 'సూక్తులు']
    ];

    const [shortEssaysRaw, fablesRaw, ...fileTexts] = await Promise.all([
      fetchText('data/corpus/05_discourse_and_texts/short_essays_basic.txt'),
      fetchText('data/corpus/05_discourse_and_texts/moral_fables.txt'),
      ...articleFiles.map(([path]) => fetchText(path))
    ]);

    const list = [];
    articleFiles.forEach(([path, tag, src], idx) => {
      if (fileTexts[idx]) {
        list.push(splitArticleAndGlossary(fileTexts[idx], 'art-' + idx, tag, src));
      }
    });

    list.push(...parseNumberedTexts(shortEssaysRaw, 'వ్యాసం (Essay)', 'అవి ఇవి'));
    list.push(...parseNumberedTexts(fablesRaw, 'వాకువ (Story)', 'నీతి కథలు'));

    CACHE.allArticles = list;
    return list;
  }

  function parseGrammarSections(raw, sourceLabel) {
    if (!raw) return [];
    const sections = [];
    const blocks = raw.split(/\n(?=\d+\.\s+|\*\*[^*]+\*\*)/).map(b => b.trim()).filter(Boolean);
    for (const b of blocks) {
      if (b.startsWith('#') || b.length < 30) continue;
      const lines = b.split('\n');
      const title = lines[0].replace(/\*\*/g, '').trim();
      const body = lines.slice(1).join('\n').trim();
      if (title && body) {
        sections.push({ title, body, source: sourceLabel });
      }
    }
    return sections;
  }

  return {
    fetchText,
    fetchJson,
    esc,
    highlight,
    loadAllDictionary,
    loadAllArticles,
    parseGrammarSections
  };
})();
