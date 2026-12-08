# GitList

Open-source, Git-backed repository bookmark manager and directory. Stores your curated repositories in `data/gitlist.json` and commits updates directly to your GitHub repository via the GitHub REST API — deployable for free on GitHub Pages with zero backend servers.

## Features

- Nested **categories and directories** with repo counts and deletion controls.
- **Instant search** (press `/` to focus, `Esc` to clear) across names, descriptions, languages, notes, and `#tags`.
- **GitHub metadata fetcher** for stars, forks, primary language, license, topics, and owner avatars.
- **Starred repository importer** with pagination (`Load more`) and duplicate detection.
- **Personal review fields**: Markdown-style notes, status (`Production`, `Testing`, `Bookmarked`, `Archived`), 1–5 star rating, and pinning.
- **Direct Git commits** to `data/gitlist.json` via the GitHub Contents API, plus **Pull latest from GitHub** and local draft discard.
- **Markdown & JSON export/import** to generate a clean `README.md` awesome list or backup/restore your index.
- **Responsive UI** with dark/light mode and Reader/Admin toggle.

## Local Development

```bash
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

### Scripts

- `npm run dev` — Start Vite development server
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run unit tests
- `npm run build` — Typecheck and build production assets to `dist/`
- `npm run preview` — Preview the production build locally

## Publishing on GitHub Pages

1. Fork or clone this repository and push to your GitHub account on the `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` runs `typecheck`, `test`, `build`, and deploys `dist/` to GitHub Pages automatically on every push to `main`.

## Committing Changes from the Web UI

1. Open **Settings** (gear icon) in the top bar.
2. Set **Repository** to your `owner/repo` (auto-detected automatically when hosted on `*.github.io` if left as `username/gitlist`).
3. Create a **Fine-Grained Personal Access Token** on GitHub scoped only to your GitList repository with **Repository permissions → Contents: Read and write** (stored only in your browser's `localStorage`).
4. Make edits in **Admin** mode and click **Commit** to push updates directly to `data/gitlist.json`, which automatically triggers a GitHub Pages rebuild.

## Structure

```text
.
├── .github/workflows/deploy.yml
├── data/gitlist.json
├── public/
├── scripts/run-tests.mjs
├── src/
│   ├── components/
│   ├── data/
│   ├── services/
│   ├── styles/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── tests/gitlist.test.ts
├── CONTRIBUTING.md
├── LICENSE
├── index.html
├── package.json
└── vite.config.ts
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[MIT](LICENSE)
