/* Site-wide constants carried over from components.jsx. */

export const SITE_NAME = 'Audax OS';
export const SITE_URL = 'https://audax.earth';
/** Where every "Join" button of the OS pages goes. Until 2026-12-29 it was the camp's sign-up. */
export const JOIN_URL = '/join/';
/** The sign-up of Camp Audax (15-18 October 2026), used by the camp's own pages only. */
export const CAMP_JOIN_URL = 'https://invite.the-gathering.earth/camp-audax-usa-2026/';
/** The address the Join page asks people to write to. */
export const CONTACT_EMAIL = 'emet.living.lab@gmail.com';

/* The sumi-e library (see CLAUDE.md, "Art assets"): WebP only, never
   the source PNGs (those live in art-source/). Paths are root-absolute; files in public/assets/.
   Also read by tools/site_art.py (PDF reports, brand/tokens.json): keep the `${BG}`/`${ACC}` form. */
const BG = '/assets/backgrounds/The_Gathering_httpss.mj.';
const ACC = '/assets/accent-images/The_Gathering_httpss.mj.';
export const ART = {
  burst:   `${BG}run4FR0A9JrbCs_horizontal_abstract_gr_a3a5ab50-ee9c-4167-ba9d-3c83591ce255_1.webp`,
  thicket: `${BG}run4FR0A9JrbCs_horizontal_abstract_gr_ca2102c1-32f3-49e2-811c-9f046636f888_3.webp`,
  tide:    `${BG}run4FR0A9JrbCs_horizontal_abstract_gr_f86772ab-5233-4a7c-a2ff-b9f7dcf7d9f8_0.webp`,
  ribbons: `${BG}runLwdlSY4QCLA_abstract_horizontal_in_3741fb5e-98d9-4e2e-9d21-50390f539a13_1.webp`,
  drift:   `${BG}runLwdlSY4QCLA_abstract_horizontal_in_4a2611be-ea74-45f7-96c4-c3168455b410_3.webp`,
  wave:    `${BG}runqhIVc3YQOmg_abstract_horizontal_in_087652a0-f921-4a1b-a659-60280f755139_1.webp`,
  spray:   `${BG}runqhIVc3YQOmg_abstract_horizontal_in_38ad27fc-5fb8-4666-ae30-81a3881a6893_3.webp`,
  crest:   `${BG}runqhIVc3YQOmg_abstract_horizontal_in_98617e4b-7005-4e69-8ae6-612455128b0d_0.webp`,
  orbScript: `${ACC}runC6iJti0L-5Q_abstract_horizontal_ca_144cfefb-78ad-48eb-a73c-6baaff85c98f_0.webp`,
  orbCanopy: `${ACC}runC6iJti0L-5Q_abstract_horizontal_ca_2aa5eb38-0f5a-4f05-88cf-543d975b0cb1_3.webp`,
  orbDense:  `${ACC}runC6iJti0L-5Q_abstract_horizontal_ca_665f5682-387b-4bfc-8d42-1ec3a675a53c_2.webp`,
  orbHalf:   `${ACC}runC6iJti0L-5Q_abstract_horizontal_ca_89be8310-4193-4426-a643-b55ced9ca0f6_0.webp`,
  orbSlope:  `${ACC}runC6iJti0L-5Q_abstract_horizontal_ca_89be8310-4193-4426-a643-b55ced9ca0f6_1.webp`,
  orbMesh:   `${ACC}runC6iJti0L-5Q_abstract_horizontal_ca_89be8310-4193-4426-a643-b55ced9ca0f6_2.webp`,
  ensoOpen:  `${ACC}runN91XiUaHp8U_httpss.mj.runymEnd1koJ_35f5c6fc-fc1b-438c-b64e-1f39d340862f_1.webp`,
  ensoBold:  `${ACC}runN91XiUaHp8U_httpss.mj.runymEnd1koJ_da3bc6e8-30ff-4a17-a128-88483a0499f1_3.webp`,
  groveDark: `${ACC}runUUrabdnEXiY_abstract_landscape_cal_c9bf6229-f6fd-4195-a3ed-3d795594174d_0.webp`,
  groveMist: `${ACC}runUUrabdnEXiY_abstract_landscape_cal_c9bf6229-f6fd-4195-a3ed-3d795594174d_2.webp`,
} as const;

/** Section grounds, for WashRule's from/to. */
export const GROUND: Record<string, string> = {
  parchment: 'var(--surface-parchment)',
  paper: 'var(--surface-paper)',
  white: 'var(--surface-white)',
};
