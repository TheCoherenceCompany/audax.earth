/* The page registry, carried over from ROUTES in app.jsx. One entry per page; the nav,
   the mobile sheet, the footer, the <title>, the description and the canonical URL are all
   derived from it, so adding a page means one entry here plus a file in src/pages/.

   Fields as in app.jsx (minus `view`, which is now the page file itself):
     nav     short label for the top nav and mobile sheet; omit to leave out
     footer  label in the footer's Explore column; defaults to `nav`
     navAs   key of the menu entry this page belongs under (marks it active)
     chrome  false for a stand-alone page that renders its own nav and footer
     image   1200×630 share card under /assets/og/; defaults to the Audax OS card
   An entry with no `nav` and no `footer` is unlisted: built, but in no menu. */

export interface Route {
  title: string;
  description: string;
  nav?: string;
  footer?: string;
  navAs?: string;
  chrome?: boolean;
  lang?: string;
  image?: string;
  imageAlt?: string;
}

export const ROUTES = {
  why: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    nav: 'Why?',
    title: 'Why work needs a new operating system - Audax OS',
    description: 'Why the world of work needs a new operating system for the agentic age.',
  },
  agents: {
    image: '/assets/og/three-kinds-of-agent.jpg',
    imageAlt: 'Three kinds of agent: assistant, lead and senior, by what they hold and how much autonomy and responsibility they have',
    nav: 'Agents',
    title: 'Three kinds of agent - Audax OS',
    description: 'Assistant, lead and senior. A framework for designing AI agents as team members, by their level of autonomy and responsibility.',
  },
  'agents-kinds': {
    image: '/assets/og/three-kinds-of-agent.jpg',
    imageAlt: 'Three kinds of agent: assistant, lead and senior, by what they hold and how much autonomy and responsibility they have',
    navAs: 'agents',
    title: 'Three kinds of agent: assistant, lead and senior - Audax OS',
    description: 'Three levels of autonomy and responsibility, with a communications example of each, and the questions to ask before choosing one.',
  },
  'agents-hold': {
    image: '/assets/og/three-kinds-of-agent.jpg',
    imageAlt: 'Three kinds of agent: assistant, lead and senior, by what they hold and how much autonomy and responsibility they have',
    navAs: 'agents',
    title: 'What agents hold: charters, playbooks and skills - Audax OS',
    description: 'Charters, playbooks and skills; goal, KPI, cycle and plan; and how gates and review agents keep it safe.',
  },
  'agents-next': {
    image: '/assets/og/three-kinds-of-agent.jpg',
    imageAlt: 'Three kinds of agent: assistant, lead and senior, by what they hold and how much autonomy and responsibility they have',
    navAs: 'agents',
    title: 'Agents: coming next and research notes - Audax OS',
    description: 'The other work in agent definition under way in AudaxOS, and the research notes behind the framework.',
  },
  'agents-ja': {
    image: '/assets/og/three-kinds-of-agent.jpg',
    imageAlt: 'Three kinds of agent: assistant, lead and senior, by what they hold and how much autonomy and responsibility they have',
    navAs: 'agents',
    lang: 'ja',
    title: '3種類のエージェント - Audax OS',
    description: 'アシスタント、リード、シニア。自律性と責任のレベルに応じて、AIエージェントをチームの一員として設計するためのフレームワークです。調査ノートの付録付き。',
  },
  map: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    nav: 'The Map',
    title: 'The Map: what changed and what became load-bearing - Audax OS',
    description: 'What Audax OS is mapping: what changed, what became load-bearing and the architecture proposed in response.',
  },
  spheres: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    nav: 'Spheres',
    title: 'Spheres: the five horizontal spheres - Audax OS',
    description: 'The five horizontal spheres of Audax OS: Value, Work, Relationship & Purpose, Learning and Communication.',
  },
  layers: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    nav: 'Layers',
    title: 'Layers: the five vertical layers - Audax OS',
    description: 'The five vertical layers of Audax OS: Individual, Team, Organization, Organization Family and Ecosystem.',
  },
  modes: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    nav: 'Modes',
    title: 'Modes: three modes of collaboration - Audax OS',
    description: 'Three modes of collaboration: Human to Human, Human to Agent and Agent to Agent.',
  },
  whofor: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    nav: 'Who For?',
    title: 'Who For? Global, remote and fractional organizations - Audax OS',
    description: 'Who Audax OS is designed to serve: global, remote, fractional and human-AI organizations.',
  },
  camp: {
    nav: 'Camp',
    chrome: false,
    footer: 'Camp Audax',
    image: '/assets/og/camp-audax.jpg',
    imageAlt: 'Camp Audax: people sitting in a circle among tents in the redwoods, with the title "AI as the coordination layer of a wiser, regenerative society" and the dates 15-18 October 2026, Camp Navarro, California',
    // The description said "six days"; the page itself says 15–18 October, four days and
    // three nights (page-camp.jsx CAMP_PRACTICAL), so it now says four.
    title: 'Camp Audax - 15–18 October 2026, Camp Navarro, California',
    description: 'AI as the coordination layer of a wiser, regenerative society. Four days in the redwoods for those building, funding, applying and shaping AI for societal good.',
  },
  'living-intelligence': {
    chrome: false,
    image: '/assets/og/living-intelligence.jpg',
    imageAlt: 'Living Intelligence: three overlapping circles for the Biosphere, Humans and AI with a leaf at their centre, over rows of the words Biosphere, Humans, AI on a forest-green ground.',
    title: 'Living Intelligence - Coevolution for a Regenerative Future',
    description: 'A shared north star for the relationship between the living world, human beings and artificial/augmented intelligence, designed and tested in community.',
  },
  sorrel: {
    chrome: false,
    image: '/assets/og/camp-audax.jpg',
    imageAlt: 'Camp Audax, home of Sorrel: people sitting in a circle among tents in the redwoods, with the title "AI as the coordination layer of a wiser, regenerative society" and the dates 15-18 October 2026, Camp Navarro, California',
    footer: 'Sorrel, the camp agent',
    title: 'Sorrel, the camp agent - Camp Audax',
    description: 'Sorrel is Camp Audax\u2019s agent: consent-based, built to orient, remember and connect and still unfinished on purpose. Come and help raise it.',
  },
  build: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    footer: "Let's Build the OS",
    title: "Let's Build the OS - Audax OS",
    description: 'Join to co-create and help co-create the organizational OS for the agentic age.',
  },
  join: {
    imageAlt: 'Audax OS share card on a forest-green ground: How do we build thriving organizations in the age of humans and agents?',
    title: 'Join: co-create the organizational OS - Audax OS',
    description: 'Join to co-create on the organizational OS for the agentic age, and help shape Audax OS for humans and agents working together.',
  },
} satisfies Record<string, Route>;

export type RouteKey = keyof typeof ROUTES;

/** The canonical home is `/`, which is the Why page. */
export const HOME: RouteKey = 'why';

/** `/<key>/`, with the home page at `/`. `section` is an element id on that page. */
export const href = (key: RouteKey, section?: string): string =>
  (key === HOME ? '/' : `/${key}/`) + (section ? `#${section}` : '');

export const route = (key: RouteKey): Route => ROUTES[key];

export const navPages = () => (Object.entries(ROUTES) as [RouteKey, Route][])
  .filter(([, r]) => r.nav)
  .map(([key, r]) => ({ key, label: r.nav as string }));

export const footerPages = () => (Object.entries(ROUTES) as [RouteKey, Route][])
  .filter(([, r]) => r.footer || r.nav)
  .map(([key, r]) => ({ key, label: (r.footer || r.nav) as string }));

/** The menu entry a page belongs under: its own, or the one named in `navAs`. */
export const navKey = (key: RouteKey): string => route(key).navAs || key;

/** Every page that is built, for the sitemap, llms.txt and the hash forwarder. */
export const ROUTE_KEYS = Object.keys(ROUTES) as RouteKey[];

export const DEFAULT_IMAGE = '/assets/og/audax-os.jpg';
