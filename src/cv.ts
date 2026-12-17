// Professional background shown in the portfolio: experience, certifications and education.
// Every visible text has a Spanish and an English version. Dates use the `YYYY-MM` format.

type Text = { es: string; en: string };

export interface Role {
  title: string;
  start: string;
  /** Leave null for the current position. */
  end: string | null;
  /** One or two sentences: the full detail lives in the CV. */
  summary: Text;
}

export interface Job {
  company: string;
  /** For consultancies: the client the work is done for. */
  client?: string;
  location: Text;
  context: Text;
  /** Most recent first. Several roles in the same company are shown together. */
  roles: Role[];
  stack: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  /** `YYYY-MM` */
  date: string;
  /** Link to verify the credential, if there is one. */
  url?: string;
}

export interface Education {
  title: Text;
  school: string;
  start: string;
  end: string;
  note?: Text;
}

export const experience: Job[] = [
  {
    company: 'Ciklum',
    client: 'Ebury',
    location: { es: 'Málaga · Remoto', en: 'Málaga, Spain · Remote' },
    context: { es: 'Fintech · Consultoría', en: 'Fintech · Consultancy' },
    roles: [
      {
        title: 'Senior Software Engineer',
        start: '2026-04',
        end: null,
        summary: {
          es: 'Pipeline de datos financieros orientado a eventos que entrega instrumentos FX a un sistema de tesorería. Lideré una optimización que redujo un 99 % el tiempo de un proceso crítico en producción (de 35 min a menos de 15 s).',
          en: 'Event-driven financial data pipeline that delivers FX instruments to a treasury management system. Led an optimization that cut the runtime of a critical production job by 99% (from 35 min to under 15 s).',
        },
      },
    ],
    stack: ['Python', 'Kafka', 'Django', 'FastAPI', 'PostgreSQL', 'Datadog', 'OpenTelemetry'],
  },
  {
    company: 'Brite Payments',
    location: { es: 'Estocolmo · Remoto', en: 'Stockholm, Sweden · Remote' },
    context: { es: 'Fintech · Startup de producto', en: 'Fintech · Product startup' },
    roles: [
      {
        title: 'Data Solutions Software Engineer',
        start: '2026-01',
        end: '2026-04',
        summary: {
          es: 'Microservicios FastAPI y pipelines de datos entre el producto y analítica, con dashboards de BI en Looker Studio sobre BigQuery.',
          en: 'FastAPI microservices and data pipelines between the product and analytics, with BI dashboards in Looker Studio on top of BigQuery.',
        },
      },
      {
        title: 'Integration Software Engineer',
        start: '2022-06',
        end: '2026-01',
        summary: {
          es: 'Integraciones PSD2/Open Banking y KYC en el alta de clientes, y migración del monolito a microservicios y de Python 2 a 3 en GCP.',
          en: 'PSD2/Open Banking and KYC integrations in customer onboarding, and the migration from monolith to microservices and from Python 2 to 3 on GCP.',
        },
      },
    ],
    stack: ['Python', 'FastAPI', 'GCP', 'BigQuery', 'Looker Studio', 'Playwright'],
  },
  {
    company: 'Pixelabs',
    location: { es: 'Logroño', en: 'Logroño, Spain' },
    context: { es: 'Visión artificial · Startup', en: 'Computer vision · Startup' },
    roles: [
      {
        title: 'Software Developer',
        start: '2017-01',
        end: '2022-05',
        summary: {
          es: 'Aplicaciones web, dashboards y APIs REST con Django, e integración de sistemas de visión artificial y hardware especializado en producción.',
          en: 'Web applications, dashboards and REST APIs with Django, and integration of computer vision systems and specialized hardware into production.',
        },
      },
    ],
    stack: ['Python', 'Django', 'PyQt', 'AWS'],
  },
];

// Official certifications. The section only appears when there is at least one. Example:
// { name: 'Google Cloud Professional Cloud Developer', issuer: 'Google Cloud', date: '2027-03', url: 'https://...' },
export const certifications: Certification[] = [];

export const education: Education[] = [
  {
    title: {
      es: 'Máster en Diseño y Gestión de Proyectos Tecnológicos',
      en: "Master's Degree in Design and Management of Technological Projects",
    },
    school: 'UNIR',
    start: '2021-10',
    end: '2022-07',
    note: { es: 'Online', en: 'Online' },
  },
  {
    title: { es: 'Grado en Ingeniería Informática', en: "Bachelor's Degree in Computer Science" },
    school: 'UNIR',
    start: '2017-10',
    end: '2021-07',
    note: { es: 'Online', en: 'Online' },
  },
  {
    title: {
      es: 'CFGS en Administración de Sistemas Informáticos en Red',
      en: 'Higher Vocational Training in Networked Computer Systems Administration',
    },
    school: 'Salesianos Los Boscos',
    start: '2015-09',
    end: '2017-06',
    note: { es: 'Dual bilingüe', en: 'Bilingual dual program' },
  },
];

export const spokenLanguages: Text[] = [
  { es: 'Español (nativo)', en: 'Spanish (native)' },
  { es: 'Inglés (nivel profesional)', en: 'English (professional working proficiency)' },
];
