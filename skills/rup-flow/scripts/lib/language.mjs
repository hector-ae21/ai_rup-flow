/**
 * The words of the documents, by language. Every heading, column, label and sentence that a
 * template or a command writes has a key here; readers accept the value of any language.
 * A key ending in a colon labels the text that follows it on its line.
 */
export const STRINGS = {
  en: {
    overview: 'Overview', requirements: 'Requirements', analysis: 'Analysis', design: 'Design',
    implementation: 'Implementation', tests: 'Tests', quality: 'Quality',
    useCases: 'Use cases', useCase: 'Use case', actor: 'Actor', actors: 'Actors', package: 'Package',
    requirement: 'Requirement', status: 'Status', card: 'card', useCaseDiagram: 'Use-case diagram',
    byActor: 'By actor', draft: 'draft', reviewed: 'reviewed', approved: 'approved',

    rootTitle: '— RUP documentation',
    rootFree: 'Generated with the free edition of `rup-flow`. Every diagram is a `.puml` source with its rendered `.svg` next to it.',
    discipline: 'Discipline', folder: 'Folder', purpose: 'Purpose', domainModel: 'Domain model',
    domainPurpose: 'Business concepts and rules',
    requirementsPurpose: 'Actors, requirements and use-case specifications',
    analysisClasses: 'Analysis classes', openQuestions: 'Open questions',
    pathsNote: 'Paths in this tree can be changed in `rup.config.json`; the folder names above are the defaults.',
    rootFreeNote: 'The free edition covers the first three disciplines at a basic level. rup-flow Pro adds the ranked domain model, use-case diagrams, collaborations, design, implementation, traceability, audits, code to RUP and RUP to code, themes and the interactive explorer: [rup-flow Pro]({{proUrl}}).',

    domainProblem: 'What business problem this model covers and which part of the system it feeds.',
    diagram: 'Diagram', simplifiedDomainModel: 'Simplified domain model', entityDictionary: 'Entity dictionary',
    entity: 'Entity', definition: 'Definition', keyAttributes: 'Key attributes', source: 'Source',
    businessRules: 'Business rules', id: 'ID', rule: 'Rule', entities: 'Entities',
    domainFreeNote: 'The ranked domain model (levels of importance, attributes) and the entity lifecycles are part of [rup-flow Pro]({{proUrl}}).',

    stereotypesNote: 'Stereotypes: `<<boundary>>` interface, `<<control>>` coordination, `<<entity>>` domain information.',
    analysisFreeNote: 'Use-case realizations (collaboration diagrams and analysis cards) are part of [rup-flow Pro]({{proUrl}}).',

    question: 'Question', blocks: 'Blocks', asked: 'Asked', answer: 'Answer',
    type: 'Type', goal: 'Goal', relatedUseCases: 'Related use cases',
    actorTypes: 'Type: Primary, Secondary or System.',

    index: 'Index', requirementsCatalogue: 'Requirements catalogue',
    indexNoteFree: 'The index is generated from the use-case cards by the `index` command. Edit the cards (front matter: `actor`, `package`, `includes`, `extends`), not this block.',
    conventions: 'Conventions',
    specConvention: '`{{specFile}}` is the behavioural source of truth of a use case: a statechart with the Actor/System conversation.',
    folderConventionFree: 'Each use-case folder holds `README.md` and `{{specFile}}`.',
    requirementsFreeNote: 'Use-case diagrams (general and per actor) and wireframes are part of [rup-flow Pro]({{proUrl}}).',

    functional: 'Functional', priority: 'Priority', origin: 'Origin', confirmedBy: 'Confirmed by',
    nonFunctional: 'Non-functional', qualityAttribute: 'Quality attribute', measure: 'Measure',
    rulesNote: 'Rules live in the domain model dictionary. Rules that change behaviour are repeated here with their ID.',

    useCaseInformation: 'Use-case information', field: 'Field', value: 'Value',
    typeChoices: 'Primary / Secondary, essential / real', level: 'Level',
    levelChoices: 'Summary / User goal / Subfunction', domainEntities: 'Domain entities',
    context: 'Context', contextPrompt: 'Why the actor does this and where it fits in the business.',
    preconditions: 'Preconditions', postconditions: 'Postconditions', success: 'Success:', failure: 'Failure:',
    mainFlow: 'Main flow', step: 'Step', system: 'System', alternativeFlows: 'Alternative flows',
    startsAtStep: 'Starts at step', condition: 'Condition', behaviour: 'Behaviour', ends: 'Ends',
    specification: 'Specification', specSource: 'Behaviour source of truth:', pending: 'Pending',
    useCaseFreeNote: 'Analysis, design and implementation cards, wireframes and traceability for this use case are part of [rup-flow Pro]({{proUrl}}).',
  },
  es: {
    overview: 'Resumen', requirements: 'Requisitos', analysis: 'Análisis', design: 'Diseño',
    implementation: 'Implementación', tests: 'Pruebas', quality: 'Calidad',
    useCases: 'Casos de uso', useCase: 'Caso de uso', actor: 'Actor', actors: 'Actores', package: 'Paquete',
    requirement: 'Requisito', status: 'Estado', card: 'ficha', useCaseDiagram: 'Diagrama de casos de uso',
    byActor: 'Por actor', draft: 'borrador', reviewed: 'revisado', approved: 'aprobado',

    rootTitle: '— documentación RUP',
    rootFree: 'Generada con la edición gratuita de `rup-flow`. Cada diagrama es una fuente `.puml` con su `.svg` renderizado al lado.',
    discipline: 'Disciplina', folder: 'Carpeta', purpose: 'Propósito', domainModel: 'Modelo de dominio',
    domainPurpose: 'Conceptos y reglas de negocio',
    requirementsPurpose: 'Actores, requisitos y especificaciones de casos de uso',
    analysisClasses: 'Clases de análisis', openQuestions: 'Preguntas abiertas',
    pathsNote: 'Las rutas de este árbol se pueden cambiar en `rup.config.json`; los nombres de carpeta de arriba son los predeterminados.',
    rootFreeNote: 'La edición gratuita cubre las tres primeras disciplinas en un nivel básico. rup-flow Pro añade el modelo de dominio jerarquizado, los diagramas de casos de uso, las colaboraciones, el diseño, la implementación, la trazabilidad, las auditorías, de código a RUP y de RUP a código, los temas y el explorador interactivo: [rup-flow Pro]({{proUrl}}).',

    domainProblem: 'Qué problema de negocio cubre este modelo y a qué parte del sistema alimenta.',
    diagram: 'Diagrama', simplifiedDomainModel: 'Modelo de dominio simplificado', entityDictionary: 'Diccionario de entidades',
    entity: 'Entidad', definition: 'Definición', keyAttributes: 'Atributos clave', source: 'Fuente',
    businessRules: 'Reglas de negocio', id: 'ID', rule: 'Regla', entities: 'Entidades',
    domainFreeNote: 'El modelo de dominio jerarquizado (niveles de importancia, atributos) y los ciclos de vida de las entidades forman parte de [rup-flow Pro]({{proUrl}}).',

    stereotypesNote: 'Estereotipos: `<<boundary>>` interfaz, `<<control>>` coordinación, `<<entity>>` información del dominio.',
    analysisFreeNote: 'Las realizaciones de casos de uso (diagramas de colaboración y fichas de análisis) forman parte de [rup-flow Pro]({{proUrl}}).',

    question: 'Pregunta', blocks: 'Bloquea', asked: 'Preguntada', answer: 'Respuesta',
    type: 'Tipo', goal: 'Objetivo', relatedUseCases: 'Casos de uso relacionados',
    actorTypes: 'Tipo: Primario, Secundario o Sistema.',

    index: 'Índice', requirementsCatalogue: 'Catálogo de requisitos',
    indexNoteFree: 'El índice se genera a partir de las fichas de los casos de uso con el comando `index`. Edite las fichas (front matter: `actor`, `package`, `includes`, `extends`), no este bloque.',
    conventions: 'Convenciones',
    specConvention: '`{{specFile}}` es la fuente de verdad del comportamiento de un caso de uso: un diagrama de estados con la conversación Actor/Sistema.',
    folderConventionFree: 'Cada carpeta de caso de uso contiene `README.md` y `{{specFile}}`.',
    requirementsFreeNote: 'Los diagramas de casos de uso (general y por actor) y los prototipos forman parte de [rup-flow Pro]({{proUrl}}).',

    functional: 'Funcionales', priority: 'Prioridad', origin: 'Origen', confirmedBy: 'Confirmado por',
    nonFunctional: 'No funcionales', qualityAttribute: 'Atributo de calidad', measure: 'Medida',
    rulesNote: 'Las reglas están en el diccionario del modelo de dominio. Las que cambian el comportamiento se repiten aquí con su ID.',

    useCaseInformation: 'Información del caso de uso', field: 'Campo', value: 'Valor',
    typeChoices: 'Primario / Secundario, esencial / real', level: 'Nivel',
    levelChoices: 'Resumen / Objetivo de usuario / Subfunción', domainEntities: 'Entidades del dominio',
    context: 'Contexto', contextPrompt: 'Por qué el actor hace esto y dónde encaja en el negocio.',
    preconditions: 'Precondiciones', postconditions: 'Postcondiciones', success: 'Éxito:', failure: 'Fallo:',
    mainFlow: 'Flujo principal', step: 'Paso', system: 'Sistema', alternativeFlows: 'Flujos alternativos',
    startsAtStep: 'Empieza en el paso', condition: 'Condición', behaviour: 'Comportamiento', ends: 'Termina',
    specification: 'Especificación', specSource: 'Fuente de verdad del comportamiento:', pending: 'Pendiente',
    useCaseFreeNote: 'Las fichas de análisis, diseño e implementación, los prototipos y la trazabilidad de este caso de uso forman parte de [rup-flow Pro]({{proUrl}}).',
  },
};

