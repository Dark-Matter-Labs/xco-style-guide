import { rulesAsText } from "@/lib/rules";

// The house style as plain text, to paste into a Claude project, a skill or a
// chat, so a draft starts inside the rules. Built from lib/rules.ts (CH-33).

export const dynamic = "force-static";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://xco-style-guide.vercel.app");

export function GET() {
  return new Response(rulesAsText(SITE_URL), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
