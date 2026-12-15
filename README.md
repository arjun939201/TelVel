# తెలుగు తెల్లడి (TelVel)

A lightweight static web application for **Melimi Telugu (మేలిమి తెలుగు)** — featuring dictionary search, articles & stories, grammar rules, word categories, and Telugu script tracing.

## Folder Structure

```text
TelVel/
├── index.html                    # Main Dictionary Search & Explorer
├── pages/
│   ├── read.html                 # Articles, News Analyses, Etymology & Stories Reader
│   ├── grammar.html              # Melimi Telugu Word-Building & Traditional Grammar
│   ├── category.html             # Parts-of-Speech & Word Collections Explorer
│   ├── vocabulary.html           # Thematic Telugu Names & Lists
│   └── script.html               # Interactive Telugu Alphabet Tracing
├── assets/
│   └── js/app.js                 # Unified Data Loader, Corpus Parser & Search Engine
└── data/
    ├── corpus/
    │   ├── mtposts.txt           # Upload your full `mtposts.txt` here
    │   └── mtgram.txt            # Upload your full `mtgram.txt` here
    ├── dictionary.txt
    ├── dictionary2.txt
    ├── vocabulary_structured.txt
    ├── grammar/                  # Categorized grammar & POS `.txt` files
    └── texts/                    # Stories, quotes, Sanskrit comparisons & collections
```

## Uploading `mtposts.txt` and `mtgram.txt`
Replace the placeholder files inside `data/corpus/` (`data/corpus/mtposts.txt` and `data/corpus/mtgram.txt`) with your full files using the exact same filenames. The site will automatically parse and display all vocabulary entries, essays, inline glossaries, and grammar rules.
