// Runtime loader for the Tiled neighborhood map (public/neighborhood.json).
// Uses top-level await so all exported values are ready before any caller runs.
// Edit the map in Tiled (open public/neighborhood.json), save, then refresh.

import { ZONE }                               from './tiledata.js';
import { CHUNK_W }                            from '../engine/constants.js';
import { bakeCanvas }                         from '../engine/utils.js';
import { drawTiledGround, drawAutotileEdges } from './tilerender.js';

const NBHD_W = 5632, NBHD_H = 3072;
const TILE   = 32;
const GRID_W = NBHD_W / TILE;  // 176
const GRID_H = NBHD_H / TILE;  //  96

// ── GID → ZONE lookup (matches neighborhood.tsx tile layout) ─────────────
// Tile IDs (0-indexed) in neighborhood.tsx:
//   0-3  : LAWN flat/variants   → ZONE.LAWN
//   4-6  : ROAD                 → ZONE.ROAD
//   7-10 : SIDEWALK             → ZONE.SIDEWALK
//   11-22: LAWN edge/corner/ic  → ZONE.LAWN
function gidToZone(gid, firstgid) {
  const id = gid - firstgid;
  if (id < 0)   return ZONE.LAWN;
  if (id <= 3)  return ZONE.LAWN;
  if (id <= 6)  return ZONE.ROAD;
  if (id <= 10) return ZONE.SIDEWALK;
  return ZONE.LAWN;
}

// ── Zone grid ─────────────────────────────────────────────────────────────
let _zones    = null;
let _firstgid = 1;

export function zoneAt(lx, ly) {
  if (!_zones) return ZONE.LAWN;
  const tx = (lx / TILE) | 0;
  const ty = (ly / TILE) | 0;
  if (tx < 0 || ty < 0 || tx >= GRID_W || ty >= GRID_H) return ZONE.LAWN;
  return _zones[ty * GRID_W + tx];
}

// ── ME tileset metadata & image cache ────────────────────────────────────
// Populated at load time for whichever sheets are referenced in decor layers.
const _tilesets    = [];   // [{firstgid, columns, tilewidth, tileheight, imageSrc}]
const _imgCache    = new Map();  // imageSrc → HTMLImageElement|null
let   _decorLayers = [];   // [{name, data: Uint32Array}]

function parseTsx(text) {
  const ts = a => { const m = text.match(new RegExp('<tileset[^>]+' + a + '="([^"]*)"')); return m ? m[1] : ''; };
  const im = a => { const m = text.match(new RegExp('<image[^>]+'   + a + '="([^"]*)"')); return m ? m[1] : ''; };
  return {
    columns:    parseInt(ts('columns'))    || 1,
    tilewidth:  parseInt(ts('tilewidth'))  || 32,
    tileheight: parseInt(ts('tileheight')) || 32,
    imageSrc:   im('source'),
  };
}

async function loadTsx(source) {
  try {
    if (typeof window !== 'undefined' && window.location) {
      const r = await fetch('/' + source);
      if (!r.ok) return null;
      return parseTsx(await r.text());
    }
    const fs   = await import(/* @vite-ignore */ 'fs');
    const path = await import(/* @vite-ignore */ 'path');
    const url  = await import(/* @vite-ignore */ 'url');
    const dir  = path.dirname(url.fileURLToPath(import.meta.url));
    return parseTsx(fs.readFileSync(path.join(dir, '../../public', source), 'utf8'));
  } catch { return null; }
}

function preloadImage(ts) {
  if (typeof window === 'undefined' || !window.location || typeof Image === 'undefined') {
    _imgCache.set(ts.imageSrc, null);
    return Promise.resolve(null);
  }
  if (_imgCache.has(ts.imageSrc)) return Promise.resolve(_imgCache.get(ts.imageSrc));
  return new Promise(resolve => {
    const img = new Image();
    img.onload  = () => { _imgCache.set(ts.imageSrc, img);  resolve(img);  };
    img.onerror = () => { _imgCache.set(ts.imageSrc, null); resolve(null); };
    img.src = '/' + ts.imageSrc;
  });
}

// Scan from the right: largest firstgid ≤ gid wins.
function findTileset(gid) {
  for (let i = _tilesets.length - 1; i >= 0; i--) {
    if (gid >= _tilesets[i].firstgid) return _tilesets[i];
  }
  return null;
}

