// Draws the artwork for the stitched-cloth wedding demo (/demo4) and writes it to public/d4/.
// Everything is original and made here from code: shapes are laid out as SVG "cloth patches" with
// whip-stitched edges, then a woven-cotton texture is applied to the pixels.
//   node art/khayamiya/build.mjs            everything
//   node art/khayamiya/build.mjs scroll-4   only the files whose names start with an argument
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const OUT = new URL("../../public/d4/", import.meta.url);
const W = 1200, H = 12000, SLABS = 6;

const C = {
  ivory: "#FFFAF2", linen: "#F8E8DF", blush: "#F6D3CF", rose: "#E39AA2", deepRose: "#C75F74", wine: "#8E2F45",
  mist: "#D3DEC8", sage: "#A9BD9A", olive: "#6E8B66", deep: "#48644B", gold: "#D9AE5F", wood: "#8A5A3C", walnut: "#6B4029",
  dusk: "#34446F", ink: "#1E2547", dove: "#FBF9FA", grey: "#B4B8CC", blue: "#7F9CC4",
  // used by the couple, the cake and the boat
  red: "#B23A55", green: "#4F7D63", cotton: "#FFF6E6", night: "#1D2757",
};

/* ---------- helpers ---------- */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const between = (a, b) => a + rnd() * (b - a);
const n = (v) => +v.toFixed(1);
const rad = (d) => (d * Math.PI) / 180;
const polar = (cx, cy, r, deg, ry = r) => [cx + r * Math.cos(rad(deg)), cy + ry * Math.sin(rad(deg))];
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const lum = (c) => { const [r, g, b] = hex(c); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
const thread = (c) => (lum(c) > 0.55 ? mix(c, "#5A2A10", 0.42) : mix(c, "#FFFFFF", 0.5));

/** One piece of cut cloth: soft lift shadow, the cloth, and whip stitches over its edge. */
function patch(d, fill, { stitch = 9, gap = 15, lift = 1, rule = "nonzero" } = {}) {
  const shadow = lift ? [[10, 0.07, 7], [5, 0.1, 5], [0, 0.16, 3]].map(([w, o, dy]) => `<path d="${d}" transform="translate(0 ${dy * lift})" fill="#0A0D22" fill-rule="${rule}" stroke="#0A0D22" stroke-width="${w * lift}" stroke-linejoin="round" opacity="${o}"/>`).join("") : "";
  const sew = stitch ? `<path d="${d}" fill="none" stroke="${thread(fill)}" stroke-width="${n(stitch * 1.5)}" stroke-dasharray="2.6 ${gap}" opacity=".75"/>` : "";
  return `${shadow}<path d="${d}" fill="${fill}" fill-rule="${rule}"/>${sew}`;
}
const poly = (pts) => "M" + pts.map((p) => p.map(n).join(",")).join("L") + "Z";
const circle = (cx, cy, r, ry = r) => `M${n(cx - r)},${n(cy)}a${n(r)},${n(ry)} 0 1 1 ${n(2 * r)},0a${n(r)},${n(ry)} 0 1 1 ${n(-2 * r)},0Z`;
const star = (cx, cy, r, k = 8, inner = 0.7, rot = 0) => poly(Array.from({ length: k * 2 }, (_, i) => polar(cx, cy, i % 2 ? r * inner : r, rot - 90 + (i * 180) / k)));
/** Pointed petal/leaf from a base point, along an angle (degrees, 0 = right, -90 = up). */
function petal(x, y, len, w, deg) {
  const [ux, uy] = [Math.cos(rad(deg)), Math.sin(rad(deg))];
  const at = (a, b) => `${n(x + ux * a - uy * b)},${n(y + uy * a + ux * b)}`;
  return `M${at(0, 0)}C${at(len * 0.25, w * 0.75)} ${at(len * 0.7, w * 0.6)} ${at(len, 0)}C${at(len * 0.7, -w * 0.6)} ${at(len * 0.25, -w * 0.75)} ${at(0, 0)}Z`;
}
/** Band whose lower edge is a row of k scallops. */
function valance(x0, x1, y0, y1, k, dir = 1) {
  const s = (x1 - x0) / k, r = s / 2;
  let d = `M${x0},${y0}H${x1}V${y1}`;
  for (let i = 0; i < k; i++) d += `a${n(r)},${n(r)} 0 0 ${dir > 0 ? 1 : 0} ${n(-s)},0`;
  return d + "Z";
}
const blossom = (x, y, r, fill = C.cotton, eye = C.gold) =>
  Array.from({ length: 5 }, (_, i) => { const [a, b] = polar(x, y, r * 0.55, i * 72 - 90); return patch(circle(a, b, r * 0.5), fill, { stitch: 4, gap: 9, lift: 0.4 }); }).join("") + patch(circle(x, y, r * 0.3), eye, { stitch: 0, lift: 0.3 });
const at = (x, y, body, sc = "1") => `<g transform="translate(${x} ${y}) scale(${sc})">${body}</g>`;

/* ---------- the couple, the rings, the cake and the boat ---------- */
const heart = (x, y, r) => `M${n(x)},${n(y + r)}C${n(x - r * 1.7)},${n(y - r * 0.1)} ${n(x - r * 0.8)},${n(y - r * 1.25)} ${n(x)},${n(y - r * 0.35)}C${n(x + r * 0.8)},${n(y - r * 1.25)} ${n(x + r * 1.7)},${n(y - r * 0.1)} ${n(x)},${n(y + r)}Z`;
/** A sleeve or arm: a thick rounded strip of cloth with a seam. */
const limb = (d, col, w) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" transform="translate(0 5)" stroke="#0A0D22" stroke-width="${w + 6}" opacity=".2"/><path d="${d}" stroke="${col}" stroke-width="${w}"/><path d="${d}" stroke="${thread(col)}" stroke-width="2.4" stroke-dasharray="9 8" opacity=".8"/></g>`;
const SKIN = "#D9986A", HAIR = "#2E1A1C", GOWN = "#FFFBF2", VEIL = "#F8D3DA";
const face = (y, lips) => `<g fill="none" stroke="${HAIR}" stroke-width="5" stroke-linecap="round"><path d="M-33,${y - 4}q11,11 22,0M11,${y - 4}q11,11 22,0"/><path d="M0,${y + 2}q6,12 -3,16" stroke="#A8643C" stroke-width="4"/><path d="M-15,${y + 31}q15,14 30,0" stroke="${lips}" stroke-width="6"/></g><circle cx="-34" cy="${y + 17}" r="10" fill="${C.rose}" opacity=".7"/><circle cx="34" cy="${y + 17}" r="10" fill="${C.rose}" opacity=".7"/>`;
function bride() {
  let s = patch("M0,-786C-104,-780 -122,-600 -146,-410C-166,-230 -196,-90 -236,-12Q-118,16 0,0Q118,16 236,-12C196,-90 166,-230 146,-410C122,-600 104,-780 0,-786Z", VEIL, { stitch: 9 });
  s += patch(circle(0, -704, 74, 78), HAIR, { stitch: 0, lift: 0 }) + patch(circle(0, -782, 36), HAIR, { stitch: 0, lift: 0.5 });
  s += patch("M-17,-660H17V-606C30,-592 62,-590 74,-566L58,-520H-58L-74,-566C-62,-590 -30,-592 -17,-606Z", SKIN, { stitch: 0, lift: 0.4 });
  // gown
  s += patch(`M-48,-404C-74,-268 -156,-130 -186,-22${Array.from({ length: 6 }, () => "a31,24 0 0 0 62,0").join("")}C156,-130 74,-268 48,-404Z`, GOWN, { stitch: 9 });
  for (const [y, w] of [[-250, 78], [-160, 118], [-74, 156]]) s += `<path d="M${-w},${y}Q0,${y + 46} ${w},${y}" fill="none" stroke="${C.gold}" stroke-width="7" stroke-linecap="round" stroke-dasharray=".1 17"/>`;
  for (const [x, y, k] of [[-118, -50, 21], [-62, -34, 24], [0, -28, 26], [62, -34, 24], [118, -50, 21], [-56, -124, 17], [0, -116, 19], [56, -124, 17]]) s += blossom(x, y, k, C.rose);
  s += patch("M-60,-566C-44,-540 -16,-544 0,-528C16,-544 44,-540 60,-566L50,-398H-50Z", GOWN, { stitch: 8, lift: 0.5 }) + patch("M-51,-418H51V-392H-51Z", C.gold, { stitch: 5, lift: 0.4 });
  s += limb("M-62,-558C-92,-500 -108,-450 -128,-404", GOWN, 38) + limb("M62,-558C104,-500 104,-452 50,-420", GOWN, 38);
  // bouquet
  for (const a of [-160, -120, -75, -30, 10, 60, 110, 170]) s += patch(petal(36, -400, 84, 32, a), a % 20 ? C.green : "#5BA45A", { stitch: 4, lift: 0.5 });
  s += patch("M22,-384H50L62,-300L36,-316L10,-300Z", C.gold, { stitch: 5, lift: 0.5 });
  for (const [x, y, f] of [[36, -444, C.red], [0, -418, C.rose], [72, -418, C.rose], [16, -382, C.red], [58, -382, C.red], [36, -410, GOWN]]) s += blossom(x, y, 32, f);
  // head
  s += patch(circle(0, -698, 55, 62), SKIN, { stitch: 0, lift: 0.4 }) + `<path d="M-60,-694C-64,-776 -24,-784 0,-770C24,-784 64,-776 60,-694C50,-728 22,-744 0,-750C-22,-744 -50,-728 -60,-694Z" fill="${HAIR}"/>` + face(-694, C.red);
  for (const x of [-57, 57]) s += patch(circle(x, -664, 8), C.gold, { stitch: 0, lift: 0.3 });
  for (const [x, y, f] of [[-58, -732, C.rose], [-32, -758, GOWN], [0, -768, C.red], [32, -758, GOWN], [58, -732, C.rose]]) s += blossom(x, y, 22, f);
  return s;
}
function groom() {
  const suit = "#27357A";
  let s = [-42, 42].map((x) => patch(circle(x, -10, 42, 17), "#6B2323", { stitch: 0 })).join("");
  s += patch("M-68,-372L-76,-18H-8L0,-290L8,-18H76L68,-372Z", suit, { stitch: 8 });
  s += patch("M-19,-690H19V-612H-19Z", SKIN, { stitch: 0, lift: 0 });
  s += patch("M-92,-598C-60,-632 60,-632 92,-598C108,-500 98,-400 92,-318H-92C-98,-400 -108,-500 -92,-598Z", suit, { stitch: 9 });
  s += patch("M-36,-624L0,-424L36,-624Q0,-606 -36,-624Z", GOWN, { stitch: 0, lift: 0.2 });
  s += patch("M-38,-626L-70,-574L-48,-552L0,-414Z", C.ink, { stitch: 5, lift: 0.5 }) + patch("M38,-626L70,-574L48,-552L0,-414Z", C.ink, { stitch: 5, lift: 0.5 });
  s += patch("M0,-600L-34,-620V-580ZM0,-600L34,-620V-580Z", C.red, { stitch: 4, gap: 8, lift: 0.6 }) + `<circle cx="0" cy="-600" r="8" fill="${C.gold}"/><circle cx="0" cy="-388" r="7" fill="${C.gold}"/><circle cx="0" cy="-352" r="7" fill="${C.gold}"/>`;
  s += patch(petal(58, -516, 40, 18, 70), C.green, { stitch: 0, lift: 0.3 }) + blossom(58, -524, 23, C.rose);
  s += limb("M-88,-574C-128,-500 -128,-430 -84,-366", suit, 46) + `<circle cx="142" cy="-392" r="21" fill="${SKIN}"/>` + limb("M88,-574C112,-510 122,-466 134,-422", suit, 46);
  s += patch(circle(-59, -712, 13, 17), SKIN, { stitch: 0, lift: 0 }) + patch(circle(59, -712, 13, 17), SKIN, { stitch: 0, lift: 0 }) + patch(circle(0, -716, 57, 66), SKIN, { stitch: 0, lift: 0.4 });
  s += `<path d="M-58,-716C-60,-640 -26,-634 0,-634C26,-634 60,-640 58,-716C46,-694 30,-700 0,-700C-30,-700 -46,-694 -58,-716Z" fill="${HAIR}"/><path d="M-22,-682Q0,-668 22,-682Q0,-660 -22,-682Z" fill="${C.cotton}"/>`;
  s += `<path d="M-64,-722C-74,-800 -26,-812 14,-804C56,-804 72,-770 64,-722C54,-752 38,-762 -8,-758C-40,-756 -56,-746 -64,-722Z" fill="${HAIR}"/>`;
  return s + face(-722, "none");
}
const couple = () => at(528, 878, bride()) + at(256, 878, groom());
/** Two linked wedding rings, the second with a stone. */
function rings() {
  const ring = (cx) => `<circle cx="${cx}" cy="178" r="84" fill="none" stroke="#0A0D22" stroke-width="30" opacity=".22" transform="translate(0 6)"/><circle cx="${cx}" cy="178" r="84" fill="none" stroke="${C.gold}" stroke-width="27"/><circle cx="${cx}" cy="178" r="84" fill="none" stroke="#B26A0C" stroke-width="27" stroke-dasharray="2.6 13" opacity=".6"/>`;
  const over = polar(156, 178, 84, -75), end = polar(156, 178, 84, -15);
  return ring(156) + ring(264) + `<path d="M${over.map(n)}A84,84 0 0 1 ${end.map(n)}" fill="none" stroke="${C.gold}" stroke-width="27"/>` + patch("M232,58L250,34H278L296,58L264,98Z", "#BFE3F2", { stitch: 0 }) + `<path d="M232,58H296M250,34L264,98L278,34" stroke="#5E9CC0" stroke-width="3" fill="none"/>`;
}
/** Three-tier wedding cake on a stand, standing on (0,0). */
function cake() {
  let s = patch("M-34,-46H34L52,0H-52Z", C.gold, { stitch: 5 }) + patch("M-196,-62H196L176,-36H-176Z", C.gold, { stitch: 6 });
  let y = -60;
  for (const [w, h, col] of [[156, 104, GOWN], [112, 94, C.rose], [70, 84, GOWN]]) {
    s += patch(`M${-w},${y}V${y - h}H${w}V${y}Z`, col, { stitch: 7 }) + patch(valance(-w - 5, w + 5, y - h - 6, y - h + 14, Math.round(w / 16)), col === GOWN ? C.rose : GOWN, { stitch: 4, gap: 9, lift: 0.5 });
    const k = Math.round(w / 32); for (let i = -k; i <= k; i++) s += blossom((i * w * 0.86) / k, y - 14, 17, col === GOWN ? C.deepRose : GOWN);
    y -= h;
  }
  return s + patch(heart(0, y - 38, 34), C.deepRose, { stitch: 6, gap: 10 });
}
function boat() {
  let s = `<path d="M452,96V712" stroke="#7A2B2A" stroke-width="18" stroke-linecap="round"/>`;
  s += patch("M120,560C270,300 470,120 716,24C742,220 722,420 668,592C480,618 290,612 120,560Z", C.red, { stitch: 13 });
  s += patch("M218,430C330,280 480,140 716,24L726,96C540,180 380,310 268,452Z", C.rose, { stitch: 9, lift: 0.4 }) + patch(heart(632, 230, 52), C.gold, { stitch: 6 });
  s += `<path d="M104,574L730,14" stroke="#7A2B2A" stroke-width="14" stroke-linecap="round"/>`;
  s += at(226, 336, couple(), ".5");
  s += patch("M40,676C200,728 600,728 800,640C772,772 690,832 540,836H290C160,834 78,776 40,676Z", C.green, { stitch: 11 }) + patch("M40,676C200,728 600,728 800,640L792,684C600,768 200,768 56,716Z", C.gold, { stitch: 7, lift: 0.5 });
  for (let i = 0; i < 6; i++) s += patch(heart(230 + i * 76, 786, 17), C.cotton, { stitch: 0, lift: 0.4 });
  return s;
}


/* ---------- flowers ---------- */
/** A garden rose: three rings of petals wound into a bud. */
function rose(x, y, r, col = C.rose, turn = 0) {
  const ring = (rr, k, a) => { const p = Array.from({ length: k }, (_, i) => polar(x, y, rr * 0.8, a + (i * 360) / k)); return `M${p[0].map(n)}` + p.map((q, i) => `A${n(rr * 0.52)},${n(rr * 0.52)} 0 0 1 ${p[(i + 1) % k].map(n)}`).join("") + "Z"; };
  return patch(ring(r, 6, turn), mix(col, "#FFFFFF", 0.28), { stitch: 4, gap: 10, lift: 0.7 }) + patch(ring(r * 0.72, 5, turn + 30), col, { stitch: 0, lift: 0.3 }) + `<path d="${ring(r * 0.44, 4, turn + 10)}" fill="${mix(col, "#5A1028", 0.2)}"/><path d="M${n(x - r * 0.16)},${n(y)}a${n(r * 0.16)},${n(r * 0.16)} 0 1 1 ${n(r * 0.2)},${n(r * 0.13)}" fill="none" stroke="${mix(col, "#FFFFFF", 0.5)}" stroke-width="${n(r * 0.08)}" stroke-linecap="round"/>`;
}
const LEAF = [C.olive, C.sage, C.deep, "#8AA681"], BLOOM = [C.rose, C.ivory, C.blush, C.deepRose];
/** Leaves, then roses and small flowers, along any path given as a function of t in 0..1. */
function garland(at, count, r, { blooms = BLOOM, leaf = 1.9 } = {}) {
  let leaves = "", flowers = "";
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.004)), [x1, y1] = at(Math.max(0, t - 0.004));
    const dir = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    for (const a of [-125, -60, 60, 125]) leaves += patch(petal(x, y, r * between(leaf * 0.85, leaf * 1.2), r * 0.72, dir + a + between(-16, 16)), LEAF[Math.floor(rnd() * 4)], { stitch: 3, gap: 11, lift: 0.5 });
    const big = i % 2 === 0, j = between(-0.4, 0.4) * r;
    flowers += big ? rose(x + j, y + j, r * between(0.9, 1.12), blooms[(i / 2) % blooms.length], rnd() * 60) : blossom(x - j, y - j, r * 0.62, i % 4 === 1 ? C.ivory : C.blush);
  }
  return leaves + flowers;
}
const line = (pts) => (t) => { const s = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), f = s - i; return [0, 1].map((k) => pts[i][k] + (pts[i + 1][k] - pts[i][k]) * f); };
const swag = (x0, y0, x1, y1, sag) => (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag];
const ring = (cx, cy, rx, ry) => (t) => polar(cx, cy, rx, t * 360 - 90, ry);
/** The flower wreath around an ivory oval that carries the words. */
const wreath = (cx, cy, rx, ry) => patch(circle(cx, cy, rx + 26, ry + 26), C.gold, { stitch: 8 }) + patch(circle(cx, cy, rx + 12, ry + 12), C.ivory, { stitch: 9 }) + garland(ring(cx, cy, rx + 42, ry + 42), rx < 300 ? 32 : 46, 47);
/** A hanging bunch of wisteria, k rows long. */
function wisteria(x, y, k, w = 44) {
  let s = [[-50, 58], [50, 58], [-130, 66], [-50, 66]].map(([a, l], i) => patch(petal(x, y + 4, l, 24, i < 2 ? 90 + a : a), LEAF[i], { stitch: 3, lift: 0.4 })).join("");
  for (let i = 0; i < k; i++) { const half = w * (1 - i / k) ** 0.8, m = Math.max(1, Math.round((half * 2) / 26)); for (let j = 0; j < m; j++) s += patch(circle(x + (m > 1 ? -half + (j * 2 * half) / (m - 1) : 0) + (i % 2 ? 6 : -6), y + 20 + i * 24, 15, 17), ["#8E86BF", "#A9A2D2", "#C5BFE2", "#7A74AE"][(i + j * 2) % 4], { stitch: 3, gap: 8, lift: 0.4 }); }
  return s;
}
/** A calla lily: stem from (x, y), leaning by deg, with its bloom at the end. */
function lily(x, y, len, deg, k = 1) {
  const [tx, ty] = polar(x, y, len, deg - 90);
  return `<path d="M${n(x)},${n(y)}Q${n(x)},${n(y - len * 0.6)} ${n(tx)},${n(ty)}" fill="none" stroke="${C.olive}" stroke-width="${13 * k}" stroke-linecap="round"/>` + at(n(tx), n(ty), `<g transform="rotate(${deg})">` + patch("M-8,14C-20,-24 -62,-52 -58,-104C-50,-140 -10,-142 22,-176C30,-142 68,-120 58,-76C50,-34 18,-20 10,14Z", C.ivory, { stitch: 8 }) + patch("M-40,-98C-30,-124 6,-128 22,-150C30,-122 48,-108 40,-80C26,-50 -24,-50 -40,-98Z", "#E9E6DC", { stitch: 0, lift: 0.2 }) + patch(petal(2, -58, 74, 15, -84), C.gold, { stitch: 0, lift: 0.4 }) + `</g>`, String(k));
}
const blade = (x, y, len, deg, col) => patch(petal(x, y, len, len * 0.2, deg - 90), col, { stitch: 6, lift: 0.7 });
/** A small embroidered sprig, for quiet all-over patterns. */
const sprig = (x, y, k, col) => `<g transform="translate(${n(x)} ${n(y)}) scale(${k})" fill="${col}"><path d="M0,34V-10" stroke="${col}" stroke-width="4" stroke-dasharray="7 4"/><path d="${petal(0, 22, 32, 12, -35)}${petal(0, 22, 32, 12, -145)}${petal(0, 2, 28, 11, -30)}${petal(0, 2, 28, 11, -150)}"/>${[0, 72, 144, 216, 288].map((a) => { const [px, py] = polar(0, -22, 10, a); return `<circle cx="${n(px)}" cy="${n(py)}" r="7.5"/>`; }).join("")}</g>`;
function sprigs(y0, y1, col, step = 150) { let s = ""; for (let y = y0, r = 0; y < y1; y += step * 0.8, r++) for (let x = r % 2 ? 0 : step / 2; x <= W; x += step) s += sprig(x, y, 0.9, col); return s; }
/** String lights hung on a curve. */
function lights(f, count) { let d = "", b = ""; for (let i = 0; i <= count; i++) { const [x, y] = f(i / count); d += `${i ? "L" : "M"}${n(x)},${n(y)}`; if (i && i < count) b += `<circle cx="${n(x)}" cy="${n(y + 25)}" r="30" fill="#FFE3A0" opacity=".22"/>` + patch(circle(x, y + 25, 13, 17), "#FFE9B0", { stitch: 0, lift: 0.4 }) + `<path d="M${n(x - 7)},${n(y + 1)}h14v11h-14Z" fill="${C.gold}"/>`; } return `<path d="${d}" fill="none" stroke="${C.walnut}" stroke-width="5"/>` + b; }

