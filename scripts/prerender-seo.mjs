import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const outputDir = 'dist';

// The same Pages build serves multiple school hostnames. Build-time metadata must
// therefore remain generic; App.jsx replaces it with the school resolved from
// the current hostname, while Pages Functions generate host-specific sitemaps
// and teacher/result SEO where server-rendered metadata is required.
const pages = [
  {
    path: '/',
    title: 'Tovuti rasmi ya shule | ShuleHub',
    description: 'Tovuti rasmi ya shule inayotumia ShuleHub. Pata taarifa za shule, walimu, maktaba, mawasiliano na matokeo.',
  },
  {
    path: '/kuhusu',
    title: 'Kuhusu Shule | ShuleHub',
    description: 'Fahamu historia, uongozi, dira na taarifa muhimu kuhusu shule.',
  },
  {
    path: '/walimu',
    title: 'Walimu na Wafanyakazi | ShuleHub',
    description: 'Tafuta majina ya walimu wa shule na masomo wanayofundisha.',
  },
  {
    path: '/maktaba',
    title: 'Maktaba ya Masomo na Mitihani | ShuleHub',
    description: 'Pata nyenzo za kujifunzia zilizochapishwa na shule.',
  },
  {
    path: '/mawasiliano',
    title: 'Mawasiliano ya Shule | ShuleHub',
    description: 'Wasiliana na uongozi wa shule kupitia taarifa rasmi za mawasiliano.',
  },
  {
    path: '/matokeo',
    title: 'Matokeo Yaliyotangazwa | ShuleHub',
    description: 'Tafuta matokeo yaliyothibitishwa na kuchapishwa na shule.',
  },
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function setMeta(html, attribute, key, content) {
  const escaped = escapeHtml(content);
  const matcher = new RegExp(`<meta\\s+[^>]*${attribute}=["']${key}["'][^>]*>`, 'i');
  const tag = `<meta ${attribute}="${key}" content="${escaped}" />`;
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', `  ${tag}\\n  </head>`);
}

for (const page of pages) {
  const target = page.path === '/' ? join(outputDir, 'index.html') : join(outputDir, page.path.slice(1), 'index.html');
  let html = await readFile(join(outputDir, 'index.html'), 'utf8');
  html = html.replace(/<title>[^<]*<\\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
  html = setMeta(html, 'name', 'description', page.description);
  html = setMeta(html, 'name', 'robots', 'index, follow, max-image-preview:large');
  html = setMeta(html, 'property', 'og:site_name', 'ShuleHub');
  html = setMeta(html, 'property', 'og:title', page.title);
  html = setMeta(html, 'property', 'og:description', page.description);
  html = setMeta(html, 'name', 'twitter:title', page.title);
  html = setMeta(html, 'name', 'twitter:description', page.description);

  // Canonical URLs and school schema are assigned in the browser by App.jsx
  // after the hostname has been resolved to its school.
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  console.log(`Generated generic SEO HTML: ${target}`);
}

console.log('Tenant SEO metadata is resolved at runtime for each school hostname.');
