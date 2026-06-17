// Runtime loader for the Tiled neighborhood map (public/neighborhood.json).
// Uses top-level await so all exported values are ready before any caller runs.
// Edit the map in Tiled (open public/neighborhood.json), save, then refresh.
//
// GROUND + DECORATION layers both render LITERALLY (what-you-paint-is-what-you-
// see). The ground layer is NO LONGER interpreted as a road/grass/sidewalk
// "zone map" — every tile you paint draws as its own image, from either a sheet
// tileset (me-*.tsx) or the collection-of-images tileset (neighborhood.tsx).
// Zones are still derived from the ground layer, but ONLY for the minimap.

import { ZONE }       from './tiledata.js';
import { CHUNK_W }    from '../engine/constants.js';
import { bakeCanvas } from '../engine/utils.js';

const NBHD_W = 5632, NBHD_H = 3072;
const TILE   = 32;
const GRID_W = NBHD_W / TILE;  // 176
const GRID_H = NBHD_H / TILE;  //  96

// Tiled stores horizontal/vertical/diagonal flip flags in the top 3 bits of a
// GID. Strip them to get the real tile id (we don't render flipped tiles yet).
const GID_MASK = 0x1FFFFFFF;

// Painted under every chunk so erased/empty tiles read as grass instead of
// transparent while the map is being (re)drawn in Tiled.
const BASE_GROUND = '#4a7a4f';

// ── GID → ZONE lookup (MINIMAP ONLY) ───────────────────────────────────────
// Maps the original neighborhood.tsx tile ids to a coarse zone for the minimap.
// Tiles from ME sheets fall through to LAWN (minimap shows them as grass).
function gidToZone(gid, firstgid) {
  const id = gid - firstgid;
  if (id < 0)   return ZONE.LAWN;
  if (id <= 3)  return ZONE.LAWN;
  if (id <= 6)  return ZONE.ROAD;
  if (id <= 10) return ZONE.SIDEWALK;
  return ZONE.LAWN;
}

let _zones    = null;
let _firstgid = 1;

export function zoneAt(lx, ly) {
  if (!_zones) return ZONE.LAWN;
  const tx = (lx / TILE) | 0;
  const ty = (ly / TILE) | 0;
  if (tx < 0 || ty < 0 || tx >= GRID_W || ty >= GRID_H) return ZONE.LAWN;
  return _zones[ty * GRID_W + tx];
}

// ── Tileset registry (handles BOTH kinds) ──────────────────────────────────
//   sheet      : one image, tiles addressed by (column,row)        (me-*.tsx)
//   collection : one image per tile, addressed by tile id          (neighborhood.tsx)
const _tilesets = [];           // [{firstgid, kind, ...}] sorted by firstgid
const _imgCache = new Map();    // imageSrc → HTMLImageElement | null
let   _tileLayers = [];         // [{name, data:Uint32Array}] — every tile layer, draw order

// A sheet .tsx has a tileset-level <image> and columns>0.
function parseSheetTsx(text) {
  const ts = a => { const m = text.match(new RegExp('<tileset[^>]+' + a + '="([^"]*)"')); return m ? m[1] : ''; };
  const im = a => { const m = text.match(new RegExp('<image[^>]+'   + a + '="([^"]*)"')); return m ? m[1] : ''; };
  return {
    columns:    parseInt(ts('columns'))    || 0,
    tilewidth:  parseInt(ts('tilewidth'))  || TILE,
    tileheight: parseInt(ts('tileheight')) || TILE,
    imageSrc:   im('source'),
  };
}