/* ---------- birds, each carrying flowers in its beak ---------- */
const posy = (x, y, a, col) => `<g transform="translate(${x} ${y}) rotate(${a})">` + `<path d="M-34,6Q10,-4 62,-16" stroke="${C.deep}" stroke-width="6" fill="none" stroke-linecap="round"/>` + [[20, -4, 46, -75], [18, -2, 44, 65], [44, -10, 50, -50], [42, -8, 50, 40]].map(([px, py, l, d]) => patch(petal(px, py, l, 20, d), d < 0 ? C.olive : C.sage, { stitch: 3, lift: 0.4 })).join("") + blossom(34, -34, 17, C.ivory) + blossom(44, 24, 16, C.blush) + rose(78, -18, 34, col) + `</g>`;
function pigeon() {
  let s = patch("M-84,-104L-226,-58L-232,-34L-206,-18L-66,-50Z", C.grey, { stitch: 6 }) + `<path d="M-206,-66L-190,-24" stroke="${C.ink}" stroke-width="12" opacity=".55"/>`;
  for (const x of [6, 42]) s += `<path d="M${x},-34V-5M${x - 14},-3H${x + 22}" stroke="${C.deepRose}" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  s += patch("M-112,-84C-92,-176 -4,-206 34,-214C42,-270 62,-306 102,-306C142,-306 154,-266 138,-236C122,-206 142,-150 112,-86C84,-24 -62,-10 -112,-84Z", C.dove, { stitch: 9 });
  s += patch("M36,-216C72,-196 108,-196 132,-214C124,-184 134,-160 126,-128C92,-144 52,-160 36,-216Z", "#C9B3CF", { stitch: 5, lift: 0.3 });
  s += patch("M58,-170C6,-186 -70,-150 -176,-66C-96,-48 16,-54 58,-170Z", C.grey, { stitch: 7 }) + `<path d="M-92,-116Q-70,-86 -78,-60M-54,-136Q-30,-100 -40,-62" stroke="${C.ink}" stroke-width="11" opacity=".6" fill="none" stroke-linecap="round"/>`;
  return s + `<circle cx="112" cy="-270" r="8" fill="${C.ink}"/><circle cx="114.500" cy="-272.500" r="2.600" fill="#fff"/>` + patch("M142,-280L182,-262L142,-252Z", C.gold, { stitch: 0, lift: 0.4 }) + posy(180, -262, 6, C.rose);
}
const feathers = (x, y, len, from, to, k, col) => Array.from({ length: k }, (_, i) => patch(petal(x, y, len * (0.72 + 0.28 * Math.sin((Math.PI * (i + 1)) / (k + 1))), 48, from + ((to - from) * i) / (k - 1)), i % 2 ? col : mix(col, C.grey, 0.22), { stitch: 5, gap: 12, lift: 0.5 })).join("");
const doveBody = () => feathers(28, -18, 190, -70, -122, 5, mix(C.dove, C.grey, 0.35)) + feathers(-104, 22, 130, 158, 202, 4, C.dove) + patch("M-140,24C-70,-52 40,-62 104,-54C116,-88 172,-92 184,-54C192,-22 160,-6 140,8C90,64 -60,70 -140,24Z", C.dove, { stitch: 9 }) + `<circle cx="152" cy="-52" r="7.500" fill="${C.ink}"/>` + patch("M182,-60L216,-46L180,-34Z", C.gold, { stitch: 0, lift: 0.4 }) + posy(214, -44, 10, C.deepRose);
const doveWing = () => feathers(34, -10, 226, -98, -172, 7, C.dove) + patch(circle(30, -8, 34, 27), C.dove, { stitch: 6, lift: 0.3 });
/** A songbird on a flowering branch that reaches in from the edge of the page. */
function songbird(back = C.blue, belly = C.blush, bloom = C.rose, held = C.deepRose) {
  let s = `<path d="M-10,196Q140,226 330,182" stroke="#0A0D22" stroke-width="16" opacity=".15" fill="none" transform="translate(0 6)"/><path d="M-10,196Q140,226 330,182" stroke="${C.wood}" stroke-width="15" fill="none" stroke-linecap="round"/>`;
  for (const [x, y, a] of [[36, 204, -60], [40, 204, 50], [250, 200, 55], [290, 192, -40], [326, 182, 10], [90, 210, 80], [326, 182, -30]]) s += patch(petal(x, y, 66, 30, a), LEAF[(x + 200) % 4], { stitch: 4, lift: 0.5 });
  s += rose(22, 214, 38, bloom) + blossom(70, 232, 22, C.ivory) + blossom(282, 206, 20, belly);
  s += patch("M96,150L-2,176L4,198L112,180Z", mix(back, C.ink, 0.25), { stitch: 5 }) + patch("M88,160C92,92 150,66 176,60C186,26 256,24 262,72C268,120 236,204 160,204C118,204 92,190 88,160Z", back, { stitch: 8 });
  s += patch("M206,104C240,104 258,96 262,78C268,124 236,200 168,203C160,160 176,116 206,104Z", belly, { stitch: 5, lift: 0.3 }) + patch("M176,108C130,106 88,140 56,176C112,192 178,176 176,108Z", mix(back, C.ink, 0.22), { stitch: 6 });
  return s + `<circle cx="230" cy="68" r="7.500" fill="${C.ink}"/><circle cx="232" cy="66" r="2.400" fill="#fff"/>` + patch("M260,64L294,76L260,88Z", C.gold, { stitch: 0, lift: 0.4 }) + posy(290, 76, 4, held);
}

/* ---------- the violinist: a body and a separate bow arm, so he can play ---------- */
function violinist() {
  const suit = "#23263F";
  let s = [-42, 42].map((x) => patch(circle(x, -10, 42, 17), "#14141F", { stitch: 0 })).join("");
  s += patch("M-68,-372L-74,-18H-8L0,-290L8,-18H74L68,-372Z", suit, { stitch: 8 }) + patch("M-19,-690H19V-612H-19Z", SKIN, { stitch: 0, lift: 0 });
  s += patch("M-92,-598C-60,-632 60,-632 92,-598C106,-500 96,-430 84,-352L112,-196L30,-300H-30L-112,-196L-84,-352C-96,-430 -106,-500 -92,-598Z", suit, { stitch: 9 });
  s += patch("M-36,-624L-20,-330H20L36,-624Q0,-606 -36,-624Z", GOWN, { stitch: 0, lift: 0.2 }) + patch("M-32,-430L0,-404L32,-430L22,-326L0,-306L-22,-326Z", C.wine, { stitch: 5, lift: 0.4 });
  s += patch("M-38,-626L-70,-570L-46,-548L-26,-410Z", "#14162B", { stitch: 5, lift: 0.5 }) + patch("M38,-626L70,-570L46,-548L26,-410Z", "#14162B", { stitch: 5, lift: 0.5 });
  s += patch("M0,-600L-32,-618V-582ZM0,-600L32,-618V-582Z", C.wine, { stitch: 4, gap: 8, lift: 0.6 }) + rose(-60, -520, 20, C.rose);
  // head, tipped toward the violin
  s += `<g transform="rotate(9 0 -640)">` + patch(circle(-59, -712, 13, 17), SKIN, { stitch: 0, lift: 0 }) + patch(circle(59, -712, 13, 17), SKIN, { stitch: 0, lift: 0 }) + patch(circle(0, -714, 57, 66), SKIN, { stitch: 0, lift: 0.4 }) + `<path d="M-63,-716C-78,-800 -20,-816 22,-802C62,-800 74,-764 63,-716C56,-750 30,-744 -6,-764C-26,-746 -50,-748 -63,-716Z" fill="#4A2A1C"/>` + face(-716, "#9C4A3C") + `<path d="M-25,-693Q-12,-706 0,-698Q12,-706 25,-693Q10,-688 0,-691Q-10,-688 -25,-693Z" fill="#4A2A1C"/></g>`;
  // violin
  s += `<g transform="translate(96 -606) rotate(-13)">` + patch("M70,-9H206V9H70Z", "#2A1712", { stitch: 0, lift: 0.7 }) + patch("M200,-12C226,-18 240,-2 230,12C222,20 206,14 200,10Z", "#7A3B1E", { stitch: 0, lift: 0.5 }) + patch("M-86,0C-90,-48 -46,-58 -14,-42C-2,-34 10,-34 24,-40C60,-54 82,-30 80,0C82,30 60,54 24,40C10,34 -2,34 -14,42C-46,58 -90,48 -86,0Z", "#B9632C", { stitch: 7 }) + `<path d="M-6,-24q12,8 -2,20M-6,24q12,-8 -2,-20" stroke="#2A1712" stroke-width="4" fill="none" transform="translate(4 0)"/><path d="M-60,-5H200M-60,0H200M-60,5H200" stroke="${C.ivory}" stroke-width="1.800"/><path d="M-66,-8h22v16h-22Z" fill="#2A1712"/></g>`;
  return s + limb("M88,-572C140,-520 190,-470 214,-500C236,-540 238,-584 236,-616", suit, 44) + `<circle cx="236" cy="-630" r="20" fill="${SKIN}"/>`;
}
const bowArm = () => `<path d="M14,-452L186,-742" stroke="#0A0D22" stroke-width="10" opacity=".18" transform="translate(0 6)"/><path d="M14,-452L186,-742" stroke="#7A3B1E" stroke-width="8" stroke-linecap="round"/><path d="M26,-450L192,-730" stroke="${C.ivory}" stroke-width="4"/>` + limb("M-88,-572C-126,-520 -126,-452 -92,-440C-60,-434 -22,-446 6,-462", "#23263F", 44) + `<circle cx="20" cy="-466" r="20" fill="${SKIN}"/>`;
const note = (two) => two ? patch("M26,28L104,8V96A22,17 0 1 1 90,82V36L40,49V116A22,17 0 1 1 26,102Z", C.gold, { stitch: 0 }) : patch("M46,8C54,34 90,38 80,76C76,56 64,52 58,50V112A23,18 0 1 1 46,97Z", C.deepRose, { stitch: 0 });

/* ---------- the dinner table ---------- */
function chair(flip) {
  const wood = (d, w = 13) => `<path d="${d}" stroke="#0A0D22" stroke-width="${w + 3}" opacity=".18" transform="translate(0 5)" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${C.wood}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${mix(C.wood, "#FFFFFF", 0.45)}" stroke-width="2" stroke-dasharray="7 8" fill="none"/>`;
  return `<g transform="scale(${flip ? -1 : 1} 1)">` + wood("M-104,74V176M-20,96V190M14,54V140") + patch("M-128,36L6,12L34,72L-104,100Z", C.ivory, { stitch: 7 }) + wood("M-108,88L-150,-104Q-146,-160 -96,-158Q-62,-152 -58,-118L-34,28") + wood("M-124,10L-62,-120M-146,-106L-48,-18", 9) + `</g>`;
}
function tableScene() {
  const top = 6640, bottom = 8060, edge = (t) => 150 + 262 * t, y = (t) => top + (bottom - top) * t;
  let s = "";
  const rows = [0.09, 0.25, 0.43, 0.64, 0.87];
  for (const t of rows) for (const side of [-1, 1]) s += at(600 + side * (edge(t) + 10), y(t), chair(side > 0), String(0.66 + 0.58 * t));
  s += patch("M196,8060V8190H238V8060ZM962,8060V8190H1004V8060Z", C.walnut, { stitch: 6 });
  s += patch(`M${600 - edge(0)},${top}H${600 + edge(0)}L${600 + edge(1)},${bottom}H${600 - edge(1)}Z`, C.wood, { stitch: 10, lift: 2 });
  for (const f of [-0.62, -0.3, 0.3, 0.62]) s += `<path d="M${n(600 + f * edge(0))},${top + 6}L${n(600 + f * edge(1))},${bottom - 6}" stroke="${C.walnut}" stroke-width="4" stroke-dasharray="26 7" opacity=".7"/>`;
  s += patch(`M${600 - edge(1)},${bottom}H${600 + edge(1)}V${bottom + 46}H${600 - edge(1)}Z`, C.walnut, { stitch: 8 });
  // gauze runner falling over the near end
  s += patch(`M552,${top}H648L724,${bottom}V8236q-16,14 -31,0t-31,0t-31,0t-31,0t-31,0t-31,0t-31,0t-31,0V${bottom}Z`, C.linen, { stitch: 8, lift: 0.8 });
  s += `<path d="M476,${bottom + 4}H724" stroke="${C.rose}" stroke-width="5" stroke-dasharray="3 13"/>`;
  for (const [t, dx] of CANDLES) { const k = 0.55 + 0.45 * t, x = 600 + dx * k, yy = y(t); s += patch(circle(x, yy, 30 * k, 13 * k), C.gold, { stitch: 0, lift: 0.6 }) + patch(`M${n(x - 13 * k)},${n(yy)}V${n(yy - 84 * k)}h${n(26 * k)}V${n(yy)}Z`, C.ivory, { stitch: 4, lift: 0.5 }); }
  return s;
}
const CANDLES = [[0.35, -40], [0.35, 40], [0.64, -52], [0.64, 52], [0.78, -60], [0.78, 60], [0.92, -66], [0.92, 66]]; // flames in KhayamiyaScroll.tsx sit on these
function plate() {
  return patch(circle(110, 84, 100, 62), C.gold, { stitch: 6 }) + patch(circle(110, 82, 85, 52), C.ivory, { stitch: 6, lift: 0.6 }) + `<ellipse cx="110" cy="82" rx="60" ry="35" fill="none" stroke="${C.rose}" stroke-width="3" stroke-dasharray="8 6"/>` + patch("M84,58H136L128,108H92Z", C.blush, { stitch: 4, lift: 0.5 }) + patch(petal(110, 92, 36, 15, -150), C.olive, { stitch: 0, lift: 0.3 }) + patch(petal(110, 92, 36, 15, -30), C.olive, { stitch: 0, lift: 0.3 }) + rose(110, 80, 17, C.deepRose);
}
function centrepiece() {
  let s = patch("M138,560H222L236,590H124Z", C.gold, { stitch: 5 }) + patch("M170,330H190L196,566H164Z", C.gold, { stitch: 5 }) + patch(circle(180, 330, 66, 17), C.gold, { stitch: 4 });
  for (let i = 0; i < 26; i++) { const a = i * 137.5, q = Math.sqrt((i + 1) / 26); const [x, y] = polar(180, 190, 96 * q, a); s += patch(petal(x, y, 88, 32, a + between(-20, 20)), LEAF[i % 4], { stitch: 3, lift: 0.5 }); }
  for (const [dx, l] of [[-88, 120], [-52, 90], [62, 100], [94, 130]]) for (let q = 0; q < 4; q++) s += patch(petal(180 + dx, 270 + (q * l) / 4, 42, 20, q % 2 ? 60 : 120), q % 2 ? C.olive : C.sage, { stitch: 0, lift: 0.3 });
  for (const [x, y, r, c] of [[110, 130, 42, 1], [250, 134, 42, 0], [180, 92, 44, 2], [92, 206, 40, 0], [268, 212, 40, 1], [140, 262, 40, 3], [224, 266, 40, 2], [180, 180, 54, 0], [180, 262, 30, 1], [130, 188, 30, 2], [232, 180, 30, 3]]) s += rose(x, y, r, BLOOM[c], x);
  return s + [[146, 104], [220, 100], [80, 166], [284, 166], [182, 226]].map(([x, y]) => blossom(x, y, 18)).join("");
}
const flame = () => `<circle cx="60" cy="64" r="56" fill="#FFD98A" opacity=".16"/><circle cx="60" cy="66" r="36" fill="#FFD98A" opacity=".25"/>` + `<path d="${petal(60, 100, 76, 40, -90)}" fill="#F7A93B"/><path d="${petal(60, 98, 46, 24, -90)}" fill="#FFF1B8"/>`;
/** A candle floating in an open flower. */
const floating = () => `<ellipse cx="110" cy="128" rx="92" ry="20" fill="#FFE3A0" opacity=".35"/>` + [170, 10, 200, -20, 225, -45].map((a, i) => patch(petal(110, 118, i < 2 ? 100 : 88, 44, a), i % 2 ? C.rose : C.blush, { stitch: 5, gap: 10, lift: 0.6 })).join("") + patch("M95,62H125V112H95Z", C.ivory, { stitch: 4 }) + [-120, -60, -90].map((a, i) => patch(petal(110, 124, 48, 34, a + (i - 1) * 26), C.ivory, { stitch: 4, lift: 0.4 })).join("");

