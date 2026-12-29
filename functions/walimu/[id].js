import { escapeHtml, htmlPage, listSchoolTeachers, resolveSchool } from "../_lib/seo.js";

export async function onRequest({ request, params, env }) {
  try {
    const hostname = new URL(request.url).hostname.toLowerCase();
    const [schools, teachers] = await Promise.all([
      resolveSchool(hostname, env),
      listSchoolTeachers(hostname, env),
    ]);
    if (!schools.length) {
      return new Response("Shule ya tovuti hii haijapatikana.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    const school = schools[0];
    const teacher = teachers.find(item => item.school_id === school.school_id && item.teacher_id === params.id);
    const canonical = new URL("/walimu/" + encodeURIComponent(params.id), request.url).toString();
    const schoolName = school.school_name || "ShuleHub";
    if (!teacher) {
      return htmlPage({
        title: "Mwalimu hakupatikana | " + schoolName,
        description: "Wasifu wa mwalimu haukupatikana.",
        canonical,
        schoolName,
        status: 404,
        robots: "noindex,nofollow",
        body: '<h1>Mwalimu hakupatikana</h1><p>Wasifu huu haupo kwenye shule hii au umeondolewa.</p><p><a href="/walimu">Rudi kwenye orodha ya walimu</a></p>',
      });
    }
    const name = teacher.full_name || "Mwalimu";
    const subjects = Array.isArray(teacher.subjects) ? teacher.subjects : [];
    const role = subjects.join(" | ") || "Mwalimu";
    const title = name + " | Walimu wa " + schoolName;
    const description = ("Wasifu wa " + name + ", mwalimu wa " + schoolName + ".").slice(0, 155);
    const body = '<article><p><a href="/walimu">← Rudi kwa walimu wote</a></p><h1>' + escapeHtml(name) + '</h1><p><strong>' +
      escapeHtml(role) + '</strong></p><h2>Taarifa za mwalimu</h2><p>Mwalimu huyu amesajiliwa kwenye ' +
      escapeHtml(schoolName) + '.</p></article>';
    return htmlPage({
      title, description, canonical, body, schoolName,
      schema: {
        "@context": "https://schema.org",
        "@type": "Person",
        name,
        jobTitle: role,
        url: canonical,
        worksFor: { "@type": "EducationalOrganization", name: schoolName, url: new URL("/", request.url).toString() },
      },
    });
  } catch {
    return new Response("Wasifu haupatikani kwa sasa.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
}