// A collection .tsx has a separate <image> inside each <tile>. Returns the
// per-tile-id → image-source map (empty if this isn't a collection tileset).
function parseCollectionTsx(text) {
  const tiles = new Map();
  const re = /<tile\b[^>]*\bid="(\d+)"[^>]*>\s*<image\b[^>]*\bsource="([^"]+)"/g;
  let m;
  while ((m = re.exec(text)) !== null) tiles.set(parseInt(m[1]), m[2]);
  const tw = text.match(/<tileset[^>]+tilewidth="(\d+)"/);
  const th = text.match(/<tileset[^>]+tileheight="(\d+)"/);
  return { tiles, tilewidth: tw ? +tw[1] : TILE, tileheight: th ? +th[1] : TILE };
}

async function fetchTsx(source) {
  if (typeof window !== 'undefined' && window.location) {
    const r = await fetch('/' + source);
    return r.ok ? await r.text() : null;
  }
  try {
    const fs   = await import(/* @vite-ignore */ 'fs');
    const path = await import(/* @vite-ignore */ 'path');
    const url  = await import(/* @vite-ignore */ 'url');
    const dir  = path.dirname(url.fileURLToPath(import.meta.url));
    return fs.readFileSync(path.join(dir, '../../public', source), 'utf8');
  } catch { return null; }
}

function preloadImage(src) {
  if (typeof window === 'undefined' || !window.location || typeof Image === 'undefined') {
    _imgCache.set(src, null);
    return Promise.resolve(null);
  }
  if (_imgCache.has(src)) return Promise.resolve(_imgCache.get(src));
  return new Promise(resolve => {
    const img = new Image();
    img.onload  = () => { _imgCache.set(src, img);  resolve(img);  };
    img.onerror = () => { _imgCache.set(src, null); resolve(null); };
    img.src = '/' + src;
  });
}

// Largest firstgid ≤ gid wins.
function findTileset(gid) {
  for (let i = _tilesets.length - 1; i >= 0; i--) {
    if (gid >= _tilesets[i].firstgid) return _tilesets[i];
  }
  return null;
}

function drawTile(g, gid, dx, dy) {
  const ts = findTileset(gid);
  if (!ts) return;
  const localId = gid - ts.firstgid;

  if (ts.kind === 'collection') {
    const src = ts.tiles.get(localId);
    if (!src) return;
    const img = _imgCache.get(src);
    if (!img) return;
    g.drawImage(img, 0, 0, ts.tilewidth, ts.tileheight, dx, dy, TILE, TILE);
    return;
  }

  // sheet
  if (!ts.columns) return;
  const img = _imgCache.get(ts.imageSrc);
  if (!img) return;
  const sx = (localId % ts.columns) * ts.tilewidth;
  const sy = ((localId / ts.columns) | 0) * ts.tileheight;
  g.drawImage(img, sx, sy, ts.tilewidth, ts.tileheight, dx, dy, TILE, TILE);
}

// ── Object parser ───────────────────────────────────────────────────────────
function parseObjects(layer) {
  const walls = [], lamps = [], doors = [], transitions = [], pickupSpots = [], props = [];

  for (const obj of layer.objects) {
    // Tile objects (placed from a tileset, e.g. props.tsx) carry a gid and are
    // drawn as whole-object sprites. Tiled anchors them bottom-left, so obj.y
    // is the object's base (the spot it stands on) — used for depth sorting.
    if (obj.gid) {
      props.push({
        gid: obj.gid & GID_MASK,
        x: obj.x, y: obj.y, w: obj.width, h: obj.height,
        img: null, // resolved after tileset images load
      });
      continue;
    }

    const p = {};
    for (const entry of (obj.properties || [])) p[entry.name] = entry.value;

    // Tiled <1.9 stores the object class in obj.type; 1.9+ uses obj.class.
    const cls = obj.class || obj.type || '';
    switch (cls) {
      case 'wall':
        walls.push({
          type:     p.type,
          x: obj.x, y: obj.y, w: obj.width, h: obj.height,
          hue:      p.hue      ?? undefined,
          trim:     p.trim     ?? undefined,
          hop:      p.hop      ?? false,
          ghost:    p.ghost    ?? false,
          player:   p.player   ?? false,
          noshadow: p.noshadow ?? false,
        });
        break;
      case 'lamp':
        lamps.push({ x: obj.x, y: obj.y });
        break;
      case 'door':
        doors.push({
          x: obj.x, y: obj.y, w: obj.width, h: obj.height,
          target:      p.target ?? null,
          spawnX:      p.spawnX ?? 0,
          spawnY:      p.spawnY ?? 0,
          worldReturn: (p.worldReturnX != null)
            ? { x: p.worldReturnX, y: p.worldReturnY }
            : null,
          txt: p.txt ?? '',
        });
        break;
      case 'transition':
        transitions.push({
          x: obj.x, y: obj.y, w: obj.width, h: obj.height,
          status: p.status ?? 'locked',
          txt:    p.txt    ?? '',
          txt2:   p.txt2   ?? 'Coming soon!',
        });
        break;
      case 'pickup':
        pickupSpots.push([obj.x, obj.y]);
        break;
    }
  }

  return { walls, lamps, doors, transitions, pickupSpots, props };
}

