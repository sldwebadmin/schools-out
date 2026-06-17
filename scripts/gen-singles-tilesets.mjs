// Generates a Tiled "collection of images" tileset (.tsx) for each LimeZu
// *_Singles_* folder, so every whole-object Single can be placed as an OBJECT
// on the map's object layer (houses, trees, vehicles, props, ...). Also wires
// the generated tilesets into public/neighborhood.json.
//
// Run from the repo root:  node scripts/gen-singles-tilesets.mjs
//
// The game's loader (neighborhoodLoader.js) renders objects from collection
// tilesets and only loads the images actually placed, so wiring in the full
// catalog (~6k objects) does not slow startup.

import fs   from 'fs';
import path from 'path';

const BASE     = 'public/assets/me-sheets';
const OUT      = 'public';
const MAP      = 'public/neighborhood.json';
const FG_START = 200000;   // safely above all existing tileset gid ranges

function pngDim(p) { const b = fs.readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }
function xml(s)    { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

const folders = fs.readdirSync(BASE)
  .filter(f => /_Singles_32x32$/.test(f) && fs.statSync(path.join(BASE, f)).isDirectory())
  .sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0));

const refs = [];
let fg = FG_START;

for (const folder of folders) {
  const m        = folder.match(/^(\d+)_(.+)_Singles_32x32$/);
  const num      = m ? m[1].padStart(2, '0') : '00';
  const namePart = m ? m[2] : folder;
  const slug     = 'singles-' + num + '-' + namePart.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const tsxName  = slug + '.tsx';
  const display  = num + ' ' + namePart.replace(/_/g, ' ') + ' (objects)';

  const files = fs.readdirSync(path.join(BASE, folder)).filter(f => f.endsWith('.png')).sort();

  let tiles = '';
  files.forEach((f, i) => {
    const [w, h] = pngDim(path.join(BASE, folder, f));
    const src = 'assets/me-sheets/' + folder + '/' + f;
    tiles += ` <tile id="${i}"><image source="${xml(src)}" width="${w}" height="${h}"/></tile>\n`;
  });

  const tsx =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<tileset version="1.10" tiledversion="1.10.2" name="${xml(display)}" tilewidth="32" tileheight="32" ` +
    `tilecount="${files.length}" columns="0" objectalignment="bottomleft">\n` +
    ` <grid orientation="orthogonal" width="1" height="1"/>\n` +
    tiles +
    `</tileset>\n`;

  fs.writeFileSync(path.join(OUT, tsxName), tsx);
  refs.push({ firstgid: fg, source: tsxName });
  console.log(`${tsxName.padEnd(36)} ${String(files.length).padStart(4)} tiles  firstgid ${fg}`);
  fg += files.length + 16; // small pad between ranges
}

// Wire into the map (idempotent).
const j = JSON.parse(fs.readFileSync(MAP, 'utf8'));
for (const r of refs) {
  if (!j.tilesets.some(t => t.source === r.source)) j.tilesets.push({ firstgid: r.firstgid, source: r.source });
}
j.tilesets.sort((a, b) => a.firstgid - b.firstgid);
fs.writeFileSync(MAP, JSON.stringify(j));
console.log(`\nWired ${refs.length} Singles tilesets. Map now references ${j.tilesets.length} tilesets.`);
