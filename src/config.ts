// Personal details shown in the portfolio. Edit freely.
// Experience, certifications and education live in src/cv.ts.

export const profile = {
  name: 'Javier Galilea',
  role: {
    es: 'Senior Software Engineer · Backend Python',
    en: 'Senior Software Engineer · Python back end',
  },
  // The sentence under the name, at the top of the page.
  tagline: {
    es: 'Ingeniero backend con más de 9 años en fintech y sistemas con mucho volumen de datos. Arquitecturas orientadas a eventos, microservicios y fiabilidad en producción.',
    en: 'Back-end engineer with 9+ years in fintech and data-intensive systems. Event-driven architectures, microservices and production reliability.',
  },
  // Quick facts under the tagline.
  facts: {
    es: [
      { label: 'Ahora', value: 'Senior Software Engineer en Ciklum' },
      { label: 'Experiencia', value: '+9 años en backend Python' },
      { label: 'Sector', value: 'Fintech y sistemas de datos' },
      { label: 'Ubicación', value: 'Logroño · Remoto (CET/UE)' },
    ],
    en: [
      { label: 'Now', value: 'Senior Software Engineer at Ciklum' },
      { label: 'Experience', value: '9+ years in Python back end' },
      { label: 'Industry', value: 'Fintech and data systems' },
      { label: 'Location', value: 'Logroño, Spain · Remote (CET/EU)' },
    ],
  },
  // One string per paragraph.
  about: {
    es: [
      'Me gusta encargarme de todo el ciclo de vida de un servicio backend: diseñarlo, construirlo y mantenerlo sano en producción con observabilidad, respuesta a incidentes y ajuste de rendimiento. He liderado migraciones complejas en GCP y AWS, y desde 2022 trabajo en remoto con equipos distribuidos por Europa.',
    ],
    en: [
      'I like owning the whole life cycle of a back-end service: designing it, building it and keeping it healthy in production through observability, incident response and performance tuning. I have led complex migrations on GCP and AWS, and since 2022 I have worked fully remote with distributed European teams.',
    ],
  },
  // Links shown in the contact block. Leave one empty to hide it.
  links: {
    github: 'https://github.com/jgalilea',
    linkedin: 'https://www.linkedin.com/in/jgalilea/',
    cv: '', // link to the PDF; also turns the main button into "Download CV"
    email: '', // shown in the contact block
  },
};