// Resolve a tile-object's gid to its image (collection tilesets only).
function propImage(gid) {
  const ts = findTileset(gid);
  if (!ts || ts.kind !== 'collection') return null;
  const src = ts.tiles.get(gid - ts.firstgid);
  return src ? (_imgCache.get(src) || null) : null;
}

// ── Load neighborhood.json ────────────────────────────────────────────────
async function _load() {
  let raw;
  if (typeof window !== 'undefined' && typeof window.location !== 'undefined') {
    raw = await fetch('/neighborhood.json').then(r => r.json());
  } else {
    const fs   = await import(/* @vite-ignore */ 'fs');
    const url  = await import(/* @vite-ignore */ 'url');
    const path = await import(/* @vite-ignore */ 'path');
    const dir  = path.dirname(url.fileURLToPath(import.meta.url));
    raw = JSON.parse(
      fs.readFileSync(path.join(dir, '../../public/neighborhood.json'), 'utf8')
    );
  }

  const tilesetRefs = raw.tilesets || [];
  _firstgid = tilesetRefs[0]?.firstgid ?? 1;

  // EVERY tile layer renders literally, in JSON order (ground first, then decor).
  _tileLayers = [];
  for (const layer of raw.layers) {
    if (layer.type === 'tilelayer' && Array.isArray(layer.data)) {
      _tileLayers.push({ name: layer.name, data: new Uint32Array(layer.data) });
    }
  }

  // Zone grid for the minimap — derived from the TOP-MOST painted tile at each
  // cell, so terrain painted on an upper layer hides what's beneath it (matching
  // what the player actually sees). Reading only the ground layer made the
  // minimap show old roads that newer grass had already covered up.
  _zones = new Uint8Array(GRID_W * GRID_H);
  for (let i = 0; i < _zones.length; i++) {
    let top = 0;
    for (const layer of _tileLayers) { const g = layer.data[i] & GID_MASK; if (g) top = g; }
    _zones[i] = gidToZone(top, _firstgid);
  }

  // Which external tilesets are actually referenced by any tile layer.
  const usedSources = new Set();
  for (const layer of _tileLayers) {
    for (const rawGid of layer.data) {
      const gid = rawGid & GID_MASK;
      if (!gid) continue;
      for (let i = tilesetRefs.length - 1; i >= 0; i--) {
        if (gid >= tilesetRefs[i].firstgid && tilesetRefs[i].source) {
          usedSources.add(tilesetRefs[i].source);
          break;
        }
      }
    }
  }
  // neighborhood.tsx (the terrain collection) is always loaded — the ground
  // layer relies on it and it's cheap.
  usedSources.add('neighborhood.tsx');

  // Tile objects on the object layer (props.tsx houses/trees/etc.) reference
  // tilesets too — make sure those get loaded.
  const objectLayer = raw.layers.find(l => l.name === 'objects');
  if (objectLayer) {
    for (const obj of objectLayer.objects) {
      if (!obj.gid) continue;
      const gid = obj.gid & GID_MASK;
      for (let i = tilesetRefs.length - 1; i >= 0; i--) {
        if (gid >= tilesetRefs[i].firstgid && tilesetRefs[i].source) {
          usedSources.add(tilesetRefs[i].source);
          break;
        }
      }
    }
  }

  // Load each referenced tileset, detecting sheet vs collection automatically.
  for (const ref of tilesetRefs) {
    if (!ref.source || !usedSources.has(ref.source)) continue;
    const text = await fetchTsx(ref.source);
    if (!text) continue;
    const coll = parseCollectionTsx(text);
    if (coll.tiles.size > 0) {
      _tilesets.push({
        firstgid: ref.firstgid, kind: 'collection',
        tiles: coll.tiles, tilewidth: coll.tilewidth, tileheight: coll.tileheight,
      });
    } else {
      const sheet = parseSheetTsx(text);
      if (sheet.imageSrc) {
        _tilesets.push({ firstgid: ref.firstgid, kind: 'sheet', ...sheet });
      }
    }
  }
  _tilesets.sort((a, b) => a.firstgid - b.firstgid);

  // Pre-fetch every image (sheet image, or each collection tile image).
  const pending = [];
  for (const ts of _tilesets) {
    if (ts.kind === 'collection') {
      for (const src of ts.tiles.values()) pending.push(preloadImage(src));
    } else {
      pending.push(preloadImage(ts.imageSrc));
    }
  }
  await Promise.all(pending);

  const data = objectLayer
    ? parseObjects(objectLayer)
    : { walls: [], lamps: [], doors: [], transitions: [], pickupSpots: [], props: [] };

  // Attach resolved images now that all tileset images are loaded.
  for (const pr of data.props) pr.img = propImage(pr.gid);
  return data;
}