/** Adds the strings of an extension, given by language with the same keys in each. */
export function register(extra) {
  for (const [language, strings] of Object.entries(extra)) Object.assign(STRINGS[language], strings);
}

/** The language of the table that serves a `docLanguage` such as `es-ES`; English for the others. */
export function languageOf(docLanguage) {
  const code = String(docLanguage ?? '').slice(0, 2).toLowerCase();
  return Object.hasOwn(STRINGS, code) ? code : 'en';
}

export const t = (docLanguage, key) => STRINGS[languageOf(docLanguage)][key];

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const alternatives = (values) => `(?:${[...new Set(values)].map(escape).join('|')})`;

/** A regular expression source that matches the value of a key in any language. */
export const anyOf = (key) => alternatives(Object.values(STRINGS).map((strings) => strings[key]));

/** A regular expression source that matches an English heading or word, or its translations. */
export function translationsOf(english) {
  const keys = Object.keys(STRINGS.en).filter((key) => STRINGS.en[key] === english);
  return alternatives([english, ...keys.flatMap((key) => Object.values(STRINGS).map((strings) => strings[key]))]);
}

/**
 * The English form, in lower case, of a heading, column or value written in any language. A word
 * that two keys share is read as the first of them.
 */
export function canonical(text) {
  const wanted = String(text).trim().toLowerCase();
  if (Object.values(STRINGS.en).some((value) => value.toLowerCase() === wanted)) return wanted;
  for (const strings of Object.values(STRINGS)) {
    const key = Object.keys(strings).find((name) => strings[name].toLowerCase() === wanted);
    if (key) return STRINGS.en[key].toLowerCase();
  }
  return wanted;
}

