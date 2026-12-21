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

let home = {};
try { home = JSON.parse(fs.readFileSync(path.join(__dirname, 'content/site/home.json'), 'utf8')); } catch (e) {}

const out = {
  series: readDir('series'),
  works: readDir('works'),
  exhibitions: readDir('exhibitions'),
  selected: readDir('selected'),
  home
};
fs.writeFileSync(path.join(__dirname, 'data.json'), JSON.stringify(out));
console.log(`data.json: ${out.series.length} series, ${out.works.length} works, ${out.exhibitions.length} exhibitions, ${out.selected.length} selected`);
