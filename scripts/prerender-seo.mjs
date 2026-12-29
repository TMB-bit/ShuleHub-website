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


// Teacher profile pages are resolved dynamically per hostname by the
// Pages Functions in functions/walimu/[id].js and functions/sitemap.xml.js.
// Avoid querying the legacy public.profiles shape at build time: the current
// multi-school schema stores teachers in public.teachers and must be tenant-scoped.
console.log('Teacher profile SEO is resolved per school hostname by Pages Functions.');
