export const SITE = "https://www.mwiseco.us.ci";
const CENTRE = "S3375";

export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
export function slug(value = "") {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
export async function db(table, params = {}, env = {}) {
  const supabaseUrl = env.SUPABASE_URL;
  const supabaseKey = env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) throw new Error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY Cloudflare binding.");
  const { _range, ...queryParams } = params;
  const url = new URL("/rest/v1/" + table, supabaseUrl);
  Object.entries(queryParams).forEach(([k,v]) => url.searchParams.set(k,v));
  const headers = { apikey: supabaseKey, Authorization: "Bearer " + supabaseKey };
  if (_range) headers.Range = _range;
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error("Supabase " + table + " returned " + r.status);
  return r.json();
}
export function htmlPage({title,description,canonical,body,schema,status=200,robots="index,follow,max-image-preview:large"}) {
  const jsonLd = schema ? '<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,"\\u003c")+'</script>' : "";
  const html = '<!doctype html><html lang="sw"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+escapeHtml(title)+'</title><meta name="description" content="'+escapeHtml(description)+'"><meta name="robots" content="'+escapeHtml(robots)+'">'+
    '<link rel="canonical" href="'+escapeHtml(canonical)+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Mwisho wa Shamba Secondary School">'+
    '<meta property="og:title" content="'+escapeHtml(title)+'"><meta property="og:description" content="'+escapeHtml(description)+'"><meta property="og:url" content="'+escapeHtml(canonical)+'"><meta property="og:locale" content="sw_TZ">'+jsonLd+
    '<style>body{font-family:system-ui,Arial,sans-serif;max-width:900px;margin:0 auto;padding:24px;line-height:1.65;color:#172033}header,footer{padding:12px 0;border-bottom:1px solid #ddd}main{padding:20px 0}a{color:#075bb5}img{max-width:180px;height:auto;border-radius:12px}.stats{display:flex;flex-wrap:wrap;gap:12px}.stat{padding:14px;border:1px solid #ddd;border-radius:10px;min-width:120px}</style>'+
    '</head><body><header><a href="/">Mwisho wa Shamba Secondary School</a> · <a href="/walimu">Walimu</a> · <a href="/matokeo">Matokeo</a></header><main>'+body+'</main><footer><a href="/">Tovuti rasmi ya Mwisho wa Shamba Secondary School</a> · Mombo, Korogwe, Tanga</footer></body></html>';
  return new Response(html,{status,headers:{"content-type":"text/html; charset=utf-8","cache-control":"public, max-age=300, s-maxage=900, stale-while-revalidate=3600","x-content-type-options":"nosniff"}});
}
export async function getTeacher(id, env) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows=await db("profiles",{select:"id,full_name,role,subject,bio,image_url",id:"eq."+id,limit:"1"}, env);
  return rows[0]||null;
}
async function allRows(table, params, env) {
  const rows = [];
  for (let offset = 0; offset < 10000; offset += 1000) {
    const page = await db(table, { ...params, _range: offset + "-" + (offset + 999) }, env);
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows;
}

export async function getResultGroups(env) {
  const [necta, school, terminal, annual] = await Promise.all([
    allRows("results_necta", { select: "school_number,exam_type,year", limit: "10000" }, env),
    allRows("results_school", { select: "exam_type,form,year", limit: "10000" }, env),
    allRows("terminal_results", { select: "form,year,march_published,june_published", or: "(march_published.eq.true,june_published.eq.true)", limit: "10000" }, env),
    allRows("annual_results", { select: "form,year,october_published,december_published", or: "(october_published.eq.true,december_published.eq.true)", limit: "10000" }, env)
  ]);
  const urls = new Map();
  for (const row of necta) {
    const type = String(row.exam_type || "").toUpperCase(), year = String(row.year || "");
    if (row.school_number !== CENTRE || !["FTNA", "CSEE"].includes(type) || !/^\d{4}$/.test(year)) continue;
    const key = "necta-" + type.toLowerCase() + "-" + year;
    urls.set(key, { slug: key, title: "Matokeo ya " + (type === "FTNA" ? "Kidato cha Pili" : "Kidato cha Nne") + " NECTA " + year, kind: "necta", examType: type, year });
  }
  for (const row of school) {
    const type = slug(row.exam_type || ""), form = slug(row.form || ""), year = String(row.year || "");
    if (!type || !form || !/^\d{4}$/.test(year)) continue;
    const key = ["shule", type, form, year].join("-");
    urls.set(key, { slug: key, title: "Matokeo ya " + row.exam_type + " " + row.form + " " + year, kind: "school", examType: row.exam_type, form: row.form, year });
  }
  for (const row of terminal) {
    const form = slug(row.form || ""), year = String(row.year || "");
    if (!form || !/^\d{4}$/.test(year)) continue;
    const key = ["shule", "terminal", form, year].join("-");
    urls.set(key, { slug: key, title: "Matokeo ya Terminal " + row.form + " " + year, kind: "terminal", form: row.form, year });
  }
  for (const row of annual) {
    const form = slug(row.form || ""), year = String(row.year || "");
    if (!form || !/^\d{4}$/.test(year)) continue;
    const key = ["shule", "annual", form, year].join("-");
    urls.set(key, { slug: key, title: "Matokeo ya Annual " + row.form + " " + year, kind: "annual", form: row.form, year });
  }
  return [...urls.values()];
}

export async function getResultSummary(group, env) {
  const table = group.kind === "necta" ? "results_necta" : group.kind === "terminal" ? "terminal_results" : group.kind === "annual" ? "annual_results" : "results_school";
  const params = group.kind === "necta"
    ? { select: "division,points", school_number: "eq." + CENTRE, exam_type: "eq." + group.examType, year: "eq." + group.year, limit: "10000" }
    : group.kind === "terminal"
      ? { select: "division,points,total_average", form: "eq." + group.form, year: "eq." + group.year, or: "(march_published.eq.true,june_published.eq.true)", limit: "10000" }
      : group.kind === "annual"
        ? { select: "division,points,total_average", form: "eq." + group.form, year: "eq." + group.year, or: "(october_published.eq.true,december_published.eq.true)", limit: "10000" }
        : { select: "division,points,total_average", exam_type: "eq." + group.examType, form: "eq." + group.form, year: "eq." + group.year, limit: "10000" };
  const rows = [];
  for (let offset = 0; offset < 10000; offset += 1000) {
    const page = await db(table, { ...params, _range: offset + "-" + (offset + 999) }, env);
    rows.push(...page);
    if (page.length < 1000) break;
  }
  const divisions = {};
  for (const row of rows) {
    const division = String(row.division || "Haijaainishwa");
    divisions[division] = (divisions[division] || 0) + 1;
  }
  return { total: rows.length, divisions: Object.entries(divisions).sort((a,b) => a[0].localeCompare(b[0], "sw")) };
}


export function resultSchema(title, canonical, description) {
  return { "@context": "https://schema.org", "@type": "WebPage", name: title, description, url: canonical, inLanguage: "sw", about: { "@type": "EducationalOrganization", name: "Mwisho wa Shamba Secondary School", identifier: "S3375" } };
}
