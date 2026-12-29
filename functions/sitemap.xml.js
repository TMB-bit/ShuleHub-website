import { listSchoolTeachers, resolveSchool } from "./_lib/seo.js";

export async function onRequest({ request, env }) {
  try {
    const origin = new URL(request.url).origin;
    const hostname = new URL(request.url).hostname.toLowerCase();
    const [schools, teachers] = await Promise.all([
      resolveSchool(hostname, env),
      listSchoolTeachers(hostname, env),
    ]);
    if (!schools.length) {
      return new Response("School site not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    const urls = [
      ["/", "weekly", "1.0"],
      ["/kuhusu", "monthly", "0.7"],
      ["/walimu", "weekly", "0.8"],
      ["/maktaba", "monthly", "0.6"],
      ["/mawasiliano", "monthly", "0.5"],
      ["/matokeo", "weekly", "0.9"],
    ];
    teachers.filter(item => item.school_id === schools[0].school_id && item.teacher_id)
      .forEach(item => urls.push(["/walimu/" + encodeURIComponent(item.teacher_id), "monthly", "0.6"]));
    const unique = new Map(urls.map(item => [item[0], item]));
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      [...unique.values()].map(item => '  <url><loc>' + origin + item[0] + '</loc><changefreq>' + item[1] +
        '</changefreq><priority>' + item[2] + '</priority></url>').join("\n") + '\n</urlset>';
    return new Response(xml, {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=120, s-maxage=300, stale-while-revalidate=900",
      },
    });
  } catch {
    return new Response("Sitemap temporarily unavailable", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
}