function chandelier() {
  let s = `<path d="M300,0V120" stroke="${C.gold}" stroke-width="9" stroke-dasharray="14 5"/>`;
  const drop = (x, y, r) => `<path d="M${n(x)},${n(y - r * 1.5)}L${n(x + r * 0.7)},${n(y)}L${n(x)},${n(y + r)}L${n(x - r * 0.7)},${n(y)}Z" fill="#E4F1F6" stroke="#9CC2D2" stroke-width="2"/>`;
  const strand = (x0, y0, x1, y1, sag, k) => Array.from({ length: k + 1 }, (_, i) => { const [x, y] = swag(x0, y0, x1, y1, sag)(i / k); return `<circle cx="${n(x)}" cy="${n(y)}" r="6.500" fill="${i % 2 ? "#CFE4EC" : "#FFFFFF"}" stroke="#9CC2D2" stroke-width="1.500"/>`; }).join("");
  s += patch("M262,118H338L326,150H274Z", C.gold, { stitch: 5 });
  for (const x of [80, 190, 410, 520]) s += strand(300, 146, x, 330, 34, 15);
  for (const x of [60, 180, 420, 540]) { s += `<path d="M300,384Q${x},440 ${x},338" stroke="${C.gold}" stroke-width="12" fill="none"/>`; }
  s += patch("M280,150H320L334,250L312,372H288L266,250Z", C.gold, { stitch: 6 }) + patch(circle(300, 392, 42, 30), C.gold, { stitch: 5 });
  for (const [a, b] of [[60, 180], [180, 300], [300, 420], [420, 540]]) s += strand(a, 348, b, 348, 70, 11);
  for (const x of [60, 180, 300, 420, 540]) { if (x !== 300) s += patch(`M${x - 26},334H${x + 26}L${x + 14},352H${x - 14}Z`, C.gold, { stitch: 3 }) + patch(`M${x - 9},270H${x + 9}V334H${x - 9}Z`, C.ivory, { stitch: 3, lift: 0.4 }) + `<circle cx="${x}" cy="244" r="34" fill="#FFD98A" opacity=".3"/><path d="${petal(x, 272, 50, 24, -90)}" fill="#F7A93B"/><path d="${petal(x, 270, 30, 14, -90)}" fill="#FFF1B8"/>`; s += drop(x, x === 300 ? 452 : 384, 18); }
  for (const x of [120, 240, 360, 480]) s += drop(x, 442, 15);
  return s + drop(300, 494, 24);
}

