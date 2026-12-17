/**
 * Temporary switch for Hackathon judging.
 *
 * While it is true, guests can build and read an admission roadmap without an account, so judges
 * can see every feature even when the account server is not set up. Saving a plan and ticking
 * off steps still need an account. After judging, set it to false: the roadmap then needs an
 * account again, as designed, and the note for judges disappears from the site.
 *
 * To remove it completely: delete this file and its uses (both roadmap pages, Roadmap.tsx,
 * UntCalculator.tsx), the `judging` and `guestPlan` texts in src/i18n/student.ts, and the notes
 * for judges in README.md and docs/DEVPOST.md.
 */
export const OPEN_ROADMAP_FOR_JUDGING = true;
