# తెలుగు తెల్లడి (TelVel) — Melimi Telugu Dictionary, Grammar & Literature

A lightweight, zero-dependency static web application for **Melimi Telugu (మేలిమి తెలుగు)** — featuring an instant unified dictionary search, modern essays & news analyses, classical & generative grammar rules, thematic word collections, and interactive Telugu script tracing.

## Folder Structure

```text
TelVel/
├── index.html                    # Main Dictionary Search & Discovery Dashboard
├── pages/
│   ├── articles.html             # Essays, News Analyses, Etymology & Stories Reader
│   ├── grammar.html              # Melimi Telugu Word-Building & Traditional Grammar
│   ├── collections.html          # Parts-of-Speech & Cultural Word Collections
│   └── script.html               # Interactive Telugu Alphabet Tracing Practice
├── assets/
│   ├── css/style.css             # Responsive Theme (Light & Dark Mode)
│   └── js/app.js                 # Unified Data Loader, Corpus Parser & Search Engine
└── data/
    ├── corpus/
    │   ├── mtposts.txt           # Upload your full `mtposts.txt` here
    │   └── mtgram.txt            # Upload your full `mtgram.txt` here
    ├── dictionary.txt            # Core antonym/word pairs
    ├── dictionary2.txt           # Extended Telugu-English lexicon
    ├── vocabulary_structured.txt # Structured entries with examples
    ├── grammar/                  # 19 categorized grammar & POS `.txt` files
    └── texts/                    # Stories, quotes, Sanskrit comparisons & collections
```

## How to Add Your Full Corpus (`mtposts.txt` & `mtgram.txt`)
1. Open the `data/corpus/` directory in this repository.
2. Replace the placeholder `mtposts.txt` and `mtgram.txt` files with your full files using the **exact same filenames** (`data/corpus/mtposts.txt` and `data/corpus/mtgram.txt`).
3. The web app automatically parses all essays, inline glossaries, domain word lists, and grammar rules on page load.

## Running Locally or on GitHub Pages
- **GitHub Pages:** Enable GitHub Pages from **Settings → Pages → Deploy from branch (`main` / root)**.
- **Local Preview:** Run `python3 -m http.server 8000` in the root folder and visit `http://localhost:8000`.
