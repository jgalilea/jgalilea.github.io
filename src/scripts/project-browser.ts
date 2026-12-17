// Search, filter and sort the project cards rendered by Projects.astro and ProjectToolbar.astro.
// The state lives in the URL (?q=…&tag=…&lang=…&sort=…) so a filtered view can be shared.

type FilterKind = 'tag' | 'language';
const DEFAULT_SORT = 'featured';

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** Lowercase without accents, so "camión" matches "camion". */
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function initProjectBrowser() {
  const grid = byId('grid');
  const cards = [...grid.querySelectorAll<HTMLElement>('.project')];
  const search = byId<HTMLInputElement>('search');
  const sort = byId<HTMLSelectElement>('sort');
  const count = byId('count');
  const empty = byId('empty');
  const clear = byId('clear');
  const toggleButton = byId('filters-toggle');
  const panel = byId('filters-panel');
  const badge = byId('filters-badge');
  const activeList = byId('active-filters');
  const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];

  const active: Record<FilterKind, Set<string>> = { tag: new Set(), language: new Set() };

  // Initial state from the URL. An unknown sort value (e.g. an old link) falls back to the default.
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') ?? '';
  sort.value = params.get('sort') ?? DEFAULT_SORT;
  if (!sort.value) sort.value = DEFAULT_SORT;
  params.getAll('tag').forEach((t) => active.tag.add(t));
  params.getAll('lang').forEach((l) => active.language.add(l));

  function syncUrl() {
    const p = new URLSearchParams();
    if (search.value) p.set('q', search.value);
    if (sort.value !== DEFAULT_SORT) p.set('sort', sort.value);
    active.tag.forEach((t) => p.append('tag', t));
    active.language.forEach((l) => p.append('lang', l));
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  function applyFilters(terms: string[]): number {
    let visible = 0;
    for (const card of cards) {
      const text = normalize(card.dataset.search!);
      const tags = card.dataset.tags!.split(',');
      const matches =
        terms.every((t) => text.includes(t)) &&
        [...active.tag].every((t) => tags.includes(t)) &&
        (active.language.size === 0 || active.language.has(card.dataset.language!));
      card.hidden = !matches;
      if (matches) visible++;
    }
    return visible;
  }

  function applySort() {
    const recent = (a: HTMLElement, b: HTMLElement) => Number(b.dataset.updated) - Number(a.dataset.updated);
    const compare: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
      name: (a, b) => a.dataset.name!.localeCompare(b.dataset.name!),
      updated: recent,
      featured: (a, b) => Number(b.dataset.featured) - Number(a.dataset.featured) || recent(a, b),
    };
    grid.append(...cards.toSorted(compare[sort.value] ?? compare[DEFAULT_SORT]));
  }

  /** Active filters are listed next to the count, each one removable. */
  function renderActiveFilters() {
    for (const chip of chips) {
      const pressed = active[chip.dataset.filter as FilterKind].has(chip.dataset.value!);
      chip.setAttribute('aria-pressed', String(pressed));
    }
    const selected = [
      ...[...active.language].map((value) => ({ kind: 'language' as const, value, label: value })),
      ...[...active.tag].map((value) => ({ kind: 'tag' as const, value, label: `#${value}` })),
    ];
    activeList.replaceChildren(
      ...selected.map(({ kind, value, label }) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className =
          'inline-flex items-center gap-1 rounded border border-ink/30 px-2 py-0.5 font-medium text-ink hover:border-ink';
        button.textContent = `${label} ×`;
        button.setAttribute('aria-label', activeList.dataset.remove!.replace('{name}', label));
        button.addEventListener('click', () => toggle(kind, value));
        return button;
      }),
    );
    badge.textContent = String(selected.length);
    badge.classList.toggle('hidden', selected.length === 0);
  }

  function update() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    const visible = applyFilters(terms);
    applySort();
    renderActiveFilters();

    const filtering = terms.length > 0 || active.tag.size > 0 || active.language.size > 0;
    const template = filtering ? count.dataset.filtered! : count.dataset.all!;
    count.textContent = template.replace('{visible}', String(visible)).replace('{total}', String(cards.length));
    empty.classList.toggle('hidden', visible > 0);
    clear.classList.toggle('hidden', !filtering);
    syncUrl();
  }

  function toggle(kind: FilterKind, value: string) {
    const set = active[kind];
    if (set.has(value)) set.delete(value);
    else set.add(value);
    update();
  }

  function setPanel(open: boolean) {
    panel.hidden = !open;
    toggleButton.setAttribute('aria-expanded', String(open));
  }

  chips.forEach((chip) =>
    chip.addEventListener('click', () => toggle(chip.dataset.filter as FilterKind, chip.dataset.value!)),
  );
  toggleButton.addEventListener('click', () => setPanel(panel.hidden !== false));
  // Close the panel when clicking outside it or pressing Escape.
  document.addEventListener('click', (e) => {
    const target = e.target as Node;
    if (!panel.hidden && target.isConnected && !panel.contains(target) && !toggleButton.contains(target)) {
      setPanel(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setPanel(false);
      toggleButton.focus();
    }
  });
  search.addEventListener('input', update);
  sort.addEventListener('change', update);
  clear.addEventListener('click', () => {
    search.value = '';
    active.tag.clear();
    active.language.clear();
    update();
  });

  update();
}
