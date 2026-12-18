/**
 * Coleção tipada dos cursos.
 * Textos, rotas, links de pagamento, periodicidade, imagens e metadados vivem aqui.
 * Para incluir um quarto curso, acrescente um objeto ao array `courses`
 * (e, se quiser imagem própria, uma entrada em scripts/image-prompts.mjs).
 * Este arquivo não importa nada em tempo de execução: o utilitário de links
 * (tools/links-youtube.mjs) também o lê diretamente com Node.
 */

export type ImageKey = 'portada' | 'temperamentos' | 'demonologia' | 'templarios';

/** Recorte visual próprio de cada curso. */
export type Frame = 'arco' | 'nicho' | 'marco';

export interface Billing {
  /** Rótulo exibido perto do botão. */
  label: string;
  /** Forma curta, usada na barra inferior e no catálogo. */
  short: string;
  /** Aviso exibido junto aos botões de compra. */
  note: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Course {
  /** Código interno curto, usado no parâmetro sck (ex.: yt_v023_fix_dem). */
  code: string;
  /** Rota sem barras: /<slug>/ */
  slug: string;
  number: string;
  theme: string;
  /** Nome comercial completo — usado como H1. */
  title: string;
  /** Nome curto para migalhas e links cruzados. */
  shortName: string;
  catalogQuestion: string;
  opening: string;
  /** Resumo da carga, ex.: "12 lecciones · video narrado · en español". */
  load: string;
  lessons: number;
  checkoutUrl: string;
  billing: Billing;
  seo: { title: string; description: string };
  image: {
    key: ImageKey;
    /** Texto alternativo da composição SVG provisória. */
    altSvg: string;
    /** Texto alternativo da imagem final em images/originals (descreve o arquivo real). */
    altApi: string;
    /** Ponto focal para object-position. */
    focus: string;
  };
  frame: Frame;
  reflection: { title: string; paragraphs: string[]; note?: string };
  objectives: string[];
  audience: string[];
  topicsNote: string;
  topics: { title: string; body: string }[];
  faqs: Faq[];
  closing: { title: string; text: string };
  /** Texto do link descritivo no catálogo. */
  catalogLinkText: string;
}

const ANUAL: Billing = {
  label: 'Suscripción anual',
  short: 'Plan anual',
  note: 'Consulta el precio, la moneda y las condiciones de renovación en Hotmart antes de confirmar.',
};

export const courses: Course[] = [
  {
    code: 'tem',
    slug: 'temperamentos',
    number: '01',
    theme: 'Autoconocimiento y virtudes',
    title: 'Los 4 Temperamentos: Guía Cristiana para Conocerte y Vivir Mejor',
    shortName: 'Los 4 temperamentos',
    catalogQuestion: '¿Por qué reacciono así cuando alguien me corrige?',
    opening:
      'Una misma crítica puede hacer que respondas de inmediato o que pases horas dándole vueltas. ¿Qué puedes aprender de esa primera reacción? En 12 lecciones, explorarás tus tendencias y elegirás una virtud concreta para trabajar en tu vida diaria.',
    load: '12 lecciones prácticas · video narrado · en español',
    lessons: 12,
    checkoutUrl: 'https://pay.hotmart.com/F102202289Y',
    billing: ANUAL,
    seo: {
      title: 'Los 4 temperamentos a la luz de la fe cristiana | Curso en español',
      description:
        'Curso de 12 lecciones para reconocer los temperamentos colérico, melancólico, sanguíneo y flemático según la tradición cristiana, y elegir una virtud para tu vida diaria.',
    },
    image: {
      key: 'temperamentos',
      altSvg:
        'Ilustración de cuatro retratos de adultos distintos, pintados sobre una misma tabla de madera e iluminados por una luz lateral cálida.',
      altApi:
        'Cuatro adultos con reacciones distintas, de la alegría al enojo, la oración serena con un rosario y el abatimiento, junto a imágenes de aire, fuego, agua y tierra.',
      focus: '55% 35%',
    },
    frame: 'arco',
    reflection: {
      title: 'Tu primera reacción',
      paragraphs: [
        'Recuerda una conversación difícil de los últimos días. Quizá alguien corrigió tu trabajo delante de otros, o un familiar te dijo algo que no esperabas.',
        'Ahora separa dos momentos. El primero es el impulso: lo que sentiste en los primeros segundos, las ganas de contestar, de callar, de justificarte o de quitarle importancia. El segundo es la respuesta: lo que al final dijiste o hiciste. Entre uno y otro hay un pequeño espacio, y en ese espacio trabaja tu libertad.',
        'Imagina ahora la misma escena vivida con paciencia. No se trata de fingir que no te dolió, sino de escuchar hasta el final, preguntar antes de defenderte o dejar la respuesta para cuando estés más sereno. ¿Qué habría cambiado?',
      ],
      note: 'Esto es una reflexión personal, no un test psicológico ni un diagnóstico. Sirve para empezar a observarte con más honestidad y también con más misericordia.',
    },
    objectives: [
      'Reconocer los rasgos de los temperamentos colérico, melancólico, sanguíneo y flemático, y notar cuáles aparecen con más fuerza en ti.',
      'Identificar los dones y las dificultades de tus tendencias, y cómo se manifiestan en la convivencia de cada día.',
      'Elegir una virtud concreta y escribir un plan personal sencillo, acompañado por ejemplos de santos y reflexiones bíblicas.',
    ],
    audience: [
      'Notas reacciones que se repiten y quieres entender de dónde vienen.',
      'Buscas crecer en virtudes con pasos concretos, no con frases generales.',
      'Quieres convivir mejor en tu familia, tu trabajo o tu comunidad.',
      'Prefieres aprender con calma, a tu ritmo, con lecciones en video.',
    ],
    topicsNote:
      'El curso tiene 12 lecciones. Estos bloques agrupan los temas que recorre y no corresponden uno a uno con las lecciones.',
    topics: [
      {
        title: 'Los cuatro temperamentos en la vida real',
        body: 'Cómo se reconocen el colérico, el melancólico, el sanguíneo y el flemático en situaciones cotidianas, y por qué una misma escena provoca reacciones tan distintas.',
      },
      {
        title: 'Tus tendencias: dones y dificultades',
        body: 'Una mirada honesta a lo que cada temperamento facilita y a lo que le cuesta, sin convertirlo en excusa ni en condena.',
      },
      {
        title: 'Las virtudes en la convivencia',
        body: 'Cómo se relacionan las virtudes con momentos concretos: una corrección, un desacuerdo, una espera, una tarea compartida.',
      },
      {
        title: 'Santos, Escritura y tu plan personal',
        body: 'Ejemplos de santos y reflexiones bíblicas que acompañan el camino, y un plan sencillo para trabajar una virtud en tu vida diaria.',
      },
    ],
    faqs: [
      {
        q: '¿Y si me identifico con más de un temperamento?',
        a: 'Es algo frecuente. Muchas personas reconocen rasgos de dos temperamentos, uno más marcado que el otro. El curso te ayuda a observar tus tendencias en situaciones concretas, no a encajar en una sola casilla.',
      },
      {
        q: '¿Es un test de personalidad o un diagnóstico?',
        a: 'No. Es una formación cristiana para reflexionar sobre tus tendencias y crecer en virtudes. No sustituye la orientación de un profesional de la salud mental si la necesitas.',
      },
      {
        q: '¿En qué idioma y formato son las lecciones?',
        a: 'Son 12 lecciones prácticas en video narrado, en español.',
      },
    ],
    closing: {
      title: 'Empieza por una virtud',
      text: 'Si al leer la reflexión pensaste en una conversación concreta, ya tienes un buen punto de partida. En la oferta de Hotmart puedes revisar el precio y las condiciones del plan antes de decidir.',
    },
    catalogLinkText: 'Conoce el curso sobre los temperamentos',
  },
  {
    code: 'dem',
    slug: 'demonologia-catolica',
    number: '02',
    theme: 'Discernimiento y vida espiritual',
    title: 'La Demonología Católica',
    shortName: 'La demonología católica',
    catalogQuestion: '¿Qué enseña la Iglesia sobre la tentación y el mal?',
    opening:
      'Después de escuchar un relato sobre un exorcismo, quizá te preguntes qué enseña realmente la Iglesia. Este curso empieza por la Escritura y el Magisterio para estudiar la tentación, el discernimiento y los límites de lo que podemos afirmar.',
    load: '10 lecciones de 27 a 29 minutos · en español',
    lessons: 10,
    checkoutUrl: 'https://pay.hotmart.com/J100323225F?off=5dsn2n73',
    billing: ANUAL,
    seo: {
      title: 'Curso de demonología católica: discernimiento y combate espiritual',
      description:
        'Diez lecciones para estudiar, desde la Escritura y el Magisterio, la tentación, el combate espiritual y el discernimiento prudente. Un curso formativo, no de práctica.',
    },
    image: {
      key: 'demonologia',
      altSvg:
        'Ilustración del interior sereno de una capilla de piedra, con un crucifijo en el ábside, un libro sobre un atril y una vela encendida al fondo.',
      altApi:
        'Un sacerdote con estola morada sostiene un crucifijo iluminado dentro de una iglesia; detrás de él aparece la figura de un ángel.',
      focus: '30% 35%',
    },
    frame: 'nicho',
    reflection: {
      title: 'Estudiar no es lo mismo que estar autorizado',
      paragraphs: [
        'Quien estudia la historia de la cirugía no queda preparado por eso para operar. Algo parecido ocurre aquí: se puede estudiar con seriedad lo que la Iglesia enseña sobre el exorcismo sin que ese estudio autorice a nadie a practicarlo.',
        'En la Iglesia, el exorcismo es un acto reservado. Lo realiza un sacerdote con licencia expresa de su obispo. Un laico que estudia el tema no adquiere esa función, y tampoco la necesita para vivir una fe sólida.',
        'Lo que sí está al alcance de todos es otra cosa: conocer la enseñanza de la Iglesia, aprender a discernir con prudencia y sostener una vida espiritual ordinaria, con oración, sacramentos y vida en comunidad. Ese es el camino que propone este curso.',
      ],
      note: 'Este curso es formativo. No sustituye la atención de un profesional de la salud ni el acompañamiento de un sacerdote o de tu parroquia. Si estás atravesando un sufrimiento intenso, busca primero esa ayuda.',
    },
    objectives: [
      'Conocer los fundamentos bíblicos y la enseñanza del Magisterio sobre los demonios, la tentación y el mal, con referencias a los Padres de la Iglesia y a Santo Tomás de Aquino.',
      'Comprender cómo actúa la tentación y qué medios propone la tradición católica para el combate espiritual frente al mundo y la concupiscencia.',
      'Entender las categorías de obsesión, vejación y posesión, y por qué la Iglesia pide distinguir lo espiritual del sufrimiento psíquico antes de cualquier conclusión.',
    ],
    audience: [
      'Escuchaste relatos sobre exorcismos y quieres saber qué enseña de verdad la Iglesia.',
      'Te interesa la tentación y el combate espiritual desde la teología, no desde el sensacionalismo.',
      'Buscas bases sólidas para conversar sobre estos temas en tu familia o tu comunidad.',
      'Prefieres estudiar con fuentes y con límites claros sobre lo que se puede afirmar.',
    ],
    topicsNote:
      'El curso tiene 10 lecciones de 27 a 29 minutos. Estos bloques agrupan los temas que recorre y no corresponden uno a uno con las lecciones.',
    topics: [
      {
        title: 'La Escritura, el Magisterio y los Padres',
        body: 'Los fundamentos bíblicos y la enseñanza de la Iglesia como punto de partida, con referencias a los Padres de la Iglesia.',
      },
      {
        title: 'La naturaleza de los demonios según Santo Tomás',
        body: 'Cómo explica Santo Tomás de Aquino la naturaleza de los demonios, una referencia clásica de la teología católica.',
      },
      {
        title: 'Tentación, mundo y concupiscencia',
        body: 'Cómo actúa la tentación y qué medios propone la tradición para enfrentarla en el combate espiritual de cada día.',
      },
      {
        title: 'El misterio de la iniquidad en la historia',
        body: 'Una lectura de fe sobre el mal en la historia humana, sin explicaciones fáciles ni sensacionalismo.',
      },
      {
        title: 'Discernimiento prudente y normas de la Iglesia',
        body: 'Obsesión, vejación y posesión como categorías de estudio; la distinción entre lo espiritual y el sufrimiento psíquico; las normas de la Iglesia sobre el exorcismo y las prácticas de la vida espiritual.',
      },
    ],
    faqs: [
      {
        q: '¿Este curso me enseña a realizar exorcismos?',
        a: 'No. El curso estudia lo que la Iglesia enseña sobre el exorcismo y sus normas, pero no prepara para practicarlo ni ofrece rituales. En la Iglesia, el exorcismo lo realiza un sacerdote con licencia de su obispo.',
      },
      {
        q: '¿Me ayudará a saber si alguien está poseído?',
        a: 'No. El curso no ofrece listas de síntomas ni autodiagnósticos. Explica por qué la Iglesia pide prudencia y distinguir lo espiritual del sufrimiento psíquico. Ante una situación concreta, acude a un profesional de la salud y a un sacerdote.',
      },
      {
        q: '¿Qué tono tiene el curso?',
        a: 'Formativo y sereno. Parte de la Escritura y del Magisterio, y pone en el centro el discernimiento y la vida espiritual ordinaria, no los relatos impactantes.',
      },
      {
        q: '¿En qué idioma y formato son las lecciones?',
        a: 'Son 10 lecciones en español, de 27 a 29 minutos cada una.',
      },
    ],
    closing: {
      title: 'Estudia el tema con fundamento',
      text: 'Si quieres entender lo que la Iglesia enseña sobre la tentación y el mal, con prudencia y sin sensacionalismo, revisa la oferta en Hotmart. Allí verás el precio y las condiciones del plan antes de decidir.',
    },
    catalogLinkText: 'Conoce el curso de demonología católica',
  },
  {
    code: 'tpl',
    slug: 'caballeros-templarios',
    number: '03',
    theme: 'Historia de la Iglesia',
    title: 'Los Caballeros Templarios: Historia y Verdad',
    shortName: 'Los caballeros templarios',
    catalogQuestion: '¿Cómo se distingue la historia de los templarios de la leyenda?',
    opening:
      '¿Qué queda de la historia de los templarios cuando dejamos a un lado las novelas? En cinco lecciones seguirás el recorrido de la orden, desde sus orígenes hasta el proceso que llevó a su disolución, y conocerás documentos como el Pergamino de Chinon.',
    load: '5 lecciones · en español',
    lessons: 5,
    checkoutUrl: 'https://pay.hotmart.com/O100345420Q?off=tym50f6f',
    billing: ANUAL,
    seo: {
      title: 'Historia de los caballeros templarios: mitos y realidad | Curso',
      description:
        'Cinco lecciones para seguir a la Orden del Temple desde sus orígenes hasta su disolución, conocer el Pergamino de Chinon y separar la historia de la leyenda.',
    },
    image: {
      key: 'templarios',
      altSvg:
        'Ilustración de un caballero templario con cota de malla y manto blanco con una discreta cruz roja, de pie en un patio de piedra con arcos.',
      altApi:
        'Un caballero templario con cota de malla y manto con la cruz roja apoya la mano en la empuñadura de su espada; al fondo, otros caballeros a caballo y un estandarte.',
      focus: '62% 30%',
    },
    frame: 'marco',
    reflection: {
      title: 'Dos preguntas ante una acusación',
      paragraphs: [
        'Durante el proceso contra los templarios se registraron acusaciones graves. Un lector apresurado puede tomarlas como hechos probados; otro, descartarlas sin más. Las dos reacciones olvidan lo mismo: cada documento también tiene su propia historia.',
        'Prueba con dos preguntas. La primera: ¿quién la registró? No es lo mismo una declaración anotada por quienes acusan que una recogida por quienes defienden. La segunda: ¿en qué circunstancias? Una respuesta dada bajo presión o en prisión no pesa igual que una dada en libertad.',
        'Estas preguntas no deciden por sí solas qué ocurrió, pero cambian la forma de leer. Son el punto de partida para separar lo que dicen las fuentes de lo que se repitió después.',
      ],
    },
    objectives: [
      'Seguir el origen de la Orden del Temple con Hugo de Payns y San Bernardo de Claraval, y conocer su regla de vida y su organización.',
      'Situar a los templarios en el contexto de las Cruzadas y entender el proceso que llevó a la disolución de la orden, hasta la figura de Jacques de Molay.',
      'Distinguir la historia documentada de los mitos modernos, desde una perspectiva católica y con atención a fuentes como el Pergamino de Chinon.',
    ],
    audience: [
      'Leíste novelas o viste documentales y quieres saber qué hay de cierto.',
      'Te interesa la historia de la Iglesia contada con rigor y desde la fe.',
      'Quieres aprender a leer con criterio las afirmaciones históricas que circulan sin contexto.',
      'Buscas un curso breve, de cinco lecciones, para empezar.',
    ],
    topicsNote:
      'El curso tiene 5 lecciones. Estos bloques agrupan los temas que recorre y no corresponden uno a uno con las lecciones.',
    topics: [
      {
        title: 'El nacimiento de la Orden del Temple',
        body: 'Hugo de Payns, el apoyo de San Bernardo de Claraval y el origen de una orden a la vez religiosa y militar.',
      },
      {
        title: 'Una regla de vida y una organización',
        body: 'Cómo vivían los templarios, qué normas seguían y cómo se organizaba la orden.',
      },
      {
        title: 'De las Cruzadas al proceso',
        body: 'El papel de la orden en las Cruzadas y el proceso que llevó a su disolución, con la figura de Jacques de Molay.',
      },
      {
        title: 'Documentos, historiadores y mitos modernos',
        body: 'El Pergamino de Chinon y los trabajos de historiadores como Malcolm Barber, Barbara Frale y Alain Demurger, frente a las leyendas que surgieron después.',
      },
    ],
    faqs: [
      {
        q: '¿Qué fuentes se estudian?',
        a: 'La presentación del curso menciona el Pergamino de Chinon y los trabajos de historiadores como Malcolm Barber, Barbara Frale y Alain Demurger. Esos autores se citan como referencia; no participan en el curso. Para ver el detalle de los materiales, revisa la descripción de la oferta en Hotmart antes de suscribirte.',
      },
      {
        q: '¿El curso confirma las teorías sobre tesoros o sociedades secretas?',
        a: 'El curso dedica atención a los mitos modernos para distinguirlos de la historia documentada. No parte de esas teorías ni las da por ciertas.',
      },
      {
        q: '¿Es un curso de historia o una visión religiosa?',
        a: 'Es historia de la Iglesia contada desde una perspectiva católica, apoyada en documentos y en el trabajo de historiadores.',
      },
      {
        q: '¿En qué idioma son las lecciones?',
        a: 'Son 5 lecciones en español.',
      },
    ],
    closing: {
      title: 'Lee la historia con otras preguntas',
      text: 'Si te quedaste pensando en las dos preguntas de la reflexión, el curso las aplica a todo el recorrido de la orden. En Hotmart puedes revisar el precio y las condiciones del plan antes de decidir.',
    },
    catalogLinkText: 'Conoce el curso sobre los caballeros templarios',
  },
];

/** Perguntas comuns a todos os cursos (plano e pagamento), geradas a partir da periodicidade. */
export function sharedFaqs(course: Course): Faq[] {
  return [
    {
      q: '¿Cómo es el plan?',
      a: `Es una ${course.billing.label.toLowerCase()} a este curso, que se contrata por separado de los demás. El precio, la moneda y las condiciones de renovación aparecen en Hotmart antes de confirmar.`,
    },
    {
      q: '¿Dónde se hace el pago?',
      a: 'En Hotmart, la plataforma que procesa el pago y da acceso al curso. Al pulsar «Ver precio en Hotmart» sales de este sitio y llegas a la oferta. Este sitio no recibe datos de tarjeta.',
    },
  ];
}

export function getCourse(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug);
}
