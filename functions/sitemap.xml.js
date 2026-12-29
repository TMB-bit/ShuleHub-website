import { SITE, getResultGroups, db } from "./_lib/seo.js";

export async function onRequest({ env }) {
  try {
    const [teachers, groups] = await Promise.all([
      db("profiles", { select: "id", order: "full_name.asc", limit: "1000" }, env),
      getResultGroups(env)
    ]);
    const urls = [["/","weekly","1.0"],["/kuhusu","monthly","0.7"],["/walimu","weekly","0.8"],["/maktaba","monthly","0.6"],["/mawasiliano","monthly","0.5"],["/matokeo","weekly","0.9"]];
    teachers.filter(t => t.id).forEach(t => urls.push(["/walimu/" + encodeURIComponent(t.id), "monthly", "0.6"]));
    groups.forEach(g => urls.push(["/matokeo/" + g.slug, "weekly", "0.7"]));
    const unique = new Map(urls.map(x => [x[0], x]));
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      [...unique.values()].map(x => '  <url><loc>' + SITE + x[0] + '</loc><changefreq>' + x[1] + '</changefreq><priority>' + x[2] + '</priority></url>').join("\n") + '\n</urlset>';
    return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=120, s-maxage=300, stale-while-revalidate=1800" } });
  } catch {
    return new Response("Sitemap temporarily unavailable", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
}
