# తెలుగు తెల్లడి (TelVel) — Linguistic Element Corpus & Web Showcase

A static web application and structured linguistic corpus for **Melimi Telugu (మేలిమి తెలుగు)**, organized strictly by **linguistic elements (నుడిపాయలు & మాటకట్టు)** rather than arbitrary content buckets.

## Repository Structure

```text
TelVel/
├── index.html                        # Interactive Linguistic Element Filter & Lexicon Search
├── README.md                         # Project Documentation
├── assets/
│   └── js/app.js                     # Unified Linguistic Corpus Loader & Search Engine
├── pages/
│   ├── category.html                 # Linguistic Elements & Morphology Explorer (నుడిపాయల కోశం)
│   ├── grammar.html                  # Melimi Telugu Word-Building & Sandhi Rules (జక్కం)
│   ├── read.html                     # Discourse, Essays, Etymology & Stories Reader
│   ├── vocabulary.html               # Structured Linguistic Element Reference Tables
│   └── script.html                   # Interactive Telugu Alphabet Tracing Practice
└── data/
    ├── corpus/                       # Linguistic-element-organized corpus (3,299 entries)
    │   ├── 01_parts_of_speech/       # పేరుకలు, చైవులు, తనారాలు, చేరణులు, మఱుపేరుకలు, కూరుపులు, అంకెలు
    │   ├── 02_morphology_and_affixes/# మునుజేర్పులు, వెనుజేర్పులు, మాటలెంబీలు, సంధులు, సమాసాలు
    │   ├── 03_semantic_relations/    # సాటిమాటలు, సాటెదిరి మాటలు, నెఱమాటలు, ప్రా-ద్రావిడ వెదాయి
    │   ├── 04_idioms_and_phrases/    # జాతీయాలు, సామెతలు, పొట్టిపలుకులు, కైకట్టు నానుడులు
    │   ├── 05_discourse_and_texts/   # వ్యాసాలు, వార్తా విశ్లేషణలు, వాకువలు
    │   └── 06_master_linguistic_corpus/ # Master JSON & CSV tagged with POS & morphological features
    └── raw-data/                     # Unmodified original source files
```
