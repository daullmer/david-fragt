# David fragt

**David fragt** ("David asks") is a German conversation-starter app. It shows you
one question at a time — pick a category or let it choose randomly — designed to
spark real conversations instead of small talk. Categories include things like
"A oder B" (this or that), "Deep Talk", "Datefragen" (date questions), and
"Spaßfrage" (silly/party questions).

Every question has its own shareable link, so you can send a specific question
to someone directly (for example over WhatsApp) and it'll render with a nice
preview card.

## Suggesting a question

You don't need any technical knowledge to suggest a question — just
[open an issue using the question template](../../issues/new?template=frage-vorschlagen.yml)
and fill in the form. A maintainer will add it to the site.

Prefer to contribute directly? Add it to
[`src/data/questions.json`](src/data/questions.json) (and, if needed, a new
category in [`src/data/categories.json`](src/data/categories.json)) and open a
pull request — see the checklist in the PR template for the required fields.

## Running it locally

Requires Node.js 20+.

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## Development

```bash
npm run lint          # code style
npm test              # unit tests
npm run validate:data # checks src/data/*.json for mistakes
npm run build         # production build
```

Every push/PR runs these checks automatically via GitHub Actions
([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).
