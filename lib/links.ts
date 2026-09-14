export const ARC_FEEDBACK_FORM_URL = "https://forms.gle/YBUjp2xaBzK1KvUo6";
export const ARC_GITHUB_REPO_URL = "https://github.com/vaibhav0xq/kyro-public";
export const ARC_TWITTER_URL = "https://x.com/KyroIdentity";
export const ARC_SUPPORT_EMAIL = "arcidentity.build@gmail.com";
export const ARC_PUBLIC_APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://www.thekyro.co").replace(/\/$/, "");
/* Kyro Console, the organization surface for API access (plan, keys, usage).
   Same product, own host: public links open it in the same tab, no ↗. The
   console runs only in the hosted service; this repository does not mirror it. */
export const ARC_CONSOLE_URL = "https://console.thekyro.co";

export function publicAppUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${ARC_PUBLIC_APP_URL}${normalizedPath}`;
}
