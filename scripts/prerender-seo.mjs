import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const outputDir = 'dist';
const siteUrl = 'https://www.mwiseco.us.ci';

const pages = [
  {
    path: '/',
    title: 'Mwisho wa Shamba Secondary School | Shule ya Sekondari Mombo',
    description: 'Tovuti rasmi ya Mwisho wa Shamba Secondary School, iliyopo Mombo, Wilaya ya Korogwe, Mkoa wa Tanga, Tanzania. NECTA Centre Number S3375.',
    heading: 'Mwisho wa Shamba Secondary School',
    summary: 'Karibu kwenye tovuti rasmi ya Mwisho wa Shamba Secondary School, shule ya sekondari iliyopo Mombo, Wilaya ya Korogwe, Mkoa wa Tanga. Pata taarifa za shule, walimu, maktaba ya masomo, mawasiliano na matokeo.',
  },
  {
    path: '/kuhusu',
    title: 'Kuhusu Shule | Mwisho wa Shamba Secondary School',
    description: 'Fahamu historia, uongozi, dira na taarifa muhimu kuhusu Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga.',
    heading: 'Kuhusu Mwisho wa Shamba Secondary School',
    summary: 'Ukurasa huu una taarifa kuhusu Mwisho wa Shamba Secondary School, shule iliyopo Mombo, Wilaya ya Korogwe, Mkoa wa Tanga.',
  },
  {
    path: '/walimu',
    title: 'Majina na Wasifu wa Walimu | Mwisho wa Shamba Secondary School',
    description: 'Tafuta majina ya walimu wa Mwisho wa Shamba Secondary School, Mombo, Korogwe. Soma wasifu, nafasi na masomo wanayofundisha.',
    heading: 'Majina na Wasifu wa Walimu wa Mwisho wa Shamba Secondary School',
    summary: 'Unatafuta mwalimu wa Mwisho wa Shamba Secondary School? Fungua orodha ya walimu, chagua jina la mwalimu husika na usome wasifu wake, nafasi yake na somo analofundisha. Kila wasifu wa mwalimu una ukurasa wake tofauti ili uweze kupatikana kwa jina lake kwenye injini za utafutaji baada ya Google kuutambaa na kuuweka kwenye faharasa.',
  },
  {
    path: '/maktaba',
    title: 'Maktaba ya Masomo na Mitihani | Mwisho wa Shamba Secondary School',
    description: 'Pata notes, past papers, video na nyenzo za kujifunzia kutoka maktaba ya Mwisho wa Shamba Secondary School.',
    heading: 'Maktaba ya Masomo',
    summary: 'Maktaba ya shule ni sehemu ya kupata nyenzo za kujifunzia, ikiwemo notes, mitihani iliyopita na vifaa vingine vya kusaidia wanafunzi.',
  },
  {
    path: '/mawasiliano',
    title: 'Mawasiliano | Mwisho wa Shamba Secondary School',
    description: 'Wasiliana na Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga kwa maulizo na taarifa za shule.',
    heading: 'Wasiliana na Shule',
    summary: 'Tumia ukurasa huu kupata njia za mawasiliano na kutuma maulizo kwa Mwisho wa Shamba Secondary School.',
  },
  {
    path: '/matokeo',
    title: 'Matokeo ya Kidato cha Pili na Nne | NECTA na Shule - Mwisho wa Shamba',
    description: 'Tafuta matokeo ya Kidato cha Pili (FTNA), Kidato cha Nne (CSEE), na mitihani ya ndani ya Mwisho wa Shamba Secondary School, Mombo, Korogwe.',
    heading: 'Matokeo ya Kidato cha Pili, Kidato cha Nne na Mitihani ya Shule',
    summary: 'Mwisho wa Shamba Secondary School hutoa sehemu ya kutafuta matokeo ya NECTA ya Kidato cha Pili (FTNA) na Kidato cha Nne (CSEE), pamoja na matokeo ya mitihani ya shule kama Midterm, Terminal, Midannual na Annual. Chagua aina ya mtihani na mwaka kwenye mfumo wa matokeo. Taarifa binafsi za mwanafunzi hutafutwa ndani ya mfumo na hazichapishwi kama kurasa za umma za Google.',
  },
];

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function setMeta(html, attribute, key, content) {
  const escaped = escapeHtml(content);
  const matcher = new RegExp(`<meta\\s+[^>]*${attribute}=["']${key}["'][^>]*>`, 'i');
  const tag = `<meta ${attribute}="${key}" content="${escaped}" />`;
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', `  ${tag}\n  </head>`);
}

