<div align="center">
  <h1>jgalilea.github.io</h1>
  <p><strong>My personal site: professional experience up front, hobby projects synced from GitHub on their own.</strong></p>
  <p>
    <a href="https://github.com/jgalilea/jgalilea.github.io/actions/workflows/deploy.yml"><img alt="Deploy to GitHub Pages" src="https://github.com/jgalilea/jgalilea.github.io/actions/workflows/deploy.yml/badge.svg"></a>
  </p>
  <p><a href="https://jgalilea.github.io"><strong>Live site</strong></a> · <a href="#editing-the-content">Editing the content</a> · <a href="#development">Development</a></p>
</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img src="docs/screenshots/home-light.png" alt="Top of the site: name, a one-line summary, four quick facts (current role, experience, industry, location) and the See experience and Contact buttons">
</picture>

A static site built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), published on GitHub Pages. The professional part (experience, certifications, education) is written by hand. The hobby projects come from the GitHub API at build time, with a preview image for each one. There is no server and no database.

## What's on the page

- **Hero**: name, tagline, quick facts and a main button that opens the CV when there is one, or jumps to the experience otherwise.
- **About**, **Experience** (each job with dates, location, a one or two sentence summary and its stack), **Certifications** (hidden while there are none) and **Education** with spoken languages.
- **Hobby projects**: a grid of cards with search, filters by language and tag, and sorting. Featured projects come first with a ★ badge. The search, filters and sort live in the URL (`?q=`, `?lang=`, `?tag=`, `?sort=`), so a filtered view can be shared.
- **Contact**: links to email, LinkedIn, GitHub and the CV, each one only if it is set.
- Spanish at `/` and English at `/en/`; light, dark and automatic themes; a sticky menu that marks the section on screen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/projects-dark.webp">
  <img src="docs/screenshots/projects-light.webp" alt="Hobby projects section: intro text, search box, Filters button, Featured first sort menu and a row of four project cards, three of them with a Featured badge">
</picture>

## Editing the content

| File                    | What it holds                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/config.ts`         | Name, role, tagline, quick facts, About text and links (GitHub, LinkedIn, CV, email). An empty link is hidden. Setting `cv` turns the main button into "Download CV".   |
| `src/cv.ts`             | Experience, certifications, education and spoken languages. The Certifications section only appears when the list has at least one entry; there is a commented example. |
| `src/i18n/ui.ts`        | Every interface text, in Spanish and English.                                                                                                                           |
| `src/styles/global.css` | The colour palette (light and dark) and the fonts.                                                                                                                      |

Every visible text in `config.ts` and `cv.ts` has a Spanish and an English version. Dates use the `YYYY-MM` format.

## How the projects are synced

Before each build, `scripts/sync-projects.ts` reads the repos from the GitHub API and writes `src/data/projects.json` and the images in `public/previews/`. Both are generated, so they are not in git.

For each repo:

- **Tags**: the repository topics. They feed the search and the filters.
- **Description**: the repository description (the _About_ field).
- **Try it link**: the repository _Website_ field, only if it is an `http(s)` address. Without it, the card has no Try it link.
- **Image**, the first that works:
  1. a `preview.png`, `.jpg`, `.jpeg` or `.webp` at the repo root or in `.github/`;
  2. a screenshot of the website, taken with Playwright;
  3. the first PNG, JPEG or WebP image in the README, skipping files named like badges, logos or icons;
  4. otherwise, the project initials.

  Images are resized to WebP thumbnails at 800×500 and 400×250, and the browser picks the size that fits the screen.

Topics also control what is shown:

| Topic          | Effect                                           |
| -------------- | ------------------------------------------------ |
| `featured`     | The project goes first, with a ★ Featured badge. |
| `portfolio`    | Needed for a private repo to appear (see below). |
| `no-portfolio` | Hides the repo.                                  |

These three topics are not shown as tags. Forks, archived repos and this site's own repo are always left out.

The sync also renders `public/og.png`, the image shown when the link is shared (Open Graph): name, role and the quick facts, in the site's fonts.

### Private repos

Private repos only appear with the `portfolio` topic, and their cards have no Code link, since visitors can't open them. For the workflow to see them, it needs a personal token saved as the `PORTFOLIO_TOKEN` secret:

1. Create a _fine-grained token_ at <https://github.com/settings/personal-access-tokens/new> with access to all your repos and read-only **Metadata** and **Contents** permissions (Contents is needed to read `preview.png`).
2. Save it in the repo: `gh secret set PORTFOLIO_TOKEN`.

Without it, the workflow falls back to its default token and only public repos are listed.

## Languages and theme

The site is in Spanish (`/`) and English (`/en/`). A first visit from a browser that isn't set to Spanish goes to `/en/`. The language picked with the switcher is remembered, and switching keeps the current search and filters.

The theme can be light, dark or automatic (follows the system). The choice is saved in the browser.

## Privacy

The page makes no requests to other sites: no analytics, and the fonts (Inter and Inter Tight) are served from the site itself. The language and theme choices are kept in the browser's `localStorage` and never leave it.

## Development

You need Node.js 24 (the scripts are TypeScript run directly by Node, and it is the version the workflow uses). The [GitHub CLI](https://cli.github.com) is optional, as an easy way to get a token.

```sh
npm install
npx playwright install chromium               # browser for the website screenshots
GITHUB_TOKEN=$(gh auth token) npm run sync    # fetch projects and images
npm run dev                                   # http://localhost:4321
```

The token is optional, but without it the GitHub API allows only 60 requests an hour, which a couple of syncs use up. It also lets the sync list your private repos with the `portfolio` topic.

| Command                | What it does                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`          | Development server with live reload.                                                                                     |
| `npm run sync`         | Fetches the projects and renders the previews and `og.png`.                                                              |
| `npm run build`        | Runs the sync, then builds the site into `dist/`.                                                                        |
| `npm run preview`      | Serves the built site.                                                                                                   |
| `npm run check`        | Type-checks the Astro components and TypeScript.                                                                         |
| `npm run format`       | Formats everything with [oxfmt](https://oxc.rs/docs/guide/usage/formatter.html), including sorting the Tailwind classes. |
| `npm run format:check` | Checks the formatting without changing files.                                                                            |

### Project structure

```
src/
├── config.ts, cv.ts          content (see Editing the content)
├── i18n/ui.ts                interface texts
├── layouts/BaseLayout.astro  <head>, metadata, language and theme scripts
├── components/
│   ├── Portfolio.astro       the page: puts the sections in order
│   ├── layout/               header, footer, language and theme switchers, links
│   ├── sections/             Hero, About, Experience, Certifications, Education, Projects
│   └── projects/             project card and the search and filters toolbar
├── scripts/                  browser code: project search and filters, menu highlight
└── lib/                      data loading, date helpers, shared styles
scripts/sync-projects.ts      GitHub sync, previews and og.png
```

## Deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds the site and publishes it on GitHub Pages on every push to `main`, once a day at 05:00 UTC (to pick up changes in the repos) and when run by hand. The build job can only read the repo; only the deploy job has permission to publish.

## License

The code is under the [MIT License](LICENSE). The personal content is not covered by it: the texts in `src/config.ts` and `src/cv.ts`, the screenshots in `docs/screenshots/` and the generated `public/og.png` are © Javier Galilea, all rights reserved. If you build your own portfolio from this repo, replace them with yours.
