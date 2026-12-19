/* /llms.txt: a plain-text map of the site for language-model agents (llmstxt.org).
   Optional and cheap; generated from the route registry so it never drifts. */
import type { APIRoute } from 'astro';
import { ROUTES, ROUTE_KEYS, href } from '../lib/routes';
import { SITE_URL } from '../lib/site';

const groups: Record<string, string[]> = {
  'The argument': ['why', 'map', 'whofor'],
  'The framework': ['spheres', 'layers', 'modes'],
  'Agents (the Audax framework report)': ['agents', 'agents-kinds', 'agents-hold', 'agents-next', 'agents-ja'],
  'Gatherings': ['camp', 'sorrel', 'living-intelligence'],
  'Take part': ['build', 'join'],
};

export const GET: APIRoute = () => {
  const listed = new Set(Object.values(groups).flat());
  const missing = ROUTE_KEYS.filter((k) => !listed.has(k));
  if (missing.length) throw new Error(`llms.txt: add ${missing.join(', ')} to a group`);
  const line = (k: string) => {
    const r = ROUTES[k as keyof typeof ROUTES];
    return `- [${r.title}](${new URL(href(k as keyof typeof ROUTES), SITE_URL).href}): ${r.description}`;
  };
  const body = [
    '# Audax OS',
    '',
    '> An open organizational operating system for human–agent collaboration, distributed work and organizational design for the agentic age. Stewarded by The Coherence Company.',
    '',
    'Every page below is complete HTML at its own address; no JavaScript is needed to read it.',
    '',
    ...Object.entries(groups).flatMap(([name, keys]) => [`## ${name}`, '', ...keys.map(line), '']),
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
