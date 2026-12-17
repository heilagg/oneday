/**
 * Temporary switch for Ryze Hacks 2026 judging.
 *
 * While it is true, guests can build and read an admission roadmap without an account, so judges
 * can see every feature even when the account server is not set up. Saving a plan and ticking
 * off steps still need an account. After judging, set it to false: the roadmap then needs an
 * account again, as designed, and the note for judges disappears from the site.
 */
export const OPEN_ROADMAP_FOR_JUDGING = true;
