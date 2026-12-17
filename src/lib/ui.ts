// Shared look of the page sections and date helpers for the CV blocks.

import { locales, useTranslations, type Lang } from '../i18n/ui';

export const heading = 'font-display text-3xl font-bold tracking-tight sm:text-4xl';
export const section = 'border-t border-line py-16 sm:py-24';
/** Heading on the left, content on the right, on wide screens. */
export const split = 'grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16';
/** A row of a ruled list (certifications, education). */
export const listItem = 'border-t border-line py-4';

/** `2026-04` → `abr 2026` / `Apr 2026`. */
export function monthYear(date: string, lang: Lang): string {
  const [year, month] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(locales[lang], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** `abr 2026 – actualidad`, or only the years when `years` is set. */
export function period(start: string, end: string | null, lang: Lang, years = false): string {
  const t = useTranslations(lang);
  const format = (date: string) => (years ? date.slice(0, 4) : monthYear(date, lang));
  return `${format(start)} – ${end ? format(end) : t('experience.present')}`;
}
