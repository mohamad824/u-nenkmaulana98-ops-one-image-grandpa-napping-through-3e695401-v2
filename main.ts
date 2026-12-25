import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1024, H = 1024;
const buf = new Uint8Array(W * H * 4);

function idx(x: number, y: number): number {
  if (x < 0 || y < 0 || x >= W || y >= H) return -1;
  return (y * W + x) * 4;
}
function setpx(x: number, y: number, r: number, g: number, b: number, a = 255) {
  const i = idx(x | 0, y | 0);
  if (i < 0) return;
  buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = a;
}
function fillRect(x: number, y: number, w: number, h: number, r: number, g: number, b: number, a = 255) {
  for (let yy = y | 0; yy < (y + h) | 0; yy++)
    for (let xx = x | 0; xx < (x + w) | 0; xx++) setpx(xx, yy, r, g, b, a);
}
function fillCircle(cx: number, cy: number, rad: number, r: number, g: number, b: number, a = 255) {
  const r2 = rad * rad;
  for (let y = (cy - rad) | 0; y <= (cy + rad) | 0; y++)
    for (let x = (cx - rad) | 0; x <= (cx + rad) | 0; x++) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= r2) setpx(x, y, r, g, b, a);
    }
}
function fillEllipse(cx: number, cy: number, rx: number, ry: number, r: number, g: number, b: number, a = 255) {
  for (let y = (cy - ry) | 0; y <= (cy + ry) | 0; y++)
    for (let x = (cx - rx) | 0; x <= (cx + rx) | 0; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setpx(x, y, r, g, b, a);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, r: number, g: number, b: number, thick = 2) {
  const dx = x1 - x0, dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy)) | 0;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    fillCircle(x0 + dx * t, y0 + dy * t, thick, r, g, b);
  }
}

// Background wall gradient
for (let y = 0; y < H; y++) {
  const t = y / H;
  const r = 245 - t * 20, g = 230 - t * 10, b = 200 - t * 5;
  for (let x = 0; x < W; x++) setpx(x, y, r, g, b);
}
// floor
fillRect(0, 780, W, 244, 180, 150, 110);

// Window light
fillRect(60, 60, 260, 200, 200, 230, 255);
for (let i = 0; i < 5; i++) line(60 + i * 52, 60, 60 + i * 52, 260, 180, 200, 230, 2);

// Armchair
fillRect(380, 620, 260, 260, 120, 80, 50);
fillEllipse(510, 620, 160, 60, 140, 95, 60);
// back
fillRect(400, 420, 220, 220, 130, 85, 55);
fillEllipse(510, 420, 130, 50, 150, 100, 65);

// Grandpa body
fillEllipse(510, 560, 110, 150, 90, 120, 180);
// head
fillCircle(510, 400, 95, 230, 190, 160);
// hair
fillEllipse(510, 330, 95, 40, 200, 200, 200);
// eyes closed
line(470, 395, 500, 395, 60, 40, 30, 3);
line(520, 395, 550, 395, 60, 40, 30, 3);
// nose
fillCircle(510, 415, 8, 200, 150, 120);
// mouth open
fillEllipse(510, 440, 14, 10, 120, 60, 60);
// slippers
fillEllipse(440, 870, 55, 25, 100, 60, 40);
fillEllipse(580, 870, 55, 25, 100, 60, 40);
// blanket
fillRect(420, 640, 180, 90, 200, 120, 80);

// Cake holder tiptoeing left
const cakeX = 230, cakeY = 560;
fillEllipse(cakeX, cakeY + 60, 45, 70, 220, 180, 150); // body
fillCircle(cakeX, cakeY - 20, 38, 230, 190, 160); // head
// party hat
fillCircle(cakeX, cakeY - 60, 28, 255, 120, 80);
// cake
fillRect(cakeX + 40, cakeY + 20, 70, 30, 255, 230, 200);
// candles
for (let i = 0; i < 5; i++) {
  const cx = cakeX + 46 + i * 12;
  line(cx, cakeY + 20, cx, cakeY + 8, 255, 200, 100, 2);
  fillCircle(cx, cakeY + 6, 4, 255, 220, 80);
}

// Balloons
fillCircle(180, 300, 45, 255, 80, 80);
line(180, 345, 200, 500, 120, 120, 120, 1);
fillCircle(900, 280, 50, 80, 180, 255);
line(900, 330, 880, 520, 120, 120, 120, 1);
fillCircle(760, 240, 40, 120, 230, 120);
line(760, 280, 780, 500, 120, 120, 120, 1);

// Child shushing right
const chX = 820, chY = 600;
fillEllipse(chX, chY + 40, 40, 60, 120, 200, 255);
fillCircle(chX, chY - 30, 32, 230, 190, 160);
// party hat
fillCircle(chX, chY - 62, 22, 80, 200, 120);
// finger to lips
line(chX - 5, chY - 20, chX + 5, chY - 10, 200, 150, 120, 3);

// Other family members
fillEllipse(120, 640, 50, 70, 180, 120, 200);
fillCircle(120, 560, 36, 230, 190, 160);
fillEllipse(920, 660, 50, 70, 200, 160, 120);
fillCircle(920, 580, 36, 230, 190, 160);

// Confetti frozen mid-air
const confetti = [[300,200,255,200,60],[420,150,80,200,255],[600,180,255,120,180],[700,220,120,230,120],[350,300,255,230,80],[800,320,180,120,255],[500,260,255,160,60],[650,140,80,220,180],[470,230,200,255,120],[720,260,255,100,100]];
for (const [cx, cy, r, g, b] of confetti) { fillRect(cx, cy, 6, 6, r, g, b); fillRect(cx+3, cy+4, 4, 4, r, g, b); }

// PNG encode
function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let k = 0; k < 8; k++) crc = (crc & 1) ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const len = data.length;
  const out = new Uint8Array(12 + len);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, len);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcInput = new Uint8Array(4 + len);
  for (let i = 0; i < 4; i++) crcInput[i] = type.charCodeAt(i);
  crcInput.set(data, 4);
  dv.setUint32(8 + len, crc32(crcInput));
  return out;
}
// raw image data with filter byte 0 per scanline
const raw = new Uint8Array(W * H * 4 + H);
let p = 0;
for (let y = 0; y < H; y++) {
  raw[p++] = 0;
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    raw[p++] = buf[i];
    raw[p++] = buf[i + 1];
    raw[p++] = buf[i + 2];
    raw[p++] = buf[i + 3];
  }
}
const idat = deflateSync(raw, { level: 9 });

const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
const ihdr = new Uint8Array(13);
const dv = new DataView(ihdr.buffer);
dv.setUint32(0, W); dv.setUint32(4, H);
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

const parts: Uint8Array[] = [signature, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", new Uint8Array(0))];
let total = 0;
for (const c of parts) total += c.length;
const out = new Uint8Array(total);
let o = 0;
for (const c of parts) { out.set(c, o); o += c.length; }

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", out);
console.log("wrote", out.length);