// ── Object parser ─────────────────────────────────────────────────────────
function parseObjects(layer) {
  const walls = [], lamps = [], doors = [], transitions = [], pickupSpots = [];

  for (const obj of layer.objects) {
    const p = {};
    for (const entry of (obj.properties || [])) p[entry.name] = entry.value;

    // Tiled <1.9 stores the object class in obj.type; 1.9+ uses obj.class.
    // Accept both so any Tiled version's saved JSON parses correctly.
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

  return { walls, lamps, doors, transitions, pickupSpots };
}

// ── Load neighborhood.json ────────────────────────────────────────────────
async function _load() {
  let raw;
  // window.location is present in real browsers; the test stub sets window={} without it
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

  // Build zone grid from the ground tile layer
  const groundLayer = raw.layers.find(l => l.name === 'ground');
  if (groundLayer?.data && Array.isArray(groundLayer.data)) {
    _zones = new Uint8Array(GRID_W * GRID_H);
    for (let i = 0; i < groundLayer.data.length; i++) {
      _zones[i] = gidToZone(groundLayer.data[i], _firstgid);
    }
  }

  // Collect all non-ground tile layers as decoration layers
  _decorLayers = [];
  for (const layer of raw.layers) {
    if (layer.type === 'tilelayer' && layer.name !== 'ground' && Array.isArray(layer.data)) {
      _decorLayers.push({ name: layer.name, data: new Uint32Array(layer.data) });
    }
  }

  // Identify which external tilesets are actually used in decoration layers
  const usedSources = new Set();
  for (const dl of _decorLayers) {
    for (const gid of dl.data) {
      if (gid === 0) continue;
      for (let i = tilesetRefs.length - 1; i >= 0; i--) {
        if (gid >= tilesetRefs[i].firstgid && tilesetRefs[i].source) {
          usedSources.add(tilesetRefs[i].source);
          break;
        }
      }
    }
  }

  // Load TSX and pre-fetch sheet images only for tilesets that are actually in use
  for (const ref of tilesetRefs) {
    if (!ref.source || ref.source === 'neighborhood.tsx' || !usedSources.has(ref.source)) continue;
    const meta = await loadTsx(ref.source);
    if (meta) _tilesets.push({ firstgid: ref.firstgid, ...meta });
  }
  _tilesets.sort((a, b) => a.firstgid - b.firstgid);

  await Promise.all(_tilesets.map(ts => preloadImage(ts)));

  // Parse objects layer
  const objectLayer = raw.layers.find(l => l.name === 'objects');
  return objectLayer
    ? parseObjects(objectLayer)
    : { walls: [], lamps: [], doors: [], transitions: [], pickupSpots: [] };
}

const _data = await _load();

export const walls       = _data.walls;
export const lamps       = _data.lamps;
export const doors       = _data.doors;
export const transitions = _data.transitions;
export const pickupSpots = _data.pickupSpots;

// ── Decoration tile renderer ───────────────────────────────────────────────
function drawDecorLayers(g, lx0, ly0) {
  if (_decorLayers.length === 0 || _tilesets.length === 0) return;
  const x0t = (lx0 / TILE) | 0;
  const y0t = (ly0 / TILE) | 0;
  const x1t = Math.min(((lx0 + CHUNK_W) / TILE) | 0, GRID_W);
  const y1t = Math.min(((ly0 + CHUNK_W) / TILE) | 0, GRID_H);
  for (const layer of _decorLayers) {
    for (let ty = y0t; ty < y1t; ty++) {
      for (let tx = x0t; tx < x1t; tx++) {
        const gid = layer.data[ty * GRID_W + tx];
        if (gid === 0) continue;
        const ts = findTileset(gid);
        if (!ts) continue;
        const img = _imgCache.get(ts.imageSrc);
        if (!img) continue;
        const localId = gid - ts.firstgid;
        const srcX = (localId % ts.columns) * ts.tilewidth;
        const srcY = ((localId / ts.columns) | 0) * ts.tileheight;
        g.drawImage(img, srcX, srcY, ts.tilewidth, ts.tileheight,
                    tx * TILE, ty * TILE, TILE, TILE);
      }
    }
  }
}

// ── Ground bake ───────────────────────────────────────────────────────────
// Zone tiles first, then Tiled decor layers, then lawn edge transitions on top.
export function bakeInto(g, lx0, ly0) {
  drawTiledGround(g, lx0, ly0, zoneAt);
  drawDecorLayers(g, lx0, ly0);
  drawAutotileEdges(g, lx0, ly0, zoneAt);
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
