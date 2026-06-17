#!/usr/bin/env node
// scripts/gen-me-tilesets.mjs — Idempotent setup for Modern Exteriors tilesheets.
//
// Run once (or re-run any time) to:
//   1. Write one .tsx file per ME sheet into public/
//   2. Add all 24 ME tilesets to public/neighborhood.json
//   3. Add a 'decorations' tile layer with a few test tiles to neighborhood.json
//
// Safe to re-run: TSX files are always re-generated from the hardcoded data
// below, and the tilesets/decorations entries are replaced (not duplicated).
//
// Usage: node scripts/gen-me-tilesets.mjs

import { writeFileSync, readFileSync } from 'fs';
import { join, dirname }              from 'path';
import { fileURLToPath }              from 'url';

const __dir  = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(__dir, '../public');
const MAP    = join(PUBLIC, 'neighborhood.json');

// Sheet metadata — verified from PNG header reads.
// tc = floor(h/32) * cols  (Military Base height 9150 floors to 285 rows → 9120 tiles)
const SHEETS = [
  { n:'me-01-terrains',      f:'1_Terrains_and_Fences_32x32.png',      cols:32, tc:2368, w:1024, h:2368 },
  { n:'me-02-city-terrains', f:'2_City_Terrains_32x32.png',             cols:59, tc:6077, w:1888, h:3296 },
  { n:'me-03-city-props',    f:'3_City_Props_32x32.png',                cols:32, tc:7168, w:1024, h:7168 },
  { n:'me-04-generic-bldgs', f:'4_Generic_Buildings_32x32.png',         cols:32, tc:6400, w:1024, h:6400 },
  { n:'me-05-floor-modular', f:'5_Floor_Modular_Buildings_32x32.png',   cols:32, tc:8288, w:1024, h:8288 },
  { n:'me-06-garage-sales',  f:'6_Garage_Sales_32x32.png',              cols:32, tc:1216, w:1024, h:1216 },
  { n:'me-07-villas',        f:'7_Villas_32x32.png',                    cols:32, tc:1824, w:1024, h:1824 },
  { n:'me-08-worksite',      f:'8_Worksite_32x32.png',                  cols:32, tc: 640, w:1024, h: 640 },
  { n:'me-09-shopping',      f:'9_Shopping_Center_and_Markets_32x32.png', cols:32, tc:2176, w:1024, h:2176 },
  { n:'me-10-vehicles',      f:'10_Vehicles_32x32.png',                 cols:32, tc:5376, w:1024, h:5376 },
  { n:'me-11-camping',       f:'11_Camping_32x32.png',                  cols:32, tc:5792, w:1024, h:5792 },
  { n:'me-12-hotel',         f:'12_Hotel_and_Hospital_32x32.png',       cols:32, tc:1984, w:1024, h:1984 },
  { n:'me-13-school',        f:'13_School_32x32.png',                   cols:32, tc:3712, w:1024, h:3712 },
  { n:'me-14-pool',          f:'14_Swimming_Pool_32x32.png',            cols:32, tc: 992, w:1024, h: 992 },
  { n:'me-15-police',        f:'15_Police_Station_32x32.png',           cols:32, tc:2208, w:1024, h:2208 },
  { n:'me-16-office',        f:'16_Office_32x32.png',                   cols:32, tc:3040, w:1024, h:3040 },
  { n:'me-17-garden',        f:'17_Garden_32x32.png',                   cols:32, tc:6272, w:1024, h:6272 },
  { n:'me-18-fire-station',  f:'18_Fire_Station_32x32.png',             cols:33, tc: 990, w:1056, h: 960 },
  { n:'me-19-graveyard',     f:'19_Graveyard_32x32.png',                cols:32, tc:1280, w:1024, h:1280 },
  { n:'me-20-subway',        f:'20_Subway_and_Train_Station_32x32.png', cols:32, tc:5920, w:1024, h:5920 },
  { n:'me-21-beach',         f:'21_Beach_32x32.png',                    cols:32, tc:4000, w:1024, h:4000 },
  { n:'me-22-post-office',   f:'22_Post_Office_32x32.png',              cols:32, tc: 960, w:1024, h: 960 },
  { n:'me-23-military',      f:'23_MIlitary_Base_32x32.png',            cols:32, tc:9120, w:1024, h:9150 },
  { n:'me-24-add-houses',    f:'24_Additional_Houses_32x32.png',        cols:32, tc:9856, w:1024, h:9856 },
];

// ── 1. Write TSX files ────────────────────────────────────────────────────
for (const s of SHEETS) {
  const tsx = `<?xml version="1.0" encoding="UTF-8"?>
<tileset version="1.10" tiledversion="1.10.2" name="${s.n}" tilewidth="32" tileheight="32" spacing="0" margin="0" tilecount="${s.tc}" columns="${s.cols}">
 <image source="assets/me-sheets/${s.f}" width="${s.w}" height="${s.h}"/>
</tileset>
`;
  writeFileSync(join(PUBLIC, s.n + '.tsx'), tsx, 'utf8');
}
console.log(`Wrote ${SHEETS.length} TSX files to public/`);

// ── 2. Update neighborhood.json ───────────────────────────────────────────
const map = JSON.parse(readFileSync(MAP, 'utf8'));

// Zone tileset is always firstgid=1, tilecount=23 → ME sheets start at 24
const ZONE_TILECOUNT = 23;
let nextGid = 1 + ZONE_TILECOUNT; // 24

// Remove any previously-added ME tilesets (idempotent)
map.tilesets = map.tilesets.filter(ts => ts.source === 'neighborhood.tsx');

// Append all 24 ME sheets in numbered order
for (const s of SHEETS) {
  map.tilesets.push({ firstgid: nextGid, source: s.n + '.tsx' });
  nextGid += s.tc;
}

// ── 3. Add decorations layer ──────────────────────────────────────────────
const hasDecor = map.layers.some(l => l.name === 'decorations');
if (!hasDecor) {
  const GW = map.width;   // 176
  const GH = map.height;  // 96
  const data = new Array(GW * GH).fill(0);

  // Four test tiles using the Terrains sheet (firstgid=24).
  // Tile index 25 in that sheet = col 25, row 0 = Asphalt_1_25 (road texture).
  // Placed at grid row 52, cols 5-8 → world x=160-288, y=1664
  // (open lawn between Oak Ave south edge y=1568 and Court Dr y=1920)
  const GID_TEST = 24 + 25; // 49
  for (const col of [5, 6, 7, 8]) data[52 * GW + col] = GID_TEST;

  const objIdx = map.layers.findIndex(l => l.type === 'objectgroup');
  const insertAt = objIdx >= 0 ? objIdx : map.layers.length;
  map.layers.splice(insertAt, 0, {
    id:      map.nextlayerid,
    name:    'decorations',
    type:    'tilelayer',
    x: 0, y: 0,
    width: GW, height: GH,
    visible: true, opacity: 1,
    data,
  });
  map.nextlayerid += 1;
}

writeFileSync(MAP, JSON.stringify(map, null, 2), 'utf8');
console.log(`Updated neighborhood.json:`);
console.log(`  ${map.tilesets.length} tilesets (zone + ${SHEETS.length} ME sheets)`);
console.log(`  Layers: ${map.layers.map(l => l.name).join(', ')}`);
if (!hasDecor) console.log(`  Decorations layer added with 4 test tiles at world (160,1664)`);
else           console.log(`  Decorations layer already existed — preserved`);