for (const page of pages) {
  const canonical = `${siteUrl}${page.path}`;
  const target = page.path === '/' ? join(outputDir, 'index.html') : join(outputDir, page.path.slice(1), 'index.html');
  let html = await readFile(join(outputDir, 'index.html'), 'utf8');

  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
  html = setMeta(html, 'name', 'description', page.description);
  html = setMeta(html, 'name', 'robots', 'index, follow, max-image-preview:large');
  html = setMeta(html, 'property', 'og:title', page.title);
  html = setMeta(html, 'property', 'og:description', page.description);
  html = setMeta(html, 'property', 'og:url', canonical);
  html = setMeta(html, 'name', 'twitter:title', page.title);
  html = setMeta(html, 'name', 'twitter:description', page.description);

  const canonicalTag = `<link rel="canonical" href="${canonical}" />`;
  html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url: canonical,
    inLanguage: 'sw',
    isPartOf: { '@type': 'WebSite', name: 'Mwisho wa Shamba Secondary School', url: `${siteUrl}/` },
  };
  const schemaTag = `<script type="application/ld+json">${JSON.stringify(structuredData)}</script>`;
  html = html.replace('</head>', `  ${schemaTag}\n  </head>`);

  // SEO stays in the document head (metadata and structured data).
  // Do not inject SEO-only copy into the visible body; React renders the actual UI.

  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  console.log(`Generated SEO HTML: ${target}`);
}


// Generate public teacher profile snapshots and extend the sitemap at build time.
// The profiles table already has a public SELECT policy; use only the public anon key.
async function prerenderPublicTeacherProfiles() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    console.warn('Teacher SEO snapshots skipped: configure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in the build environment.');
    return;
  }

  const endpoint = new URL('/rest/v1/profiles', supabaseUrl);
  endpoint.searchParams.set('select', 'id,full_name,role,subject,bio,image_url');
  endpoint.searchParams.set('order', 'full_name.asc');

  let response;
  try {
    response = await fetch(endpoint, {
      headers: { apikey: supabaseKey, Authorization: 'Bearer ' + supabaseKey },
    });
  } catch (error) {
    console.warn('Teacher SEO snapshots skipped because Supabase could not be reached:', error.message);
    return;
  }

  if (!response.ok) {
    console.warn('Teacher SEO snapshots skipped. Supabase returned HTTP', response.status);
    return;
  }

  const teachers = await response.json();
  if (!Array.isArray(teachers)) {
    console.warn('Teacher SEO snapshots skipped: Supabase returned an unexpected response.');
    return;
  }

  const sitemapPath = join(outputDir, 'sitemap.xml');
  let sitemap = await readFile(sitemapPath, 'utf8').catch(() => '');
  if (!sitemap.includes('<urlset')) {
    console.warn('Teacher SEO snapshots generated, but sitemap.xml was not found in dist.');
    return;
  }

  for (const teacher of teachers) {
    if (!teacher?.id || !teacher?.full_name) continue;
    const path = '/walimu/' + encodeURIComponent(teacher.id);
    const canonical = siteUrl + path;
    const roleSubject = [teacher.role, teacher.subject].filter(Boolean).join(' | ');
    const title = teacher.full_name + (roleSubject ? ' – ' + roleSubject : '') + ' | Walimu wa Mwisho wa Shamba';
    const rawDescription = teacher.bio || ('Wasifu wa ' + teacher.full_name + ', mwalimu wa Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga.');
    const description = rawDescription.replace(/\s+/g, ' ').trim().slice(0, 155);
    const bio = teacher.bio || 'Maelezo ya mwalimu huyu yataongezwa hivi karibuni.';
    const image = teacher.image_url ? '<img src="' + escapeHtml(teacher.image_url) + '" alt="' + escapeHtml(teacher.full_name) + '" />' : '';
    const target = join(outputDir, 'walimu', encodeURIComponent(teacher.id), 'index.html');
    let html = await readFile(join(outputDir, 'walimu', 'index.html'), 'utf8');

    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escapeHtml(title) + '</title>');
    html = setMeta(html, 'name', 'description', description);
    html = setMeta(html, 'name', 'robots', 'index, follow, max-image-preview:large');
    html = setMeta(html, 'property', 'og:type', 'profile');
    html = setMeta(html, 'property', 'og:title', title);
    html = setMeta(html, 'property', 'og:description', description);
    html = setMeta(html, 'property', 'og:url', canonical);
    if (teacher.image_url) html = setMeta(html, 'property', 'og:image', teacher.image_url);
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="' + canonical + '" />');

    const personSchema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: teacher.full_name,
      jobTitle: teacher.role || 'Mwalimu',
      description,
      url: canonical,
      worksFor: { '@type': 'EducationalOrganization', name: 'Mwisho wa Shamba Secondary School', url: siteUrl },
    };
    if (teacher.image_url) personSchema.image = teacher.image_url;
    const schema = '<script type="application/ld+json">' + JSON.stringify(personSchema) + '</script>';
    html = html.replace('</head>', '  ' + schema + '\n  </head>');

    // Keep teacher SEO metadata and Person structured data in <head>.
    // The visible teacher profile is rendered by the React route, not a second SEO-only body.

    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html);

    const escapedLoc = canonical.replace(/&/g, '&amp;');
    if (!sitemap.includes('<loc>' + escapedLoc + '</loc>')) {
      sitemap = sitemap.replace('</urlset>', '  <url><loc>' + escapedLoc + '</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>\n</urlset>');
    }
    console.log('Generated public teacher SEO page:', path);
  }

  await writeFile(sitemapPath, sitemap);
  console.log('Updated sitemap.xml with', teachers.length, 'public teacher profile(s).');
}

await prerenderPublicTeacherProfiles();
