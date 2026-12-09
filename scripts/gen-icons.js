#!/usr/bin/env node
/**
 * Pure Node.js icon generator (zero external dependencies).
 * Generates crisp 256x256 PNGs and multi-size Windows .ico files for:
 *   - packages/desktop-electron/assets/icon-user.{png,ico}  (Indigo/Blue geometric tree/code motif)
 *   - packages/desktop-electron/assets/icon-admin.{png,ico} (Amber/Crimson shield motif)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// --- CRC32 for PNG chunks ---
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * (stride + 1);
    raw[rowOff] = 0; // filter type None
    rgba.copy(raw, rowOff + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// --- BMP DIB encoding for smaller ICO entries (16, 32, 48) ---
function encodeIcoBmpDib(width, height, rgba) {
  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0); // biSize
  header.writeInt32LE(width, 4); // biWidth
  header.writeInt32LE(height * 2, 8); // biHeight (XOR + AND)
  header.writeUInt16LE(1, 12); // biPlanes
  header.writeUInt16LE(32, 14); // biBitCount
  header.writeUInt32LE(0, 16); // BI_RGB
  const xorSize = width * height * 4;
  const andRowStride = Math.ceil(width / 32) * 4;
  const andSize = andRowStride * height;
  header.writeUInt32LE(xorSize + andSize, 20); // biSizeImage

  const xorBuf = Buffer.alloc(xorSize);
  const andBuf = Buffer.alloc(andSize);

  // Bottom-up scanlines in BGRA
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    for (let x = 0; x < width; x++) {
      const si = (srcY * width + x) * 4;
      const di = (y * width + x) * 4;
      const r = rgba[si];
      const g = rgba[si + 1];
      const b = rgba[si + 2];
      const a = rgba[si + 3];
      xorBuf[di] = b;
      xorBuf[di + 1] = g;
      xorBuf[di + 2] = r;
      xorBuf[di + 3] = a;
      if (a < 128) {
        const byteIdx = y * andRowStride + (x >> 3);
        andBuf[byteIdx] |= 0x80 >> (x & 7);
      }
    }
  }

  return Buffer.concat([header, xorBuf, andBuf]);
}

function encodeIco(frames) {
  // frames: Array<{ size: number, data: Buffer }>
  const count = frames.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: 1 = ICO
  header.writeUInt16LE(count, 4);

  const dirEntries = [];
  let offset = 6 + count * 16;

  for (const frame of frames) {
    const entry = Buffer.alloc(16);
    entry[0] = frame.size >= 256 ? 0 : frame.size;
    entry[1] = frame.size >= 256 ? 0 : frame.size;
    entry[2] = 0; // colorCount
    entry[3] = 0; // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bitCount
    entry.writeUInt32LE(frame.data.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    offset += frame.data.length;
  }

  return Buffer.concat([header, ...dirEntries, ...frames.map((f) => f.data)]);
}

// --- SDF & blending primitives in normalized [0, 1] space ---
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function blendOver(dst, sr, sg, sb, sa) {
  const a = clamp(sa, 0, 1);
  if (a <= 0) return dst;
  const outA = a + dst[3] * (1 - a);
  if (outA <= 1e-6) return [0, 0, 0, 0];
  return [
    (sr * a + dst[0] * dst[3] * (1 - a)) / outA,
    (sg * a + dst[1] * dst[3] * (1 - a)) / outA,
    (sb * a + dst[2] * dst[3] * (1 - a)) / outA,
    outA,
  ];
}

function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - hw + r;
  const dy = Math.abs(py - cy) - hh + r;
  const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  const inside = Math.min(Math.max(dx, dy), 0);
  return outside + inside - r;
}

function sdCircle(px, py, cx, cy, r) {
  return Math.hypot(px - cx, py - cy) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const denom = bax * bax + bay * bay;
  const h = denom > 1e-9 ? clamp((pax * bax + pay * bay) / denom, 0, 1) : 0;
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sdShield(px, py) {
  // Symmetric shield centered at x = 0.5, y in [0.16, 0.85]
  const x = Math.abs(px - 0.5);
  const y = py;
  // Top arch gently curves up at center
  const topY = 0.175 + 0.045 * (x / 0.30);
  // Side width tapers smoothly below y = 0.46 to a point at y = 0.85
  let halfW;
  if (y < 0.48) {
    halfW = 0.285 - 0.015 * ((y - 0.18) / 0.30);
  } else {
    const t = clamp((y - 0.48) / (0.85 - 0.48), 0, 1);
    halfW = 0.27 * Math.pow(1 - t * t, 0.92);
  }
  const dTop = topY - y;
  const dBottom = y - 0.85;
  const dSide = x - halfW;
  if (y < topY) {
    return Math.hypot(Math.max(x - 0.285, 0), topY - y);
  }
  if (y > 0.85) {
    return Math.hypot(x, y - 0.85);
  }
  return Math.max(dSide, dTop, dBottom);
}

// --- User Icon (Indigo/Blue geometric binary tree + code brackets motif) ---
function sampleUserPixel(x, y, aa) {
  let col = [0, 0, 0, 0];

  // Outer rounded square container
  const dBox = sdRoundedBox(x, y, 0.5, 0.5, 0.44, 0.44, 0.14);
  const boxAlpha = 1 - smoothstep(-aa, aa, dBox);
  if (boxAlpha > 0) {
    const gradT = clamp(0.65 * y + 0.35 * x, 0, 1);
    const r = mix(67, 14, gradT);   // #4338CA -> #0EA5E9
    const g = mix(56, 165, gradT);
    const b = mix(202, 233, gradT);
    // Subtle top-left radial glow
    const glow = Math.exp(-((x - 0.28) ** 2 + (y - 0.22) ** 2) * 5.0) * 0.22;
    col = blendOver(
      col,
      clamp(r + glow * 140, 0, 255),
      clamp(g + glow * 150, 0, 255),
      clamp(b + glow * 255, 0, 255),
      boxAlpha
    );

    // Subtle inner bevel ring
    const dRing = Math.abs(dBox + 0.022) - 0.008;
    const ringAlpha = (1 - smoothstep(-aa, aa, dRing)) * 0.22 * boxAlpha;
    col = blendOver(col, 255, 255, 255, ringAlpha);
  }

  // Binary Tree Edges
  const edges = [
    [0.50, 0.27, 0.31, 0.50],
    [0.50, 0.27, 0.69, 0.50],
    [0.31, 0.50, 0.22, 0.72],
    [0.31, 0.50, 0.42, 0.72],
    [0.69, 0.50, 0.58, 0.72],
    [0.69, 0.50, 0.78, 0.72],
  ];
  let minEdge = 1e9;
  for (const [ax, ay, bx, by] of edges) {
    minEdge = Math.min(minEdge, sdSegment(x, y, ax, ay, bx, by));
  }
  const edgeAlpha = 1 - smoothstep(0.020 - aa, 0.020 + aa, minEdge);
  if (edgeAlpha > 0) {
    col = blendOver(col, 199, 234, 255, edgeAlpha * 0.92);
  }

  // Tree Nodes
  const nodes = [
    { cx: 0.50, cy: 0.27, r: 0.078, fill: [255, 255, 255], core: [99, 102, 241] },
    { cx: 0.31, cy: 0.50, r: 0.068, fill: [255, 255, 255], core: [56, 189, 248] },
    { cx: 0.69, cy: 0.50, r: 0.068, fill: [255, 255, 255], core: [56, 189, 248] },
    { cx: 0.22, cy: 0.72, r: 0.056, fill: [224, 242, 254], core: null },
    { cx: 0.42, cy: 0.72, r: 0.056, fill: [224, 242, 254], core: null },
    { cx: 0.58, cy: 0.72, r: 0.056, fill: [224, 242, 254], core: null },
    { cx: 0.78, cy: 0.72, r: 0.056, fill: [52, 211, 153], core: null }, // AC emerald leaf!
  ];

  for (const n of nodes) {
    const d = sdCircle(x, y, n.cx, n.cy, n.r);
    const a = 1 - smoothstep(-aa, aa, d);
    if (a > 0) {
      col = blendOver(col, n.fill[0], n.fill[1], n.fill[2], a);
    }
    if (n.core) {
      const dc = sdCircle(x, y, n.cx, n.cy, n.r * 0.46);
      const ac = 1 - smoothstep(-aa, aa, dc);
      if (ac > 0) {
        col = blendOver(col, n.core[0], n.core[1], n.core[2], ac);
      }
    }
  }

  return col;
}

// --- Admin Icon (Amber/Crimson shield emblem) ---
function sampleAdminPixel(x, y, aa) {
  let col = [0, 0, 0, 0];

  // Outer rounded square container
  const dBox = sdRoundedBox(x, y, 0.5, 0.5, 0.44, 0.44, 0.14);
  const boxAlpha = 1 - smoothstep(-aa, aa, dBox);
  if (boxAlpha > 0) {
    const gradT = clamp(0.68 * y + 0.32 * x, 0, 1);
    const r = mix(245, 185, gradT); // #F59E0B -> #B91C1C
    const g = mix(158, 28, gradT);
    const b = mix(11, 28, gradT);
    const glow = Math.exp(-((x - 0.30) ** 2 + (y - 0.22) ** 2) * 5.0) * 0.24;
    col = blendOver(
      col,
      clamp(r + glow * 160, 0, 255),
      clamp(g + glow * 140, 0, 255),
      clamp(b + glow * 60, 0, 255),
      boxAlpha
    );

    const dRing = Math.abs(dBox + 0.022) - 0.008;
    const ringAlpha = (1 - smoothstep(-aa, aa, dRing)) * 0.25 * boxAlpha;
    col = blendOver(col, 254, 243, 199, ringAlpha);
  }

  // Outer white/gold shield body
  const dSh = sdShield(x, y);
  const shAlpha = 1 - smoothstep(-aa, aa, dSh);
  if (shAlpha > 0) {
    const shGrad = clamp((y - 0.18) / 0.65, 0, 1);
    col = blendOver(
      col,
      mix(255, 254, shGrad),
      mix(251, 226, shGrad),
      mix(235, 160, shGrad),
      shAlpha * 0.96
    );
  }

  // Inner dark crimson shield inset
  const dShIn = dSh + 0.055;
  const shInAlpha = 1 - smoothstep(-aa, aa, dShIn);
  if (shInAlpha > 0) {
    col = blendOver(col, 153, 27, 27, shInAlpha * 0.92);
  }

  // Crisp gold crown / checkmark-key bars inside shield
  const bars = [
    [0.37, 0.50, 0.46, 0.60],
    [0.46, 0.60, 0.64, 0.39],
  ];
  let minBar = 1e9;
  for (const [ax, ay, bx, by] of bars) {
    minBar = Math.min(minBar, sdSegment(x, y, ax, ay, bx, by));
  }
  const barAlpha = 1 - smoothstep(0.036 - aa, 0.036 + aa, minBar);
  if (barAlpha > 0) {
    col = blendOver(col, 253, 224, 71, barAlpha);
  }

  // Small top crown diamond accent
  const dx = Math.abs(x - 0.50);
  const dy = Math.abs(y - 0.295);
  const dDiamond = (dx + dy) - 0.048;
  const diaAlpha = 1 - smoothstep(-aa, aa, dDiamond);
  if (diaAlpha > 0) {
    col = blendOver(col, 255, 251, 235, diaAlpha * 0.95);
  }

  return col;
}

function renderRgba(size, sampler) {
  const buf = Buffer.alloc(size * size * 4);
  const aa = 1.15 / size;
  // 2x2 supersampling per pixel for clean antialiasing at small sizes
  const offsets = [
    [-0.25, -0.25],
    [0.25, -0.25],
    [-0.25, 0.25],
    [0.25, 0.25],
  ];
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;
      for (const [ox, oy] of offsets) {
        const nx = (px + 0.5 + ox) / size;
        const ny = (py + 0.5 + oy) / size;
        const [r, g, b, a] = sampler(nx, ny, aa);
        rSum += r * a;
        gSum += g * a;
        bSum += b * a;
        aSum += a;
      }
      const outA = aSum / 4;
      const idx = (py * size + px) * 4;
      if (outA > 1e-6) {
        buf[idx] = Math.round(clamp(rSum / aSum, 0, 255));
        buf[idx + 1] = Math.round(clamp(gSum / aSum, 0, 255));
        buf[idx + 2] = Math.round(clamp(bSum / aSum, 0, 255));
        buf[idx + 3] = Math.round(clamp(outA * 255, 0, 255));
      } else {
        buf[idx] = 0;
        buf[idx + 1] = 0;
        buf[idx + 2] = 0;
        buf[idx + 3] = 0;
      }
    }
  }
  return buf;
}

function writeIconSet(outDir, baseName, sampler) {
  fs.mkdirSync(outDir, { recursive: true });
  const sizes = [16, 32, 48, 64, 128, 256];
  const icoFrames = [];
  let png256 = null;

  for (const size of sizes) {
    const rgba = renderRgba(size, sampler);
    if (size === 256) {
      png256 = encodePng(256, 256, rgba);
      icoFrames.push({ size, data: png256 });
    } else if (size >= 64) {
      icoFrames.push({ size, data: encodePng(size, size, rgba) });
    } else {
      // Standard 32-bit BGRA DIB for 16, 32, 48 for universal Windows Explorer / rcedit support
      icoFrames.push({ size, data: encodeIcoBmpDib(size, size, rgba) });
    }
  }

  const pngPath = path.join(outDir, `${baseName}.png`);
  const icoPath = path.join(outDir, `${baseName}.ico`);
  fs.writeFileSync(pngPath, png256);
  fs.writeFileSync(icoPath, encodeIco(icoFrames));
  return { pngPath, icoPath };
}

function generateIcons(rootDir) {
  const repoRoot = rootDir || path.resolve(__dirname, '..');
  const assetsDir = path.join(repoRoot, 'packages', 'desktop-electron', 'assets');
  const userOut = writeIconSet(assetsDir, 'icon-user', sampleUserPixel);
  const adminOut = writeIconSet(assetsDir, 'icon-admin', sampleAdminPixel);
  return { userOut, adminOut };
}

module.exports = { generateIcons };

if (require.main === module) {
  const { userOut, adminOut } = generateIcons();
  console.log('[gen-icons] Generated User icons:');
  console.log(`  - ${userOut.pngPath}`);
  console.log(`  - ${userOut.icoPath}`);
  console.log('[gen-icons] Generated Admin icons:');
  console.log(`  - ${adminOut.pngPath}`);
  console.log(`  - ${adminOut.icoPath}`);
}
