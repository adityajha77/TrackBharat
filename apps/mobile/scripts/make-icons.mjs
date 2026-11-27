// Draws the TrackBharat app icon (a navy location pin holding a saffron-green
// tick, on cream) and writes every size the app needs. Run: node scripts/make-icons.mjs
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP_PATH ?? "sharp");
const out = (f) => fileURLToPath(new URL(`../assets/images/${f}`, import.meta.url));

// The mark on a 1024 canvas, centred, scaled by `s` (1 = fills ~80%).
const mark = (s, mono = false) => {
  const ink = mono ? "#000" : "#000080";
  const t = (1 - s) * 512;
  return `<g transform="translate(${t} ${t}) scale(${s})">
    <path d="M512 960 C 340 740 200 600 200 420 A 312 312 0 0 1 824 420 C 824 600 684 740 512 960 Z" fill="${ink}" ${mono ? "" : 'stroke="#111" stroke-width="0"'}/>
    <circle cx="512" cy="420" r="200" fill="${mono ? "#000" : "#FFFFFF"}"/>
    ${mono ? "" : `<path d="M512 220 A 200 200 0 0 1 712 420 L 312 420 A 200 200 0 0 1 512 220 Z" fill="#FF9933" opacity="0.22"/>
    <path d="M312 420 L 712 420 A 200 200 0 0 1 312 420 Z" fill="#138808" opacity="0.18"/>`}
    <path d="M410 425 L 490 505 L 630 345" fill="none" stroke="${mono ? "#000" : "#000080"}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
};
const svg = (body, bg) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${bg ?? ""}${body}</svg>`);
const ring = `<rect width="1024" height="1024" fill="#F6F2E8"/><rect x="0" y="0" width="1024" height="70" fill="#FF9933"/><rect x="0" y="954" width="1024" height="70" fill="#138808"/>`;

await sharp(svg(mark(0.78), ring)).png().toFile(out("icon.png"));
await sharp(svg(mark(0.56))).png().toFile(out("android-icon-foreground.png")); // inside Android's safe zone
await sharp(svg("", `<rect width="1024" height="1024" fill="#F6F2E8"/><rect y="0" width="1024" height="150" fill="#FF9933"/><rect y="874" width="1024" height="150" fill="#138808"/>`)).png().toFile(out("android-icon-background.png"));
await sharp(svg(mark(0.56, true))).png().toFile(out("android-icon-monochrome.png"));
await sharp(svg(mark(0.95))).resize(400, 400).png().toFile(out("splash-icon.png"));
await sharp(svg(mark(0.8), ring)).resize(48, 48).png().toFile(out("favicon.png"));
console.log("icons written");
