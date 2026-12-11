/** The public address, without a trailing slash. Empty until the site is deployed. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");

/** Prefixes a file in /public so it still resolves when the site lives in a sub-folder. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
