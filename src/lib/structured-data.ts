/* JSON-LD for the shared head. Organization and WebSite go on the home page; the camp's
   Event goes on /camp/. Facts come from the pages themselves (page-camp.jsx
   CAMP_PRACTICAL: dates, venue, address), not from outside sources. */
import { SITE_NAME, SITE_URL } from './site';

type Json = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;

export const organization: Json = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/assets/audax-os-logo-512.png`,
  description: 'An open organizational operating system for human–agent collaboration, distributed work and organizational design for the agentic age.',
  parentOrganization: { '@type': 'Organization', name: 'The Coherence Company' },
};

export const website: Json = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: 'en',
  publisher: { '@id': ORG_ID },
};

export const campEvent: Json = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Camp Audax',
  description: 'AI as the coordination layer of a wiser, regenerative society. A camp at The Gathering US: four days and three nights in the redwoods.',
  startDate: '2026-10-15T14:00:00-07:00',
  endDate: '2026-10-18T10:00:00-07:00',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  url: `${SITE_URL}/camp/`,
  image: [`${SITE_URL}/assets/og/camp-audax.jpg`],
  location: {
    '@type': 'Place',
    name: 'Camp Navarro',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '901 Masonite Industrial Rd',
      addressLocality: 'Navarro',
      addressRegion: 'CA',
      postalCode: '95463',
      addressCountry: 'US',
    },
  },
  // page-camp.jsx: Camp Audax is convened by The Coherence Company, inside The Gathering US
  // (convened by RegenWorld). The ticket price is still TBC, so the offer names no price.
  organizer: { '@type': 'Organization', name: 'The Coherence Company', url: 'https://coherence.tv/' },
  superEvent: { '@type': 'Event', name: 'The Gathering US', organizer: { '@type': 'Organization', name: 'RegenWorld', url: 'https://regenworld.net/' } },
  offers: { '@type': 'Offer', url: 'https://invite.the-gathering.earth/camp-audax-usa-2026/' },
};
