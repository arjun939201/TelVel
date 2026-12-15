/* TelVel - Shared Data Loader, Parser & UI Utilities */

const TelVel = (() => {
  const CACHE = {};

  // Theme management
  function initTheme() {
    const saved = localStorage.getItem('telvel-theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeBtn(saved);
  }

  function toggleTheme() {
    const curr = document.documentElement.getAttribute('data-theme') || 'light';
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('telvel-theme', next);
    updateThemeBtn(next);
  }

  function updateThemeBtn(theme) {
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️ వెలుగు' : '🌙 చీకటి';
  }

  // Resolve base path depending on whether page is root or /pages/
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

  // Clean HTML escaping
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

  // Parse structured vocabulary.txt ({ word \n role \n gloss \n { examples } })
  function parseStructuredVocab(raw) {
    if (!raw) return [];
    const entries = [];
    const blocks = raw.split(/\n\s*\n/).map(b => b.trim()).filter(b => b.startsWith('{'));
    for (const block of blocks) {
      const inner = block.replace(/^\{/, '').replace(/\}$/, '').trim();
      const lines = inner.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length < 3) continue;
      const word = lines[0];
      const role = lines[1];
      const meaning = lines[2];
      const examples = [];
      let inEx = false;
      for (const line of lines.slice(3)) {
        if (line === '{') { inEx = true; continue; }
        if (line === '}') { inEx = false; continue; }
        if (inEx) examples.push(line.replace(/^\d+\.\s*/, ''));
      }
      entries.push({ word, role, meaning, examples, category: 'మేలిమి తెల్లడి (Structured)' });
    }
    return entries;
  }

  // Parse line-based dictionary / POS files
  function parseLineEntries(raw, category) {
    if (!raw) return [];
    const entries = [];
    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      if (line.startsWith('#') || line.startsWith('---') || line.startsWith('===') || line.startsWith('(')) continue;
      // Format: term = meaning {pos} OR term (pos. meaning) OR term × antonym
      let word = line;
      let meaning = '';
      let role = '';

      const eqIdx = line.indexOf('=');
      if (eqIdx > 0) {
        word = line.slice(0, eqIdx).replace(/^[•\-*\s]+/, '').trim();
        meaning = line.slice(eqIdx + 1).trim();
        const roleMatch = meaning.match(/\{([^}]+)\}/);
        if (roleMatch) {
          role = roleMatch[1];
          meaning = meaning.replace(roleMatch[0], '').trim();
        }
      } else {
        const parenMatch = line.match(/^([^()]+)\(([^)]+)\)(.*)$/);
        if (parenMatch) {
          word = parenMatch[1].replace(/^[•\-*\s]+/, '').trim();
          meaning = (parenMatch[2] + ' ' + parenMatch[3]).trim();
        }
      }

      if (word && word.length < 120) {
        entries.push({ word, role, meaning, examples: [], category });
      }
    }
    return entries;
  }

  // Parse mtposts.txt into: (1) Vocabulary entries & (2) Articles/Essays/Stories
  function parseMtPosts(raw) {
    if (!raw) return { vocab: [], articles: [] };
    const vocab = [];
    const articles = [];

    // 1. Extract bullet/dictionary lines (• word = meaning OR word = meaning)
    const lines = raw.split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      // Bullet vocabulary items in Core Vocabulary or Domain Glossaries
      if (/^[•*-]\s+[^=]+=[^=]+$/.test(line)) {
        const clean = line.replace(/^[•*-]\s+/, '');
        const idx = clean.indexOf('=');
        const word = clean.slice(0, idx).replace(/\*\*/g, '').trim();
        const meaning = clean.slice(idx + 1).replace(/\*\*/g, '').trim();
        if (word && meaning && word.length < 80) {
          vocab.push({ word, role: '', meaning, examples: [], category: 'మేలిమి మాటోలి (Melimi)' });
        }
      }
    }

    // 2. Extract inline parenthetical glossaries like *(ఒలవు = ప్రపంచం; ...)* and parse surrounding essays/articles
    // Split mtposts before "1. Core Vocabulary" (the alphabetical dump) so articles stay clean
    const coreSplit = raw.split(/1\.\s*Core Vocabulary/i);
    const narrativePart = coreSplit[0] || '';

    // Split narrative part into blocks separated by double newlines or horizontal rules
    const chunks = narrativePart.split(/\n\s*_{5,}\s*\n|\n\s*-{5,}\s*\n|\n{2,}/)
      .map(c => c.trim())
      .filter(c => c.length > 140 && !c.startsWith('#') && !c.startsWith('<dataset>'));

    // Group consecutive chunks where a glossary block follows a prose block
    let currentArticle = null;
    for (const chunk of chunks) {
      // Check if chunk is purely a glossary block: starts with *( or ( and contains multiple '='
      const isGlossary = /^[\*]?\([^)]*=[^)]*\)[\*]?$/.test(chunk) ||
                         (chunk.startsWith('(') && chunk.endsWith(')') && (chunk.match(/=/g) || []).length >= 3);

      if (isGlossary && currentArticle) {
        currentArticle.glossary = chunk.replace(/^\*?\(|\)\*?$/g, '').trim();
        continue;
      }

      // Skip pure word lists that aren't essays/articles
      const eqCount = (chunk.match(/=/g) || []).length;
      const lineCount = chunk.split('\n').length;
      if (eqCount > 5 && eqCount / lineCount > 0.6) {
        continue;
      }

      const chunkLines = chunk.split('\n').map(l => l.trim()).filter(Boolean);
      let title = chunkLines[0].replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
      let body = chunkLines.slice(1).join('\n').trim();

      if (!body || title.length > 110) {
        title = chunkLines[0].slice(0, 75).replace(/\*\*/g, '') + (chunkLines[0].length > 75 ? '…' : '');
        body = chunk;
      }

      // Auto-categorize article
      let tag = 'వ్యాసం (Essay)';
      if (/రావాకువలు|వాకువ|కథ/.test(title + body.slice(0, 120))) tag = 'వాకువ (Story)';
      else if (/కోటి|రోకోటి|ససిమి కోటి|ప్రెమ్మాట కోటి|ఢిల్లీ|శ్రీలంక|ఉక్రెయిన్|యెమెన్|ఎన్నికల|బంగారం|బిట్స్/.test(title + body.slice(0, 150))) tag = 'వార్త / విశ్లేషణ (News & Analysis)';
      else if (/సంస్కృత|ద్రావిడ|వరం|అంబ|అమ్మ|వెదాయి/.test(title + body.slice(0, 150))) tag = 'నుడి పరిశోధన (Etymology)';
      else if (/నిర్వల్కు|ఏలితెలివి|తమూవల|వెలుఁగు|కాఁబాటు/.test(title + body.slice(0, 150))) tag = 'విజ్ఞానం (Knowledge)';

      currentArticle = {
        id: 'mt-' + articles.length,
        title,
        body,
        glossary: '',
        tag,
        source: 'మేలిమి తెలుగు పొందులు'
      };
      articles.push(currentArticle);
    }

    return { vocab, articles };
  }

  // Parse grammar rules from mtgram.txt and data/grammar/grammar.txt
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

  // Parse numbered essays/stories from data/grammar/article.txt and data/texts/story.txt
  function parseNumberedTexts(raw, tag, source) {
    if (!raw) return [];
    const items = [];
    const parts = raw.split(/\n(?=\d+\.\s+)/).map(p => p.trim()).filter(Boolean);
    for (const p of parts) {
      const lines = p.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) continue;
      const title = lines[0].replace(/^\d+\.\s*/, '');
      const body = lines.slice(1).join('\n');
      items.push({
        id: source + '-' + items.length,
        title,
        body,
        glossary: '',
        tag,
        source
      });
    }
    return items;
  }

  // Load entire dictionary dataset
  async function loadAllDictionary() {
    if (CACHE.allDict) return CACHE.allDict;

    const posFiles = [
      ['data/grammar/noun.txt', 'పేరుక (Noun)'],
      ['data/grammar/pronoun.txt', 'మఱుపేరుక (Pronoun)'],
      ['data/grammar/verb.txt', 'చైవు (Verb)'],
      ['data/grammar/adjective.txt', 'తనారం (Adjective)'],
      ['data/grammar/adverb.txt', 'చేరణ (Adverb)'],
      ['data/grammar/synonyms.txt', 'సాటిమాటలు (Synonym)'],
      ['data/grammar/antonyms.txt', 'సాటెదిరి (Antonym)'],
      ['data/grammar/idioms.txt', 'జాతీయం (Idiom)'],
      ['data/grammar/proverbs.txt', 'సామెత (Proverb)'],
      ['data/grammar/phrasal_verbs.txt', 'పొట్టిపలుకు (Phrasal Verb)'],
      ['data/grammar/homonyms.txt', 'నెఱమాట (Homonym)'],
      ['data/grammar/interjections.txt', 'ఉలికుమాట (Interjection)'],
      ['data/grammar/conjunctions.txt', 'కలుపుమాట (Conjunction)'],
      ['data/grammar/prepositions.txt', 'విభక్తి/చేరుమాట (Preposition)'],
      ['data/grammar/quantifiers.txt', 'కొలతమాట (Quantifier)'],
      ['data/grammar/derivatives.txt', 'పుట్టుమాట (Derivative)'],
      ['data/grammar/neologisms.txt', 'కొత్తమాట (Neologism)'],
      ['data/texts/numbers.txt', 'అంకె (Number)'],
      ['data/dictionary.txt', 'తెల్లడి (Dictionary)'],
      ['data/dictionary2.txt', 'పెను తెల్లడి (Main Dictionary)']
    ];

    const [structuredRaw, mtPostsRaw, ...posTexts] = await Promise.all([
      fetchText('data/vocabulary_structured.txt'),
      fetchText('data/corpus/mtposts.txt'),
      ...posFiles.map(([path]) => fetchText(path))
    ]);

    let all = [];
    all.push(...parseStructuredVocab(structuredRaw));
    const mtParsed = parseMtPosts(mtPostsRaw);
    all.push(...mtParsed.vocab);

    posFiles.forEach(([, label], i) => {
      all.push(...parseLineEntries(posTexts[i], label));
    });

    // Deduplicate by word + meaning
    const seen = new Set();
    const deduped = [];
    for (const item of all) {
      const key = `${item.word}::${item.meaning}`;
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(item);
      }
    }

    CACHE.allDict = deduped;
    return deduped;
  }

  // Load all articles, essays, stories, and collections
  async function loadAllArticles() {
    if (CACHE.allArticles) return CACHE.allArticles;

    const [mtPostsRaw, articlesRaw, storiesRaw, mtIntroRaw, quotesRaw, sansRaw, collectionsRaw] = await Promise.all([
      fetchText('data/corpus/mtposts.txt'),
      fetchText('data/grammar/article.txt'),
      fetchText('data/texts/story.txt'),
      fetchText('data/texts/mt.txt'),
      fetchText('data/texts/quotes.txt'),
      fetchText('data/texts/sans.txt'),
      fetchText('data/texts/special_collections.txt')
    ]);

    const list = [];
    const mtParsed = parseMtPosts(mtPostsRaw);
    list.push(...mtParsed.articles);
    list.push(...parseNumberedTexts(articlesRaw, 'వ్యాసం (Essay)', 'అవి ఇవి'));
    list.push(...parseNumberedTexts(storiesRaw, 'వాకువ (Story)', 'వాకువలు'));

    if (mtIntroRaw) {
      list.push({
        id: 'intro-mt',
        title: 'మేలిమి తెలుగు అంటే ఏమిటి? (పరిచయం)',
        body: mtIntroRaw,
        glossary: '',
        tag: 'వ్యాసం (Essay)',
        source: 'పరిచయ పత్రం'
      });
    }
    if (quotesRaw) {
      list.push({
        id: 'quotes-col',
        title: 'మేలిమి తెలుగు ఉటంకనాలు & సూక్తులు',
        body: quotesRaw,
        glossary: '',
        tag: 'ఉటంకనాలు (Quotes)',
        source: 'సేకరణ'
      });
    }
    if (sansRaw) {
      list.push({
        id: 'sans-comp',
        title: 'తెలుగు ⇔ సంస్కృతం తులనాత్మక నేర్మిలి',
        body: sansRaw,
        glossary: '',
        tag: 'నుడి పరిశోధన (Etymology)',
        source: 'తులనాత్మక పట్టిక'
      });
    }
    if (collectionsRaw) {
      const secs = collectionsRaw.split(/\n---\n/).map(s => s.trim()).filter(Boolean);
      secs.forEach((s, idx) => {
        const lines = s.split('\n');
        const title = lines[0].replace(/^##\s*/, '').trim();
        const body = lines.slice(1).join('\n').trim();
        list.push({
          id: 'col-' + idx,
          title: title || 'తెలుగు పేర్ల సేకరణ',
          body,
          glossary: '',
          tag: 'పేర్ల సేకరణ (Collections)',
          source: 'తెలుగు పేర్లు'
        });
      });
    }

    CACHE.allArticles = list;
    return list;
  }

  return {
    initTheme,
    toggleTheme,
    fetchText,
    esc,
    highlight,
    loadAllDictionary,
    loadAllArticles,
    parseGrammarSections
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  TelVel.initTheme();
});
