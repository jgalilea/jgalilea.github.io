// Fetches the portfolio projects from GitHub and prepares their preview images.
// Writes src/data/projects.json and public/previews/*, which the Astro build reads.
//
// Usage: GITHUB_TOKEN=... node scripts/sync-projects.ts

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { chromium, type Browser } from 'playwright';
import sharp from 'sharp';
import { FEATURED_TOPIC, GITHUB_USER, HIDDEN_TOPICS, type Project } from '../src/lib/projects.ts';
import { profile } from '../src/config.ts';

// Repos with this topic are hidden from the portfolio.
const HIDE_TOPIC = 'no-portfolio';
// Private repos only show up when they have this topic.
const SHOW_PRIVATE_TOPIC = 'portfolio';
// A repo can provide its own preview image with one of these names.
const PREVIEW_FILE = /^preview\.(png|jpe?g|webp)$/i;
// Markdown and HTML images in a README.
const README_IMAGE = /!\[[^\]]*\]\(\s*<?([^\s)>]+)|<img\b[^>]*?\bsrc=["']([^"']+)/gi;
// Decorations that aren't worth showing as a preview, judging by their file name.
const NOT_A_SCREENSHOT = /badge|logo|icon/i;

const API = 'https://api.github.com';
const PREVIEWS_DIR = new URL('../public/previews/', import.meta.url);
const DATA_FILE = new URL('../src/data/projects.json', import.meta.url);
const OG_IMAGE = new URL('../public/og.png', import.meta.url);
const token = process.env.GITHUB_TOKEN;
// Previews are stored at twice the size of the largest card, so they stay sharp on high-density
// screens without the browser having to shrink a huge image (which looks jagged).
// A half-size copy serves small cards and regular-density screens.
const THUMB = { width: 800, height: 500 };
const THUMB_SMALL = { width: 400, height: 250 };
// Outside requests (READMEs can link any host) must not hang the build or fill the memory.
const TIMEOUT_MS = 20_000;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

interface Repo {
  name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  topics?: string[];
  language: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
  owner: { login: string };
}

function headers(accept = 'application/vnd.github+json'): HeadersInit {
  return {
    Accept: accept,
    'User-Agent': `${GITHUB_USER}-portfolio`,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** `fetch` with a time limit. */
function get(url: string | URL, init: RequestInit = {}): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

/** Reads an image response, or returns null if it is too big to be a screenshot. */
async function readImage(res: Response): Promise<Buffer | null> {
  if (Number(res.headers.get('content-length')) > MAX_IMAGE_BYTES) return null;
  const bytes = Buffer.from(await res.arrayBuffer());
  return bytes.length > MAX_IMAGE_BYTES ? null : bytes;
}

/** Only web addresses are worth linking or screenshotting. */
function webUrl(value: string | null): string | null {
  try {
    const url = new URL(value?.trim() ?? '');
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Saves a preview as resized WebP thumbnails (`name.webp` and `name-400.webp`) and returns the
 * main file name.
 */
async function saveThumbnail(repo: Repo, image: Buffer): Promise<string> {
  const base = repo.name.toLowerCase();
  for (const [size, suffix] of [
    [THUMB, ''],
    [THUMB_SMALL, '-400'],
  ] as const) {
    await sharp(image)
      .resize({ ...size, fit: 'cover', position: 'top', kernel: 'lanczos3' })
      .webp({ quality: 85 })
      .toFile(new URL(`${base}${suffix}.webp`, PREVIEWS_DIR).pathname);
  }
  return `${base}.webp`;
}

async function fetchAll(path: string): Promise<Repo[]> {
  const repos: Repo[] = [];
  for (let page = 1; ; page++) {
    const res = await get(`${API}${path}&per_page=100&page=${page}`, { headers: headers() });
    if (!res.ok) throw new Error(`GitHub API ${res.status} on ${path}: ${await res.text()}`);
    const batch: Repo[] = await res.json();
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

/** Private repos need a personal token; the default Actions token can't list them. */
async function fetchPrivateRepos(): Promise<Repo[]> {
  if (!token) return [];
  try {
    const repos = await fetchAll('/user/repos?visibility=private&affiliation=owner');
    return repos.filter((r) => r.owner.login.toLowerCase() === GITHUB_USER.toLowerCase());
  } catch (error) {
    console.warn(`Skipping private repos: ${(error as Error).message.split('\n')[0]}`);
    return [];
  }
}

async function getRepos(): Promise<Repo[]> {
  const [publicRepos, privateRepos] = await Promise.all([
    fetchAll(`/users/${GITHUB_USER}/repos?type=owner`),
    fetchPrivateRepos(),
  ]);
  return [
    ...publicRepos.filter((r) => !r.private),
    ...privateRepos.filter((r) => r.private && r.topics?.includes(SHOW_PRIVATE_TOPIC)),
  ].filter(
    (r) =>
      !r.fork &&
      !r.archived &&
      r.name.toLowerCase() !== `${GITHUB_USER}.github.io`.toLowerCase() &&
      !r.topics?.includes(HIDE_TOPIC),
  );
}

/** Looks for a preview image committed to the repo, at its root or in .github/. */
async function downloadPreviewFile(repo: Repo): Promise<string | null> {
  for (const dir of ['', '.github']) {
    const res = await get(`${API}/repos/${repo.owner.login}/${repo.name}/contents/${dir}`, {
      headers: headers(),
    });
    if (!res.ok) continue;
    const entries: { name: string; path: string; type: string }[] = await res.json();
    const file = Array.isArray(entries) && entries.find((e) => e.type === 'file' && PREVIEW_FILE.test(e.name));
    if (!file) continue;

    const raw = await get(`${API}/repos/${repo.owner.login}/${repo.name}/contents/${file.path}`, {
      headers: headers('application/vnd.github.raw+json'),
    });
    const bytes = raw.ok ? await readImage(raw) : null;
    if (bytes) return saveThumbnail(repo, bytes);
  }
  return null;
}

/** Tells the image format from its first bytes; READMEs also link SVGs, GIFs and HTML pages. */
function imageExtension(bytes: Buffer): string | null {
  if (bytes.subarray(0, 4).toString('hex') === '89504e47') return 'png';
  if (bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
  if (bytes.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}

/** Uses the first real image of the README, which is usually a screenshot of the project. */
async function downloadReadmeImage(repo: Repo): Promise<string | null> {
  const contents = `${API}/repos/${repo.owner.login}/${repo.name}/contents/`;
  const res = await get(`${API}/repos/${repo.owner.login}/${repo.name}/readme`, { headers: headers() });
  if (!res.ok) return null;
  const readme: { path: string; content: string } = await res.json();
  const text = Buffer.from(readme.content, 'base64')
    .toString('utf8')
    .replace(/<!--[\s\S]*?-->|```[\s\S]*?```/g, '');

  for (const [, markdownSrc, htmlSrc] of text.matchAll(README_IMAGE)) {
    const url = new URL((markdownSrc ?? htmlSrc).replace(/^\/+/, ''), contents + readme.path);
    if (NOT_A_SCREENSHOT.test(url.pathname.split('/').pop()!)) continue;

    // Relative paths go through the API, which also works for private repos.
    // The token must stay out of requests to any other host.
    const fromRepo = url.href.startsWith(contents);
    if (!fromRepo && url.protocol !== 'https:') continue;
    const raw = await get(url, fromRepo ? { headers: headers('application/vnd.github.raw+json') } : {}).catch(
      () => null,
    );
    const bytes = raw?.ok ? await readImage(raw).catch(() => null) : null;
    if (!bytes || !imageExtension(bytes)) continue;
    return saveThumbnail(repo, bytes);
  }
  return null;
}

/** Takes a screenshot of the project's website. */
async function screenshot(browser: Browser, repo: Repo, homepage: string): Promise<string | null> {
  // A narrow viewport keeps the page readable at card size; double density keeps it sharp.
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 2 });
  try {
    const response = await page.goto(homepage, { waitUntil: 'networkidle', timeout: 30_000 }).catch(async () => {
      // Pages that keep connections open never go idle; settle for the load event.
      await page.waitForLoadState('load', { timeout: 15_000 });
      return null;
    });
    await page.waitForTimeout(1_500); // let animations and fonts settle

    // Bot checks and failed loads render an empty page: better no image than a blank one.
    const visible = await page.evaluate(
      () => document.body.innerText.trim().length > 0 || !!document.querySelector('img, canvas, svg, video'),
    );
    if (!visible) {
      console.warn(`  ${homepage} looks empty (HTTP ${response?.status() ?? '?'}, title "${await page.title()}")`);
      return null;
    }
    return saveThumbnail(repo, await page.screenshot({ type: 'png' }));
  } catch (error) {
    console.warn(`  could not screenshot ${homepage}: ${(error as Error).message.split('\n')[0]}`);
    return null;
  } finally {
    await page.close();
  }
}

/** Renders the image shown when the portfolio link is shared (1200×630), in the site's style. */
async function renderOgImage(browser: Browser) {
  const font = async (pkg: string, file: string) =>
    (await readFile(new URL(`../node_modules/@fontsource-variable/${pkg}/files/${file}`, import.meta.url))).toString(
      'base64',
    );
  const [display, text] = await Promise.all([
    font('inter-tight', 'inter-tight-latin-wght-normal.woff2'),
    font('inter', 'inter-latin-wght-normal.woff2'),
  ]);
  const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const facts = profile.facts.en
    .map((f) => `<div><dt>${escape(f.label)}</dt><dd>${escape(f.value)}</dd></div>`)
    .join('');

  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html>
<html><head><style>
  @font-face { font-family: Display; src: url(data:font/woff2;base64,${display}) format('woff2'); font-weight: 100 900; }
  @font-face { font-family: Text; src: url(data:font/woff2;base64,${text}) format('woff2'); font-weight: 100 900; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; padding: 72px; font-family: Text, sans-serif;
    background: #f6f5f1; color: #17191e; display: flex; flex-direction: column; }
  .url { font-size: 24px; font-weight: 600; color: #1f6b4f; }
  h1 { margin-top: auto; font-family: Display, sans-serif; font-size: 120px; line-height: 0.92;
    letter-spacing: -0.035em; font-weight: 700; }
  .role { margin-top: 22px; font-size: 34px; color: #3d424c; }
  dl { margin-top: 44px; display: grid; grid-template-columns: repeat(4, 1fr); border-top: 3px solid #17191e; }
  dl div { padding: 16px 24px 0 0; }
  dt { font-size: 18px; color: #6b7079; }
  dd { margin-top: 4px; font-size: 21px; font-weight: 500; line-height: 1.3; }
</style></head><body>
  <p class="url">${GITHUB_USER.toLowerCase()}.github.io</p>
  <h1>${escape(profile.name)}</h1>
  <p class="role">${escape(profile.role.en)}</p>
  <dl>${facts}</dl>
</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: OG_IMAGE.pathname, type: 'png' });
  await page.close();
  console.log('  og.png rendered');
}

async function main() {
  const repos = await getRepos();
  console.log(`Found ${repos.length} projects (${repos.filter((r) => r.private).length} private)`);

  await rm(PREVIEWS_DIR, { recursive: true, force: true });
  await mkdir(PREVIEWS_DIR, { recursive: true });
  await mkdir(new URL('.', DATA_FILE), { recursive: true });

  let browser: Browser | undefined;
  const projects: Project[] = [];
  for (const repo of repos) {
    const homepage = webUrl(repo.homepage);
    let image: string | null = null;
    // A failing or slow request only costs this repo its preview, never the whole build.
    try {
      image = await downloadPreviewFile(repo);
      if (!image && homepage) {
        browser ??= await chromium.launch();
        image = await screenshot(browser, repo, homepage);
      }
      image ??= await downloadReadmeImage(repo);
    } catch (error) {
      console.warn(`  ${repo.name}: preview failed (${(error as Error).message.split('\n')[0]})`);
    }
    console.log(`  ${repo.name}: ${image ?? 'no preview'}`);

    projects.push({
      name: repo.name,
      url: repo.html_url,
      homepage,
      summary: repo.description?.trim() || null,
      topics: (repo.topics ?? []).filter((t) => !HIDDEN_TOPICS.includes(t)),
      language: repo.language,
      updatedAt: repo.pushed_at,
      private: repo.private,
      featured: repo.topics?.includes(FEATURED_TOPIC) ?? false,
      image: image && `/previews/${image}`,
    });
  }
  browser ??= await chromium.launch();
  await renderOgImage(browser);
  await browser.close();

  await writeFile(DATA_FILE, JSON.stringify(projects, null, 2) + '\n');
}

await main();
