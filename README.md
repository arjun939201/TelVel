# తెలుగు తెల్లడి (TelVel) — Melimi Telugu Dictionary, Grammar & Corpus

A lightweight static web application and structured linguistic repository for **Melimi Telugu (మేలిమి తెలుగు)**.

## Repository Structure

```text
TelVel/
├── index.html                        # Main Dictionary Search & Discovery Page
├── README.md                         # Project Documentation
├── assets/
│   └── js/app.js                     # Unified Data Loader, Corpus Parser & Search Engine
├── pages/
│   ├── read.html                     # Articles, News Analyses, Etymology & Stories Reader
│   ├── grammar.html                  # Melimi Telugu Word-Building & Traditional Grammar
│   ├── category.html                 # Parts-of-Speech & Domain Glossary Explorer
│   ├── vocabulary.html               # Thematic Telugu Names & Cultural Lists
│   └── script.html                   # Interactive Telugu Alphabet Tracing Practice
└── data/
    ├── corpus/                       # Organized, categorized & machine-readable linguistic corpus
    │   ├── 01_lexicon/
    │   ├── 02_domain_glossaries/
    │   ├── 03_grammar_and_morphology/
    │   ├── 04_parts_of_speech/
    │   ├── 05_idioms_proverbs_and_phrases/
    │   ├── 06_articles_and_news/
    │   ├── 07_stories_and_creative/
    │   ├── 08_etymology_and_comparative/
    │   ├── 09_cultural_and_thematic_lists/
    │   └── 10_master_datasets/       # Master JSON & CSV dictionary (3,256 entries)
    └── raw-data/                     # Unmodified original source files (mtposts.txt, mtgram.txt, etc.)
```

## GitHub Pages Deployment
1. Extract and upload `index.html`, `README.md`, `assets/`, `pages/`, and `data/` to your repository root (you can remove any old root-level `mtposts.txt` or `mtgram.txt` duplicates since they now live cleanly inside `data/raw-data/`).
2. Enable GitHub Pages under **Settings → Pages → Deploy from branch (`main` / root)**.
