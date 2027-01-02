/** Where the site lives, and a full address on it. */
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const at = (path: string) => new URL(path, site).toString();