/**
 * A Markdown template written in English, in another language: its headings, table cells, whole
 * lines, leading labels, list items and link texts that the table holds. Front matter and fenced
 * blocks stay as they are.
 */
export function localize(content, docLanguage) {
  const language = languageOf(docLanguage);
  if (language === 'en') return content;
  const to = STRINGS[language];
  const phrases = new Map();
  for (const [key, value] of Object.entries(STRINGS.en)) if (!phrases.has(value)) phrases.set(value, to[key]);
  const labels = [...phrases].filter(([value]) => value.endsWith(':')).sort(([a], [b]) => b.length - a.length);

  const links = (text) => text.replace(/\[([^\]]+)\](?=\()/g, (whole, label) => (phrases.has(label) ? `[${phrases.get(label)}]` : whole));
  const phrase = (text) => phrases.get(text) ?? links(text);
  const line = (text) => {
    const heading = /^(#{1,6} )(.*)$/.exec(text);
    if (heading) {
      const suffixed = /^(.*?)( — .+)$/.exec(heading[2]);
      if (phrases.has(heading[2])) return `${heading[1]}${phrases.get(heading[2])}`;
      return suffixed ? `${heading[1]}${suffixed[1]} ${phrase(suffixed[2].slice(1))}` : text;
    }
    if (text.startsWith('|')) return text.split('|').map((cell) => (cell.trim() ? ` ${phrase(cell.trim())} ` : cell)).join('|');
    const [, prefix, rest] = /^((?:[-*] |> )?)(.*)$/.exec(text);
    if (phrases.has(rest)) return `${prefix}${phrases.get(rest)}`;
    const label = labels.find(([value]) => rest.startsWith(value));
    return `${prefix}${links(label ? `${label[1]}${rest.slice(label[0].length)}` : rest)}`;
  };

  let fence = false;
  let front = false;
  return content.split('\n').map((text, at) => {
    if (text.startsWith('```')) fence = !fence;
    if (text === '---' && (at === 0 || front)) {
      front = !front;
      return text;
    }
    return fence || front || text.startsWith('```') ? text : line(text);
  }).join('\n');
}
