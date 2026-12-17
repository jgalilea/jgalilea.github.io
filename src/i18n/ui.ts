export const languages = {
  es: 'Español',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'es';

export const ui = {
  es: {
    'meta.description': '{name}, {role}. Experiencia en fintech y sistemas de datos, formación y proyectos personales.',
    skip: 'Saltar al contenido',
    'nav.label': 'Principal',
    'nav.experience': 'Experiencia',
    'nav.education': 'Formación',
    'nav.projects': 'Proyectos hobby',
    'nav.contact': 'Contacto',
    'hero.hello': 'Hola, soy',
    'hero.cv': 'Descargar CV',
    'hero.experience': 'Ver experiencia',
    'hero.contact': 'Contacto',
    'about.title': 'Sobre mí',
    'experience.title': 'Experiencia',
    'experience.present': 'actualidad',
    'experience.client': 'para {client}',
    'experience.stack': 'Tecnologías',
    'certifications.title': 'Certificaciones',
    'certifications.verify': 'Verificar',
    'education.title': 'Formación',
    'education.languages': 'Idiomas',
    'projects.eyebrow': 'Fuera del trabajo',
    'projects.title': 'Proyectos hobby',
    'projects.intro':
      'Lo que hago en mi tiempo libre, por diversión: apps web y herramientas pequeñas. No son trabajos profesionales; mi trabajo es privado y lo tienes resumido en Experiencia. El código está en',
    'links.github': 'GitHub',
    'links.linkedin': 'LinkedIn',
    'links.cv': 'CV',
    'contact.title': '¿Hablamos?',
    'contact.text': 'Si tienes una vacante, un proyecto o simplemente quieres comentar algo, escríbeme.',
    'filters.label': 'Buscar y filtrar',
    'search.label': 'Buscar proyectos',
    'search.placeholder': 'Buscar por nombre, descripción o etiqueta…',
    'sort.label': 'Ordenar',
    'sort.featured': 'Destacados primero',
    'sort.updated': 'Más recientes',
    'sort.name': 'Nombre',
    'filters.tags': 'Etiquetas',
    'filters.languages': 'Lenguajes',
    'filters.clear': 'Limpiar filtros',
    'filters.button': 'Filtros',
    'filters.remove': 'Quitar filtro {name}',
    'count.all': '{total} proyectos',
    'count.filtered': '{visible} de {total} proyectos',
    empty: 'Ningún proyecto coincide con la búsqueda.',
    footer: 'Proyectos sincronizados desde GitHub · Actualizado el {date}',
    'project.noDescription': 'Sin descripción.',
    'project.featured': 'Destacado',
    'project.code': 'Código',
    'project.private': 'Privado',
    'project.try': 'Pruébalo',
    'theme.label': 'Tema',
    'theme.light': 'Tema claro',
    'theme.dark': 'Tema oscuro',
    'theme.system': 'Tema automático',
    'language.label': 'Idioma',
  },
  en: {
    'meta.description': '{name}, {role}. Experience in fintech and data systems, education and side projects.',
    skip: 'Skip to content',
    'nav.label': 'Main',
    'nav.experience': 'Experience',
    'nav.education': 'Education',
    'nav.projects': 'Hobby projects',
    'nav.contact': 'Contact',
    'hero.hello': "Hi, I'm",
    'hero.cv': 'Download résumé',
    'hero.experience': 'See experience',
    'hero.contact': 'Contact',
    'about.title': 'About me',
    'experience.title': 'Experience',
    'experience.present': 'present',
    'experience.client': 'for {client}',
    'experience.stack': 'Stack',
    'certifications.title': 'Certifications',
    'certifications.verify': 'Verify',
    'education.title': 'Education',
    'education.languages': 'Languages',
    'projects.eyebrow': 'Outside work',
    'projects.title': 'Hobby projects',
    'projects.intro':
      'What I build in my spare time, for fun: web apps and small tools. These are not professional work; my work is private and summarized under Experience. The code is on',
    'links.github': 'GitHub',
    'links.linkedin': 'LinkedIn',
    'links.cv': 'Résumé',
    'contact.title': "Let's talk",
    'contact.text': 'If you have an opening, a project or just want to chat, get in touch.',
    'filters.label': 'Search and filter',
    'search.label': 'Search projects',
    'search.placeholder': 'Search by name, description or tag…',
    'sort.label': 'Sort',
    'sort.featured': 'Featured first',
    'sort.updated': 'Most recent',
    'sort.name': 'Name',
    'filters.tags': 'Tags',
    'filters.languages': 'Languages',
    'filters.clear': 'Clear filters',
    'filters.button': 'Filters',
    'filters.remove': 'Remove filter {name}',
    'count.all': '{total} projects',
    'count.filtered': '{visible} of {total} projects',
    empty: 'No projects match your search.',
    footer: 'Projects synced from GitHub · Updated {date}',
    'project.noDescription': 'No description.',
    'project.featured': 'Featured',
    'project.code': 'Code',
    'project.private': 'Private',
    'project.try': 'Try it',
    'theme.label': 'Theme',
    'theme.light': 'Light theme',
    'theme.dark': 'Dark theme',
    'theme.system': 'System theme',
    'language.label': 'Language',
  },
} as const;

export type UiKey = keyof (typeof ui)[typeof defaultLang];

export const locales: Record<Lang, string> = {
  es: 'es-ES',
  en: 'en-US',
};

export function useTranslations(lang: Lang) {
  return (key: UiKey, vars: Record<string, string | number> = {}) =>
    (ui[lang][key] as string).replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
}

/** Path of the home page for a language, e.g. `/` or `/en/`. */
export function homePath(lang: Lang): string {
  return lang === defaultLang ? '/' : `/${lang}/`;
}
