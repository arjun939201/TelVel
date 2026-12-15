/* TelVel - Unified Data Loader, Corpus Parser & UI Utilities */

const TelVel = (() => {
  const CACHE = {};

  function basePath() {
    return window.location.pathname.includes('/pages/') ? '../' : './';
  }

  async function fetchText(relPath) {
    const url = basePath() + relPath;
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
    const url = basePath() + relPath;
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

  const CATEGORY_LABELS = {
    melimi_core: 'మేలిమి మాటోలి (Core)',
    everyday_melimi: 'తందరసు వాడుక (Everyday)',
    contextual_glossary: 'సందర్భోచిత మాటోలి',
    general_lexicon: 'పెను తెల్లడి (General)',
    antonym_pairs: 'సాటెదిరి జంటలు',
    structured_entry: 'మేలిమి తెల్లడి (Structured)',
    technology_and_software: 'సాంకేతిక & నెంతాది',
    mobile_and_hardware: 'చేవీనపు మాటోలి',
    engineering_and_manufacturing: 'మరగారం (Engineering)',
    politics_and_governance: 'ప్రెమ్మాటం (Politics)',
    law_crime_and_justice: 'చట్టం & పాటి (Law)',
    logic_and_reasoning: 'కతన (Logic)',
    emotions_and_psychology: 'మెదలాలు (Emotions)',
    weather_and_networks: 'కరోలి & వలకట్టు',
    war_and_defense: 'పోరు మాటోలి',
    time_and_calendar: 'కారు మాటోలి',
    space_and_isro: 'మిన్ను & ఇస్రో',
    noun: 'పేరుక (Noun)',
    pronoun: 'మఱుపేరుక (Pronoun)',
    verb: 'చైవు (Verb)',
    adjective: 'తనారం (Adjective)',
    adverb: 'చేరణ (Adverb)',
    synonym: 'సాటిమాటలు (Synonym)',
    antonym: 'సాటెదిరి (Antonym)',
    homonym: 'నెఱమాట (Homonym)',
    interjection: 'ఉలికుమాట (Interjection)',
    conjunction: 'కలుపుమాట (Conjunction)',
    preposition: 'చేరుమాట (Preposition)',
    quantifier: 'కొలతమాట (Quantifier)',
    derivative: 'పుట్టుమాట (Derivative)',
    neologism: 'కొత్తమాట (Neologism)'
  };

  async function loadAllDictionary() {
    if (CACHE.allDict) return CACHE.allDict;
    const master = await fetchJson('data/corpus/10_master_datasets/telvel_master_lexicon.json');
    if (Array.isArray(master) && master.length > 0) {
      CACHE.allDict = master.map(item => ({
        word: item.term || '',
        meaning: item.meaning || '',
        role: item.pos || '',
        category: CATEGORY_LABELS[item.category] || item.category || 'తెల్లడి',
        rawCategory: item.category || '',
        examples: Array.isArray(item.examples) ? item.examples : []
      }));
      return CACHE.allDict;
    }
    return [];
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
      ['data/corpus/06_articles_and_news/modern_expressibility_essay.txt', 'వ్యాసం (Essay)', 'మేలిమి తెలుగు'],
      ['data/corpus/06_articles_and_news/lifelong_learner_essay.txt', 'వ్యాసం (Essay)', 'మేలిమి తెలుగు'],
      ['data/corpus/06_articles_and_news/ai_and_internet_essays.txt', 'విజ్ఞానం (Knowledge)', 'మేలిమి తెలుగు'],
      ['data/corpus/06_articles_and_news/software_solutions_modern_workplace.txt', 'విజ్ఞానం (Knowledge)', 'మేలిమి తెలుగు'],
      ['data/corpus/06_articles_and_news/world_news_digest_nov2026.txt', 'వార్త / విశ్లేషణ', 'ఒలవు క్రోచిదాలు'],
      ['data/corpus/06_articles_and_news/global_economy_and_gdp_2026.txt', 'వార్త / విశ్లేషణ', 'రోకోటి'],
      ['data/corpus/06_articles_and_news/yuga_yugeen_bharat_museum.txt', 'వార్త / విశ్లేషణ', 'క్రోచిదాలు'],
      ['data/corpus/06_articles_and_news/social_media_ban_for_minors.txt', 'వ్యాసం (Essay)', 'సామాజిక విశ్లేషణ'],
      ['data/corpus/06_articles_and_news/protests_and_regime_change_analysis.txt', 'వార్త / విశ్లేషణ', 'ప్రెమ్మాట విశ్లేషణ'],
      ['data/corpus/06_articles_and_news/secularism_and_national_identity.txt', 'వ్యాసం (Essay)', 'కాకడెర్మి'],
      ['data/corpus/06_articles_and_news/world_mental_health_day.txt', 'విజ్ఞానం (Knowledge)', 'ససిమి కోటి'],
      ['data/corpus/06_articles_and_news/international_security_crisis.txt', 'వార్త / విశ్లేషణ', 'ప్రెమ్మాట కోటి'],
      ['data/corpus/06_articles_and_news/unemployment_crisis_analysis.txt', 'వార్త / విశ్లేషణ', 'రోకోటి'],
      ['data/corpus/06_articles_and_news/nature_and_geography_features.txt', 'విజ్ఞానం (Knowledge)', 'ఐకలి & పేర్బైలు'],
      ['data/corpus/06_articles_and_news/journalism_and_geopolitics_reports.txt', 'వార్త / విశ్లేషణ', 'వనికరం'],
      ['data/corpus/06_articles_and_news/melimi_telugu_manifesto_intro.txt', 'వ్యాసం (Essay)', 'పరిచయం'],
      ['data/corpus/07_stories_and_creative/raavakuvalu_part_1_paridora.txt', 'వాకువ (Story)', 'రావాకువలు'],
      ['data/corpus/07_stories_and_creative/raavakuvalu_part_2_velugukootam.txt', 'వాకువ (Story)', 'రావాకువలు'],
      ['data/corpus/08_etymology_and_comparative/dravidian_etymology_varam_and_amma.txt', 'నుడి పరిశోధన', 'వెదాయి'],
      ['data/corpus/08_etymology_and_comparative/telugu_sanskrit_pronoun_comparison.txt', 'నుడి పరిశోధన', 'తులనాత్మక పట్టిక'],
      ['data/corpus/05_idioms_proverbs_and_phrases/quotes_and_maxims.txt', 'ఉటంకనాలు', 'సూక్తులు']
    ];

    const [shortEssaysRaw, fablesRaw, ...fileTexts] = await Promise.all([
      fetchText('data/corpus/06_articles_and_news/short_essays_basic.txt'),
      fetchText('data/corpus/07_stories_and_creative/moral_fables.txt'),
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
