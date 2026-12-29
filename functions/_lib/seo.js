export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

export async function rpc(functionName, args, env = {}) {
  const supabaseUrl = env.SUPABASE_URL;
  const supabaseKey = env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) throw new Error("Missing Supabase public API bindings.");
  if (!/^[a-z0-9_]+$/i.test(functionName)) throw new Error("Invalid RPC name.");
  const response = await fetch(new URL("/rest/v1/rpc/" + functionName, supabaseUrl), {
    method: "POST",
    headers: {
      apikey: supabaseKey,
      Authorization: "Bearer " + supabaseKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(args || {}),
  });
  if (!response.ok) throw new Error("Supabase RPC " + functionName + " returned " + response.status);
  return response.json();
}

export async function resolveSchool(hostname, env = {}) {
  const rows = await rpc("resolve_public_school_site", { p_hostname: String(hostname || "").toLowerCase() }, env);
  return Array.isArray(rows) && rows.length ? rows : [];
}

export async function listSchoolTeachers(hostname, env = {}) {
  const rows = await rpc("list_public_school_teachers", { p_hostname: String(hostname || "").toLowerCase() }, env);
  return Array.isArray(rows) ? rows : [];
}

export function htmlPage({
  title,
  description,
  canonical,
  body,
  schema,
  status = 200,
  robots = "index,follow,max-image-preview:large",
  schoolName = "ShuleHub",
}) {
  const jsonLd = schema
    ? '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, "\\u003c") + '</script>'
    : "";
  const safeSchool = escapeHtml(schoolName);
  const html = '<!doctype html><html lang="sw"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escapeHtml(title) + '</title><meta name="description" content="' + escapeHtml(description) + '">' +
    '<meta name="robots" content="' + escapeHtml(robots) + '">' +
    '<link rel="canonical" href="' + escapeHtml(canonical) + '">' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="' + safeSchool + '">' +
    '<meta property="og:title" content="' + escapeHtml(title) + '"><meta property="og:description" content="' + escapeHtml(description) + '">' +
    '<meta property="og:url" content="' + escapeHtml(canonical) + '"><meta property="og:locale" content="sw_TZ">' + jsonLd +
    '<style>body{font-family:system-ui,Arial,sans-serif;max-width:900px;margin:0 auto;padding:24px;line-height:1.65;color:#172033}header,footer{padding:12px 0;border-bottom:1px solid #ddd}main{padding:20px 0}a{color:#075bb5}img{max-width:180px;height:auto;border-radius:12px}</style>' +
    '</head><body><header><a href="/">' + safeSchool + '</a> · <a href="/walimu">Walimu</a> · <a href="/matokeo">Matokeo</a></header><main>' +
    body + '</main><footer><a href="/">' + safeSchool + '</a></footer></body></html>';
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=120, s-maxage=300, stale-while-revalidate=900",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}