const _data = await _load();

export const walls       = _data.walls;
export const lamps       = _data.lamps;
export const doors       = _data.doors;
export const transitions = _data.transitions;
export const pickupSpots = _data.pickupSpots;
export const props       = _data.props;

// ── Ground bake — every tile layer drawn literally over a grass base ────────
export function bakeInto(g, lx0, ly0) {
  g.fillStyle = BASE_GROUND;
  g.fillRect(lx0, ly0, CHUNK_W, CHUNK_W);

  if (_tileLayers.length === 0) return;
  const x0t = (lx0 / TILE) | 0;
  const y0t = (ly0 / TILE) | 0;
  const x1t = Math.min(((lx0 + CHUNK_W) / TILE) | 0, GRID_W);
  const y1t = Math.min(((ly0 + CHUNK_W) / TILE) | 0, GRID_H);

  for (const layer of _tileLayers) {
    for (let ty = y0t; ty < y1t; ty++) {
      for (let tx = x0t; tx < x1t; tx++) {
        const rawGid = layer.data[ty * GRID_W + tx];
        if (!rawGid) continue;
        drawTile(g, rawGid & GID_MASK, tx * TILE, ty * TILE);
      }
    }
  }
}

// ── Minimap ───────────────────────────────────────────────────────────────
// 5632×3072 at 1/32 scale → 176×96. Each tile = 1 minimap pixel exactly.
export function minimapBake() {
  const [c, g] = bakeCanvas(176, 96);
  g.fillStyle = '#3f5d44'; g.fillRect(0, 0, 176, 96);

  if (_zones) {
    for (let ty = 0; ty < GRID_H; ty++) {
      for (let tx = 0; tx < GRID_W; tx++) {
        const z = _zones[ty * GRID_W + tx];
        if      (z === ZONE.ROAD)     { g.fillStyle = '#2a2345'; g.fillRect(tx, ty, 1, 1); }
        else if (z === ZONE.SIDEWALK) { g.fillStyle = '#3a3060'; g.fillRect(tx, ty, 1, 1); }
      }
    }
  }

  return c;
}
