/** Folder of the domain the site is served from, such as "/oneday"; empty at the root. Set by `npm run build:static`. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** The static build has no server, so accounts cannot work and no form may send a password anywhere. */
export const isStatic = process.env.NEXT_PUBLIC_STATIC === "1";
