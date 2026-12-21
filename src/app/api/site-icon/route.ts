import { auth } from "@/lib/auth";

/** A site's own icon, fetched by Packstork's server and cached, so a viewer's browser never calls an icon service. */
const HOST = /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const WEEK = 60 * 60 * 24 * 7;

// A plain link mark for sites with no icon, so the row keeps its shape.
const FALLBACK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8a94a6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;

function fallback() {
  return new Response(FALLBACK, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": `private, max-age=${WEEK}` } });
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return new Response(null, { status: 401 });
  const host = new URL(request.url).searchParams.get("host")?.toLowerCase().replace(/^www\./, "") ?? "";
  if (!HOST.test(host)) return fallback();
  try {
    const response = await fetch(`https://icons.duckduckgo.com/ip3/${host}.ico`, {
      signal: AbortSignal.timeout(5_000),
      next: { revalidate: WEEK },
    });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !type.startsWith("image/")) return fallback();
    const body = await response.arrayBuffer();
    if (body.byteLength === 0 || body.byteLength > 100_000) return fallback();
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": `private, max-age=${WEEK}`, "X-Content-Type-Options": "nosniff" } });
  } catch {
    return fallback();
  }
}
