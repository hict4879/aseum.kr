// Collects every file in content/ into data.json, which the site reads.
// Netlify runs this on each update (see netlify.toml). No packages needed.
const fs = require('fs');
const path = require('path');

function readDir(dir) {
  const full = path.join(__dirname, 'content', dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(full, f), 'utf8'));
        return { id: f.replace(/\.json$/, ''), ...data };
      } catch (e) {
        console.warn('Skipped broken file:', dir + '/' + f);
        return null;
      }
    })
    .filter(Boolean);
}

function readOne(file) {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'content', file), 'utf8')); }
  catch (e) { return {}; }
}

const out = {
  series: readDir('series'),
  works: readDir('works'),
  exhibitions: readDir('exhibitions'),
  selected: readDir('selected'),
  now: readDir('now'),
  news: readDir('news'),
  projects: readDir('projects'),
  books: readDir('books'),
  editions: readDir('editions'),
  home: readOne('site/home.json'),
  about: readOne('site/about.json'),
  links: readOne('site/links.json'),
  i18n: (() => { const o = {}; for (const l of ['ja', 'zh-Hant', 'zh-Hans']) { const f = readOne('i18n/' + l + '.json') || {}; const m = {}; (f.entries || []).forEach(e => { if (e && e.key && e.text && String(e.text).trim()) m[String(e.key).trim()] = e.text; }); o[l] = m; } return o; })()
};
fs.writeFileSync(path.join(__dirname, 'data.json'), JSON.stringify(out));
console.log(`data.json: ${out.series.length} series, ${out.works.length} works, ${out.exhibitions.length} exhibitions, ${out.now.length} current, ${out.news.length} news, ${out.projects.length} projects, ${out.books.length} books`);

// One small page per artwork at /w/<id>, so a shared link shows that painting
// as its preview image. Visitors are sent straight on to the artwork on the site.
const SITE = 'https://aseum.kr';
const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const seriesName = Object.fromEntries(out.series.map(s => [s.id, s]));
let pages = 0;
for (const w of out.works) {
  if (w.hidden || !/^[A-Za-z0-9_-]+$/.test(w.id)) continue;
  const og = fs.existsSync(path.join(__dirname, 'og', w.id + '.jpg')) ? '/og/' + w.id + '.jpg' : (w.image || '/h/og.jpg');
  const s = seriesName[w.series] || {};
  const title = `${w.title_en || w.title_ko} · ${w.title_ko || ''} — ASEUM`;
  const desc = [w.size_en || w.size_ko, w.medium === 'paper' ? 'acrylic on paper' : 'acrylic on canvas', w.year].filter(Boolean).join(', ') + (s.name_en ? ` · ${s.name_en} series` : '');
  const dir = path.join(__dirname, 'w', w.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${escH(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${escH(desc)}">
<link rel="canonical" href="${SITE}/w/${w.id}">
<meta property="og:type" content="article"><meta property="og:site_name" content="ASEUM 아세움">
<meta property="og:title" content="${escH(title)}"><meta property="og:description" content="${escH(desc)}">
<meta property="og:url" content="${SITE}/w/${w.id}"><meta property="og:image" content="${SITE}${escH(og)}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('/'+location.search+'#w-${w.id}')</script>
</head><body><p><a href="/#w-${w.id}">${escH(title)}</a></p></body></html>`);
  pages++;
}
console.log(`share pages: ${pages}`);