/* ---------- the pyramids and the Nile ---------- */
function pyramid(x, base, w, h) {
  const apex = [x, base - h], split = x + w * 0.16;
  let s = patch(poly([apex, [x + w / 2, base], [split, base + 4], [x - w / 2, base]]), "#C58F74", { stitch: 0, lift: 1.6 }) + patch(poly([apex, [split, base], [x - w / 2, base]]), "#F0CDA0", { stitch: 9 }) + patch(poly([apex, [x + w / 2, base], [split, base]]), "#CF9C80", { stitch: 9, lift: 0 });
  for (let i = 1; i < h / 46; i++) { const f = (i * 46) / h, y = base - h + i * 46; s += `<path d="M${n(x - (w / 2) * f + 8)},${n(y)}L${n(x + (split - x) * f)},${n(y + 3)}" stroke="#D3A274" stroke-width="4" stroke-dasharray="26 7"/><path d="M${n(x + (split - x) * f)},${n(y + 3)}L${n(x + (w / 2) * f - 8)},${n(y)}" stroke="#A8745C" stroke-width="4" stroke-dasharray="18 7"/>`; }
  return s;
}
const clouds = (y, k, h, col, to) => patch(`M0,${y}${Array.from({ length: k }, () => `a${n(W / k / 2)},${h} 0 0 1 ${n(W / k)},0`).join("")}V${to}H0Z`, col, { stitch: 9 });

