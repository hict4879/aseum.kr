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
  home: readOne('site/home.json'),
  about: readOne('site/about.json'),
  links: readOne('site/links.json'),
  i18n: (() => { const o = {}; for (const l of ['ja', 'zh-Hant', 'zh-Hans']) { const f = readOne('i18n/' + l + '.json') || {}; const m = {}; (f.entries || []).forEach(e => { if (e && e.key && e.text && String(e.text).trim()) m[String(e.key).trim()] = e.text; }); o[l] = m; } return o; })()
};
fs.writeFileSync(path.join(__dirname, 'data.json'), JSON.stringify(out));
console.log(`data.json: ${out.series.length} series, ${out.works.length} works, ${out.exhibitions.length} exhibitions, ${out.now.length} current, ${out.news.length} news, ${out.projects.length} projects, ${out.books.length} books`);