/* ---------- the long scroll, as blocks tagged with the height range they cover ---------- */
function scroll() {
  const out = [], add = (y0, y1, s) => out.push([y0, y1, s]), rect = (y0, y1, c) => add(y0, y1, `<rect y="${y0 - 40}" width="${W}" height="${y1 - y0 + 40}" fill="${c}"/>`);

  // 1. the names, in a draped room
  rect(0, 2320, C.blush); add(0, 2320, sprigs(640, 2240, mix(C.blush, C.rose, 0.32)));
  for (const f of [0, 1]) {
    const m = (d) => (f ? `<g transform="translate(1200 0) scale(-1 1)">${d}</g>` : d);
    add(0, 1700, m(patch("M0,0H250C262,300 190,640 96,860C84,1100 120,1400 150,1650H0Z", C.ivory, { stitch: 10, lift: 1.6 }) + ["M60,0C80,320 70,620 50,850", "M130,0C150,320 110,640 74,856", "M196,0C214,300 150,640 88,858", "M50,900C40,1150 50,1400 56,1640", "M74,900C76,1150 96,1400 108,1640"].map((d) => `<path d="${d}" fill="none" stroke="${C.rose}" stroke-width="5" opacity=".45" stroke-dasharray="20 8"/>`).join("")));
    add(700, 1000, m(garland(line([[-10, 850], [130, 880]]), 5, 38)));
  }
  add(0, 420, patch("M-10,-10H610V60C520,270 120,290 -10,120Z", C.ivory, { stitch: 10, lift: 1.5 }) + patch("M590,-10H1210V120C1080,290 680,270 590,60Z", C.ivory, { stitch: 10, lift: 1.5 }) + [40, 80, 120].map((o) => `<path d="M0,${o - 20}C140,${o + 130} 480,${o + 110} 596,${o - 70}M1200,${o - 20}C1060,${o + 130} 720,${o + 110} 604,${o - 70}" fill="none" stroke="${C.rose}" stroke-width="5" opacity=".45" stroke-dasharray="20 8"/>`).join(""));
  add(0, 460, garland(swag(-20, 130, 590, 40, 118), 15, 40) + garland(swag(1220, 130, 610, 40, 118), 15, 40));
  add(620, 1960, wreath(600, 1290, 385, 520));

  // 2. the ceremony, under an arch of flowers
  add(2180, 4060, clouds(2300, 6, 60, C.mist, 4040)); add(2300, 3700, sprigs(2420, 3560, mix(C.mist, C.sage, 0.45)));
  add(2400, 3760, patch("M176,3720V2960A424,424 0 0 1 1024,2960V3720Z", C.sage, { stitch: 11, lift: 1.4 }) + patch("M216,3720V2966A384,384 0 0 1 984,2966V3720Z", mix(C.sage, C.deep, 0.22), { stitch: 9, lift: 0 }) + patch("M984,2966A384,384 0 0 0 216,2966C300,3060 420,2960 470,2640C520,2740 680,2740 730,2640C780,2960 900,3060 984,2966Z", C.ivory, { stitch: 9 }));
  add(3560, 4040, patch("M0,3650Q600,3600 1200,3650V4040H0Z", C.olive, { stitch: 10 }) + patch("M330,3636Q600,3616 870,3636L1010,4040H190Z", C.ivory, { stitch: 10 }));
  { let p = ""; for (let i = 0; i < 46; i++) { const y = between(3730, 3950), w = 200 + (y - 3640) * 0.4; p += patch(petal(600 + between(-w, w), y, 30, 20, between(0, 360)), i % 3 ? C.rose : C.blush, { stitch: 0, lift: 0.4 }); } add(3680, 4000, p); }
  const arch = (t) => t < 0.27 ? [196, 3700 - (t / 0.27) * 740] : t > 0.73 ? [1004, 2960 + ((t - 0.73) / 0.27) * 740] : polar(600, 2960, 404, 180 + ((t - 0.27) / 0.46) * 180);
  add(2380, 3860, garland(arch, 48, 56));

  // 3. the date: an arched window among lilies and wisteria, deliberately unlike the rose wreath of the names
  add(3900, 5560, clouds(3990, 8, 44, "#BFCBE3", 5520)); add(4040, 5500, sprigs(4120, 5460, "#AEBCDA"));
  const pane = (o) => `M${250 - o},${5350 + o}V${4500 - o * 0.4}C${250 - o},${4290 - o} 440,${4250 - o} 600,${4110 - o * 1.3}C760,${4250 - o} ${950 + o},${4290 - o} ${950 + o},${4500 - o * 0.4}V${5350 + o}Z`;
  add(4040, 5420, patch(pane(44), C.ivory, { stitch: 11, lift: 1.4 }) + patch(pane(24), C.gold, { stitch: 9, lift: 0.5 }) + patch(pane(4), "#5E6FA3", { stitch: 8, lift: 0.4 }) + patch(pane(-14), C.ivory, { stitch: 10, lift: 0.4 }));
  add(4000, 4800, garland(swag(-20, 4076, 420, 4066, 26), 8, 30, { blooms: ["#A9A2D2", C.ivory] }) + garland(swag(1220, 4076, 780, 4066, 26), 8, 30, { blooms: ["#A9A2D2", C.ivory] }));
  for (const [x, y, k] of [[40, 4100, 17], [128, 4110, 12], [210, 4106, 15], [296, 4096, 8], [372, 4084, 5]]) add(4040, 4640, wisteria(x, y, k) + wisteria(W - x, y, k));
  for (const f of [0, 1]) add(4820, 5540, (f ? `<g transform="translate(1200 0) scale(-1 1)">` : "<g>") + [[20, 5530, 420, -14, C.deep], [110, 5530, 470, 4, C.olive], [230, 5530, 380, 22, C.deep], [320, 5530, 260, 38, C.sage], [170, 5530, 330, -8, C.sage]].map((q) => blade(...q)).join("") + lily(120, 5520, 420, -10, 0.95) + lily(170, 5520, 300, 10, 1.05) + lily(70, 5520, 230, -14, 0.9) + lily(230, 5520, 170, 24, 0.95) + "</g>");

  // 4. the violinist and the cake, then the long table
  add(5380, 6480, clouds(5500, 6, 50, C.mist, 6460));
  for (const x of [40, 340, 640, 940]) add(5640, 6320, patch(`M${x},6290V5850A110,110 0 0 1 ${x + 220},5850V6290Z`, mix(C.mist, C.ivory, 0.55), { stitch: 8, lift: 0.5 }));
  add(5440, 5760, lights(swag(-20, 5560, 600, 5540, 90), 9) + lights(swag(600, 5540, 1220, 5560, 90), 9));
  add(6280, 8440, patch("M0,6330H1200V8420H0Z", "#EBD5C8", { stitch: 9 }));
  { let p = ""; for (let i = 0; i < 9; i++) p += `<path d="M${600 + (i - 4) * 90},6340L${600 + (i - 4) * 330},8420" stroke="#D9B9A8" stroke-width="4" stroke-dasharray="30 10"/>`; add(6320, 8440, p); }
  add(5880, 6520, patch(`M690,6330H1050L1070,6500H670Z`, C.ivory, { stitch: 8 }) + patch(valance(676, 1064, 6322, 6350, 9), C.blush, { stitch: 6 }) + at(870, 6326, cake(), ".98"));
  add(6400, 8300, tableScene());

  // 5. evening over Giza
  add(8260, 9960, clouds(8380, 7, 56, C.dusk, 9940));
  { let p = ""; for (let i = 0; i < 100; i++) { const x = between(20, 1180), y = between(8500, 9700); if (Math.abs(x - 600) < 460 && y > 8720 && y < 9860) continue; p += rnd() > 0.8 ? `<path d="${star(x, y, between(13, 20), 4, 0.32)}" fill="#FFE9B0"/>` : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(between(2, 4.500))}" fill="${C.ivory}" opacity=".8"/>`; } add(8480, 9720, p); }
  add(9200, 10620, clouds(9330, 6, 54, "#565C92", 10600)); add(9700, 10620, clouds(9900, 7, 50, "#A0789F", 10600)); add(9900, 10620, clouds(10050, 6, 46, "#E3A6A6", 10600)); add(10100, 10620, clouds(10240, 8, 38, "#F9D9C4", 10600));
  add(9800, 10620, pyramid(210, 10540, 520, 380) + pyramid(1030, 10540, 420, 300) + pyramid(640, 10550, 760, 560));
  add(8400, 8900, lights(swag(-20, 8520, 1220, 8520, 150), 15));
  add(8240, 8560, garland(swag(-20, 8370, 1220, 8370, 26), 24, 48));
  for (const x of [22, 1178]) add(8380, 10640, garland(line([[x, 8400], [x + (x < 600 ? 34 : -34), 9000], [x, 9700], [x + (x < 600 ? 26 : -26), 10500]]), 44, 42));
  // the Nile
  for (let r = 0; r < 20; r++) {
    const y = 10570 + r * 90, off = r % 2 ? -80 : 0; let p = "";
    for (let i = 0; i < 9; i++) { const x = off + i * 160, col = [mix(C.blue, C.dusk, 0.35), C.blue, mix(C.blue, "#E3A6A6", 0.4), mix(C.blue, C.dusk, 0.6)][(r * 3 + i * 2 + (i >> 1)) % 4]; p += patch(`M${x - 80},${y + 110}V${y}A80,60 0 0 1 ${x + 80},${y}V${y + 110}Z`, col, { stitch: 6, gap: 13, lift: 0.6 }) + `<path d="M${x - 46},${y + 12}A46,33 0 0 1 ${x + 46},${y + 12}" fill="none" stroke="${mix(col, "#FFFFFF", 0.5)}" stroke-width="5" stroke-dasharray="13 9" stroke-linecap="round"/>`; }
    add(y - 80, y + 120, p);
  }
  add(10380, 10720, garland(line([[-20, 10560], [170, 10590]]), 7, 50) + garland(line([[1220, 10560], [1030, 10590]]), 7, 50));
  // 6. the bank, with an envelope waiting for the guests' notes
  add(12080, 12860, clouds(12170, 7, 50, C.olive, 12860) + clouds(12280, 6, 54, C.linen, 12860));
  add(12160, 12420, garland(swag(-20, 12270, 1220, 12270, 34), 24, 46));
  add(12380, 12760, patch("M430,12500L600,12390L770,12500V12710H430Z", mix(C.rose, C.ivory, 0.25), { stitch: 8, lift: 1.4 }) + patch("M462,12420H738V12650H462Z", C.ivory, { stitch: 8, lift: 0.7 }) + [12462, 12490, 12518].map((y, i) => `<path d="M${500},${y}H${700 - i * 34}" stroke="${C.rose}" stroke-width="5" stroke-dasharray="15 7"/>`).join("") + patch("M430,12500L600,12620L430,12710ZM770,12500L600,12620L770,12710Z", C.blush, { stitch: 7, lift: 0.6 }) + patch("M430,12710L600,12590L770,12710Z", mix(C.blush, C.ivory, 0.4), { stitch: 8, lift: 0.8 }) + patch(heart(600, 12622, 34), C.deepRose, { stitch: 6, gap: 10 }));
  return out;
}
/** Left half of the closed drapes; the page mirrors it for the right half. */
function flap() {
  let s = `<rect width="600" height="2600" fill="${C.ivory}"/><defs><linearGradient id="fold"><stop offset="0" stop-color="#B98A8A" stop-opacity=".34"/><stop offset=".35" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#D9A9A6" stop-opacity=".1"/></linearGradient></defs>`;
  for (let i = 0; i < 5; i++) s += `<rect x="${i * 120}" width="120" height="2600" fill="url(#fold)"/><path d="M${i * 120 + 2},0V2600" stroke="${C.rose}" stroke-width="3" stroke-dasharray="16 9" opacity=".55"/>`;
  for (let i = 0; i < 5; i++) for (let y = 380 + (i % 2) * 130; y < 2560; y += 260) s += [[-140, 58], [-40, 58], [140, 46], [40, 46]].map(([a, l]) => patch(petal(60 + i * 120, y + 10, l, 22, a), a < 0 ? C.olive : C.sage, { stitch: 3, lift: 0.4 })).join("") + rose(60 + i * 120, y, 30, BLOOM[[0, 2, 3][(i + (y > 1000 ? 1 : 0)) % 3]]);
  return s + garland(swag(-30, 60, 640, 60, 150), 15, 50);
}
const tile = (c = mix(C.sage, C.mist, 0.35), mark = mix(c, C.olive, 0.42)) => {
  return `<rect width="480" height="480" fill="${c}"/>` + [[120, 120], [360, 120], [0, 312], [240, 312], [480, 312]].map(([x, y]) => sprig(x, y, 1.7, mark)).join(""); };

/* ---------- cloth texture and output ---------- */
/** Hand-cut wobble, then a plain weave with uneven threads multiplied into the colour. */
async function cloth(body, w, h, { wobble = 5, top = 0, bleed = false } = {}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 ${top} ${w} ${h}"><filter id="cut" x="0" y="${top}" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${wobble}" xChannelSelector="R" yChannelSelector="G"/></filter><g filter="url(#cut)">${body}</g></svg>`;
  const { data } = await sharp(Buffer.from(svg), { unlimited: true, limitInputPixels: false }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // bleed: the wobble pulls empty pixels in at the borders of opaque art; fill them from just inside
  if (bleed) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (x === 8 && y >= 8 && y < h - 8) x = w - 8;
    const i = (y * w + x) * 4, j = (Math.min(Math.max(y, 8), h - 9) * w + Math.min(Math.max(x, 8), w - 9)) * 4;
    if (data[i + 3] < 255) data.copyWithin(i, j, j + 4);
  }
  const slub = (len) => { let v = 0; return Float32Array.from({ length: len }, () => (v = v * 0.55 + (rnd() - 0.5) * 0.045)); };
  const cols = slub(w), rows = slub(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, over = ((x >> 2) + (y >> 2)) & 1;
    const m = 1 + (over ? cols[x] + 0.022 : rows[y] - 0.022) + 0.018 * Math.sin(x / 61 + Math.sin(y / 97) * 2) * Math.cos(y / 83);
    for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, data[i + c] * m));
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 }, limitInputPixels: false });
}
const save = async (img, name, q = 80) => { const i = await img.webp({ quality: q, alphaQuality: 90, effort: 5 }).toFile(new URL(name, OUT).pathname.replace(/^\/(\w:)/, "$1")); console.log(name, `${i.width}x${i.height}`, `${Math.round(i.size / 1024)}KB`); };

const only = process.argv.slice(2);
const wants = (name) => !only.length || only.some((o) => name.startsWith(o));
const M = 24, S = H / SLABS; // slabs overlap by M so the wobble never shows a seam
const art = scroll();
const slab = (i, h = S) => async () => {
  const y0 = i * S - M, y1 = i * S + h + M;
  const body = art.filter(([a, b]) => b >= y0 && a <= y1).map((b) => b[2]).join("");
  return sharp(await (await cloth(body, W, h + 2 * M, { top: y0, bleed: true })).extract({ left: 0, top: M, width: W, height: h }).removeAlpha().png().toBuffer());
};
const jobs = {
  ...Object.fromEntries(Array.from({ length: SLABS }, (_, i) => [`scroll-${i + 1}.webp`, slab(i)])),
  "notes-top.webp": slab(SLABS, 780),
  "notes-end.webp": () => cloth(garland(swag(-20, 70, 1220, 70, 30), 24, 44), W, 190),
  "notes-tile.webp": async () => (await cloth(tile(C.linen, mix(C.linen, C.rose, 0.24)), 480, 480, { wobble: 0 })).removeAlpha(),
  "bud.webp": () => cloth([-150, -30, 100].map((a, i) => patch(petal(60, 60, 58, 28, a), LEAF[i], { stitch: 3, lift: 0.5 })).join("") + rose(60, 58, 32, C.rose), 120, 120, { wobble: 3 }),
  "couple.webp": () => cloth(couple(), 800, 900),
  "violinist.webp": () => cloth(at(270, 878, violinist()), 580, 900),
  "violinist-bow.webp": () => cloth(at(270, 878, bowArm()), 580, 900),
  "note-1.webp": () => cloth(note(false), 120, 150),
  "note-2.webp": () => cloth(note(true), 120, 150),
  "pigeon.webp": () => cloth(at(240, 330, pigeon()), 540, 350),
  "dove.webp": () => cloth(at(250, 250, doveBody()), 580, 350),
  "dove-wing.webp": () => cloth(at(250, 250, doveWing()), 580, 350),
  "songbird.webp": () => cloth(at(10, 10, songbird()), 430, 290),
  "canary.webp": () => cloth(at(10, 10, songbird("#EDBE62", "#FFF1CF", "#A9A2D2", "#8E86BF")), 430, 290),
  "plate.webp": () => cloth(plate(), 220, 160, { wobble: 3 }),
  "centrepiece.webp": () => cloth(centrepiece(), 360, 600),
  "flame.webp": () => cloth(flame(), 120, 120, { wobble: 0 }),
  "floating.webp": () => cloth(floating(), 220, 160, { wobble: 3 }),
  "chandelier.webp": () => cloth(chandelier(), 600, 540, { wobble: 3 }),
  "rings.webp": () => cloth(rings(), 420, 300, { wobble: 3 }),
  "boat.webp": () => cloth(boat(), 840, 850),
  "flap.webp": async () => (await cloth(flap(), 600, 2600, { bleed: true })).removeAlpha(),
  "seal.webp": () => cloth(wreath(400, 400, 252, 252), 800, 800),
  "tile.webp": async () => (await cloth(tile(), 480, 480, { wobble: 0 })).removeAlpha(),
};
await mkdir(OUT, { recursive: true });
await Promise.all(Object.entries(jobs).filter(([name]) => wants(name)).map(async ([name, draw]) => save(await draw(), name, /scroll|flap|tile|notes-top/.test(name) ? 74 : 80)));
