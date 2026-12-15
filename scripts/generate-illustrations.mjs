/**
 * モック店舗用のイラスト（SVG）を生成するスクリプト
 *
 * 架空の店舗に実在店舗の写真を使うと誤解を招くため、
 * ジャンルごとの雰囲気を伝える「イラスト」をコードで生成しています。
 *
 * 実行方法：node scripts/generate-illustrations.mjs
 * 出力先　：public/images/mock/*.svg と public/images/hero.svg
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "images", "mock");
mkdirSync(outDir, { recursive: true });

const W = 800;
const H = 600;

/** 共通の枠：背景・床・やわらかな光 */
function frame({ bg, floor, glow = "#ffffff", glowOpacity = 0.12 }, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <radialGradient id="glow" cx="50%" cy="32%" r="60%">
      <stop offset="0%" stop-color="${glow}" stop-opacity="${glowOpacity}"/>
      <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${bg}"/>
  <rect y="430" width="${W}" height="170" fill="${floor}"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
${body}
</svg>
`;
}

const line = (color, w = 2) => `fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

/** 天井から下がるペンダントライト */
function pendant(x, y, color, light, size = 34) {
  return `  <line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="${color}" stroke-width="1.5"/>
  <path d="M${x - size} ${y + size * 0.8} Q${x} ${y - size * 0.4} ${x + size} ${y + size * 0.8} Z" fill="${color}"/>
  <ellipse cx="${x}" cy="${y + size * 0.85}" rx="${size * 0.55}" ry="${size * 0.18}" fill="${light}" opacity="0.9"/>
  <ellipse cx="${x}" cy="${y + size * 2.6}" rx="${size * 2.6}" ry="${size * 1.6}" fill="${light}" opacity="0.08"/>`;
}

const scenes = {
  // 高級和食：障子窓・ローテーブル・器・枝もの
  washoku: frame(
    { bg: "#2f3a33", floor: "#263029", glow: "#f3e3c3", glowOpacity: 0.18 },
    `  <rect x="250" y="70" width="300" height="250" fill="#efe3c9" opacity="0.92"/>
  <g stroke="#2f3a33" stroke-width="4">
    ${[310, 370, 430, 490].map((x) => `<line x1="${x}" y1="70" x2="${x}" y2="320"/>`).join("")}
    ${[132, 195, 258].map((y) => `<line x1="250" y1="${y}" x2="550" y2="${y}"/>`).join("")}
  </g>
  <rect x="244" y="64" width="312" height="262" ${line("#b59a72", 4)}/>
  <path d="M130 120 C160 160 150 230 170 300" ${line("#b59a72", 2)}/>
  <path d="M150 170 c20 -12 34 -6 40 4 M160 230 c-18 -10 -32 -4 -36 8" ${line("#b59a72", 2)}/>
  <path d="M150 300 h40 l-8 60 h-24 z" fill="#1f2722" stroke="#b59a72" stroke-width="2"/>
  <rect x="200" y="400" width="400" height="22" rx="3" fill="#4a3a2c"/>
  <rect x="220" y="422" width="14" height="60" fill="#3a2e23"/><rect x="566" y="422" width="14" height="60" fill="#3a2e23"/>
  <ellipse cx="350" cy="392" rx="52" ry="12" fill="#e9e1d1"/>
  <path d="M310 380 q40 28 80 0" fill="#d7c9ae"/>
  <ellipse cx="460" cy="394" rx="30" ry="9" fill="#1d1d1a" stroke="#b59a72" stroke-width="2"/>
  <line x1="510" y1="398" x2="575" y2="386" stroke="#e9e1d1" stroke-width="3" stroke-linecap="round"/>
  <line x1="512" y1="404" x2="577" y2="392" stroke="#e9e1d1" stroke-width="3" stroke-linecap="round"/>`,
  ),

  // 創作フレンチ：アーチ窓・白いクロス・ワイングラス・クロッシュ
  french: frame(
    { bg: "#ece6da", floor: "#ddd4c4", glow: "#ffffff", glowOpacity: 0.5 },
    `  <path d="M300 330 V150 a100 100 0 0 1 200 0 V330 Z" fill="#f8f4ec" stroke="#b59a72" stroke-width="3"/>
  <line x1="400" y1="52" x2="400" y2="330" stroke="#b59a72" stroke-width="2"/>
  <line x1="300" y1="200" x2="500" y2="200" stroke="#b59a72" stroke-width="2"/>
  <path d="M140 330 C150 270 180 250 200 240 C190 270 196 300 180 330" fill="#7f9284" opacity="0.7"/>
  <rect x="150" y="330" width="40" height="40" fill="#c7b79c"/>
  <path d="M150 430 h500 l-30 -40 h-440 z" fill="#ffffff" stroke="#d8cfbf" stroke-width="2"/>
  <path d="M180 390 h440" stroke="#e7e0d3" stroke-width="2"/>
  <ellipse cx="400" cy="384" rx="70" ry="14" fill="#ffffff" stroke="#cfc4b0" stroke-width="2"/>
  <path d="M345 380 a55 48 0 0 1 110 0 z" fill="#f3efe7" stroke="#b59a72" stroke-width="2.5"/>
  <circle cx="400" cy="328" r="6" fill="#b59a72"/>
  <path d="M520 300 q0 40 22 48 q22 -8 22 -48 z" fill="#f6f1e8" stroke="#8b7a60" stroke-width="2"/>
  <path d="M522 322 q20 12 40 0 v4 q-2 18 -20 22 q-18 -4 -20 -22z" fill="#7d2f37" opacity="0.85"/>
  <line x1="542" y1="348" x2="542" y2="384" stroke="#8b7a60" stroke-width="2"/>
  <line x1="526" y1="386" x2="558" y2="386" stroke="#8b7a60" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="270" y1="360" x2="270" y2="388" stroke="#b59a72" stroke-width="3" stroke-linecap="round"/>
  <path d="M270 344 q-6 10 0 16 q6 -6 0 -16z" fill="#f2c46b"/>`,
  ),

  // イタリアン：テラコッタの壁・パスタ皿・ボトル・オリーブ
  italian: frame(
    { bg: "#c98f6b", floor: "#8e5d42", glow: "#ffe9c9", glowOpacity: 0.35 },
    `  <rect y="430" width="800" height="170" fill="#8e5d42"/>
  <rect x="90" y="80" width="190" height="230" rx="4" fill="#f4e3c8"/>
  <path d="M90 80 h190 v40 h-190z" fill="#33443b"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${90 + i * 32} 120 q16 18 32 0" fill="#33443b"/>`).join("")}
  <path d="M520 90 C560 140 600 150 660 160" ${line("#4f5f3c", 3)}/>
  ${[[560, 128], [590, 146], [622, 154], [645, 150]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="6" fill="#6f7d4c" transform="rotate(-20 ${x} ${y})"/>`).join("")}
  <circle cx="604" cy="170" r="6" fill="#2f3a2a"/><circle cx="574" cy="160" r="5" fill="#2f3a2a"/>
  <rect x="120" y="398" width="560" height="26" rx="3" fill="#f6efe2"/>
  <path d="M120 404 h560" stroke="#c94f3d" stroke-width="3" stroke-dasharray="14 10"/>
  <ellipse cx="380" cy="392" rx="90" ry="18" fill="#fbf7ef" stroke="#d9cbb3" stroke-width="2"/>
  <path d="M320 388 q20 -26 60 -24 q44 2 60 24 q-60 12 -120 0z" fill="#e8c27b"/>
  <path d="M336 384 q18 -14 40 -12 M360 380 q18 -16 44 -10 M352 372 q30 -8 56 6" ${line("#d1a35a", 2)}/>
  <circle cx="372" cy="376" r="6" fill="#c0392b"/><circle cx="396" cy="372" r="5" fill="#c0392b"/>
  <path d="M556 260 h24 v40 q14 10 14 30 v62 h-52 v-62 q0 -20 14 -30z" fill="#2f4a34"/>
  <rect x="548" y="330" width="44" height="30" fill="#f4e3c8"/>
  <path d="M230 340 q0 30 18 38 q18 -8 18 -38z" fill="#f8efe2" stroke="#7a5a45" stroke-width="2"/>
  <line x1="248" y1="378" x2="248" y2="396" stroke="#7a5a45" stroke-width="2"/>`,
  ),

  // ホテルレストラン：大きな窓から見える夜景・シャンデリア
  hotel: frame(
    { bg: "#1f2a33", floor: "#1a222a", glow: "#f6d9a6", glowOpacity: 0.14 },
    `  <rect x="80" y="60" width="640" height="300" fill="#16202a" stroke="#b59a72" stroke-width="3"/>
  <line x1="293" y1="60" x2="293" y2="360" stroke="#b59a72" stroke-width="2"/>
  <line x1="507" y1="60" x2="507" y2="360" stroke="#b59a72" stroke-width="2"/>
  <path d="M80 300 h40 v-60 h30 v40 h26 v-90 h34 v70 h22 v-40 h30 v80 h28 v-120 h36 v100 h24 v-50 h40 v70 h30 v-90 h26 v60 h40 v-40 h30 v80 h36 v-110 h30 v90 h26 v-50 h30 v60 h17 v60 h-640z" fill="#0e151c"/>
  ${Array.from({ length: 70 }, (_, i) => {
    const x = 90 + ((i * 97) % 620);
    const y = 220 + ((i * 53) % 130);
    return `<rect x="${x}" y="${y}" width="3" height="3" fill="#f3d38f" opacity="${0.4 + ((i * 7) % 6) / 10}"/>`;
  }).join("")}
  <circle cx="620" cy="110" r="18" fill="#efe3c4" opacity="0.9"/>
  <line x1="400" y1="0" x2="400" y2="40" stroke="#b59a72" stroke-width="2"/>
  <path d="M340 60 q60 40 120 0" ${line("#d9bf8f", 2)}/>
  ${[350, 375, 400, 425, 450].map((x) => `<line x1="${x}" y1="64" x2="${x}" y2="82" stroke="#d9bf8f" stroke-width="2"/><circle cx="${x}" cy="86" r="4" fill="#f6dca8"/>`).join("")}
  <path d="M180 430 h440 l-24 -36 h-392z" fill="#f4efe6"/>
  <ellipse cx="330" cy="390" rx="46" ry="10" fill="#ffffff" stroke="#cfc4b0" stroke-width="2"/>
  <ellipse cx="470" cy="390" rx="46" ry="10" fill="#ffffff" stroke="#cfc4b0" stroke-width="2"/>
  <path d="M396 340 q0 30 14 36 q14 -6 14 -36z" fill="none" stroke="#d9bf8f" stroke-width="2"/>
  <line x1="410" y1="376" x2="410" y2="392" stroke="#d9bf8f" stroke-width="2"/>`,
  ),

  // 個室居酒屋：のれん・提灯・徳利とお猪口
  izakaya: frame(
    { bg: "#3a2a22", floor: "#2c201a", glow: "#f2b866", glowOpacity: 0.22 },
    `  <rect x="140" y="60" width="520" height="40" fill="#1f1712"/>
  ${[0, 1, 2, 3].map((i) => `<rect x="${170 + i * 118}" y="100" width="108" height="150" fill="#33443b"/>`).join("")}
  <path d="M170 100 h462" stroke="#b59a72" stroke-width="2"/>
  <circle cx="400" cy="170" r="30" fill="none" stroke="#efe6d6" stroke-width="3"/>
  ${[110, 690].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="120" stroke="#1f1712" stroke-width="2"/>
  <ellipse cx="${x}" cy="170" rx="36" ry="50" fill="#d9763f"/>
  <ellipse cx="${x}" cy="170" rx="36" ry="50" fill="none" stroke="#8c3f21" stroke-width="2"/>
  ${[140, 156, 172, 188, 204].map((y) => `<line x1="${x - 34}" y1="${y}" x2="${x + 34}" y2="${y}" stroke="#b85a2e" stroke-width="1.5" opacity="0.7"/>`).join("")}
  <rect x="${x - 18}" y="118" width="36" height="6" fill="#1f1712"/><rect x="${x - 18}" y="218" width="36" height="6" fill="#1f1712"/>
  <ellipse cx="${x}" cy="300" rx="120" ry="80" fill="#f2b866" opacity="0.06"/>`).join("")}
  <rect x="150" y="380" width="500" height="40" rx="3" fill="#6b4a33"/>
  <path d="M360 300 q-16 20 -16 50 q0 26 22 30 h28 q22 -4 22 -30 q0 -30 -16 -50 z" fill="#efe6d6" stroke="#b59a72" stroke-width="2"/>
  <rect x="368" y="290" width="34" height="12" rx="3" fill="#efe6d6" stroke="#b59a72" stroke-width="2"/>
  <path d="M440 358 h34 l-5 22 h-24z" fill="#efe6d6" stroke="#b59a72" stroke-width="2"/>
  <ellipse cx="260" cy="378" rx="44" ry="9" fill="#2a1e16"/>
  <path d="M232 372 q28 -18 56 0" fill="#9cb37f"/>`,
  ),

  // ビストロ：黒板・ペンダントライト・ボトル・ビストロチェア
  bistro: frame(
    { bg: "#e6dccb", floor: "#c9b89c", glow: "#fff2d6", glowOpacity: 0.5 },
    `  <rect y="300" width="800" height="130" fill="#33443b"/>
  <rect x="460" y="90" width="210" height="150" rx="3" fill="#2d302b" stroke="#8b6f4e" stroke-width="8"/>
  <path d="M490 130 h70 M490 160 h120 M490 190 h90 M490 214 h50" ${line("#e8e2d4", 2)}/>
  <path d="M600 124 q10 -10 20 0 q-10 10 -20 0z" fill="#e8e2d4"/>
${pendant(230, 120, "#33443b", "#ffe6b0")}
${pendant(380, 90, "#33443b", "#ffe6b0", 28)}
  <ellipse cx="300" cy="400" rx="150" ry="14" fill="#8b6f4e"/>
  <line x1="300" y1="410" x2="300" y2="520" stroke="#5a4633" stroke-width="6"/>
  <line x1="250" y1="530" x2="350" y2="530" stroke="#5a4633" stroke-width="6" stroke-linecap="round"/>
  <path d="M520 360 v-60 a30 30 0 0 1 60 0 v60" ${line("#5a4633", 5)}/>
  <ellipse cx="550" cy="380" rx="44" ry="10" fill="#5a4633"/>
  <path d="M514 384 l-14 130 M586 384 l14 130 M530 388 l-6 120 M570 388 l6 120" ${line("#5a4633", 4)}/>
  <path d="M250 330 h18 v24 q10 8 10 22 v20 h-38 v-20 q0 -14 10 -22z" fill="#5b1f2a"/>
  <path d="M310 360 q0 26 14 30 q14 -4 14 -30z" fill="#f6f1e8" stroke="#8b7a60" stroke-width="2"/>
  <ellipse cx="370" cy="394" rx="28" ry="7" fill="#f7f3ec" stroke="#cfc4b0" stroke-width="1.5"/>`,
  ),

  // カフェ：窓辺の植物・コーヒーカップと湯気・焼き菓子
  cafe: frame(
    { bg: "#f1ebe0", floor: "#ddd1bd", glow: "#ffffff", glowOpacity: 0.6 },
    `  <rect x="120" y="60" width="360" height="280" fill="#dfe6dc" stroke="#b59a72" stroke-width="3"/>
  <line x1="300" y1="60" x2="300" y2="340" stroke="#b59a72" stroke-width="2"/>
  <line x1="120" y1="200" x2="480" y2="200" stroke="#b59a72" stroke-width="2"/>
  <path d="M120 300 q60 -50 120 -20 q60 30 120 -10 q60 -30 120 10 v60 h-360z" fill="#a9bba4" opacity="0.6"/>
  <path d="M600 250 c-30 -40 -20 -90 0 -120 c20 30 30 80 0 120z" fill="#6f8a6c"/>
  <path d="M600 250 c-50 -20 -70 -60 -60 -90 c30 10 56 50 60 90z" fill="#5d785b"/>
  <path d="M600 250 c50 -20 70 -60 60 -90 c-30 10 -56 50 -60 90z" fill="#7e997a"/>
  <path d="M572 250 h56 l-8 60 h-40z" fill="#c89a76"/>
  <rect x="100" y="398" width="600" height="20" rx="3" fill="#b8956e"/>
  <ellipse cx="380" cy="394" rx="62" ry="10" fill="#ffffff" stroke="#d2c6b2" stroke-width="2"/>
  <path d="M344 340 h72 v28 q0 24 -36 26 q-36 -2 -36 -26z" fill="#ffffff" stroke="#b59a72" stroke-width="2.5"/>
  <path d="M416 348 q22 0 20 16 q-2 14 -22 12" ${line("#b59a72", 2.5)}/>
  <ellipse cx="380" cy="342" rx="34" ry="6" fill="#6b4a33"/>
  <path d="M366 320 q-10 -16 4 -28 q12 -12 0 -26 M392 318 q-10 -16 4 -28 q12 -12 0 -26" ${line("#b8ab95", 2)}/>
  <ellipse cx="510" cy="394" rx="40" ry="8" fill="#ffffff" stroke="#d2c6b2" stroke-width="1.5"/>
  <path d="M484 390 q26 -34 52 0z" fill="#d9a85f"/>`,
  ),

  // 寿司：檜のカウンター・下駄の上の握り・枝
  sushi: frame(
    { bg: "#e9e1cf", floor: "#d6c6a2", glow: "#ffffff", glowOpacity: 0.55 },
    `  <rect y="0" width="800" height="70" fill="#33443b"/>
  <rect x="80" y="110" width="640" height="160" fill="#f6f1e6" stroke="#c8b48f" stroke-width="2"/>
  ${[160, 240, 320, 400, 480, 560, 640].map((x) => `<line x1="${x}" y1="110" x2="${x}" y2="270" stroke="#e2d7c1" stroke-width="2"/>`).join("")}
  <path d="M600 130 C620 170 610 220 640 260" ${line("#6b5a3d", 2.5)}/>
  ${[[610, 160], [618, 198], [632, 236]].map(([x, y]) => `<circle cx="${x + 12}" cy="${y}" r="7" fill="#e8a7a5"/><circle cx="${x - 8}" cy="${y + 8}" r="5" fill="#f0c3c1"/>`).join("")}
  <rect x="0" y="380" width="800" height="50" fill="#e4cc98"/>
  <path d="M0 380 h800" stroke="#c9ad74" stroke-width="2"/>
  <rect x="260" y="354" width="280" height="22" rx="2" fill="#c9a46a"/>
  <rect x="280" y="376" width="20" height="10" fill="#a8844f"/><rect x="500" y="376" width="20" height="10" fill="#a8844f"/>
  ${[310, 380, 450].map((x, i) => `<ellipse cx="${x}" cy="346" rx="26" ry="10" fill="#fbf8f2"/>
  <path d="M${x - 30} 342 q30 -22 60 0 q-30 8 -60 0z" fill="${["#e0685a", "#f1a97f", "#d64d3e"][i]}"/>`).join("")}
  <path d="M500 340 q10 -20 26 -10" ${line("#7d9c5b", 3)}/>
  <ellipse cx="170" cy="368" rx="24" ry="8" fill="#33443b"/>
  <path d="M150 330 h40 l-6 36 h-28z" fill="#efe9dc" stroke="#b59a72" stroke-width="2"/>`,
  ),

  // 鉄板焼き：鉄板・ヘラ・立ちのぼる湯気
  teppanyaki: frame(
    { bg: "#24282a", floor: "#1b1e20", glow: "#f2c88f", glowOpacity: 0.16 },
    `  <rect x="140" y="60" width="520" height="70" fill="#2f3437" stroke="#5a5f61" stroke-width="2"/>
  ${[180, 260, 340, 420, 500, 580].map((x) => `<line x1="${x}" y1="70" x2="${x}" y2="120" stroke="#41474a" stroke-width="2"/>`).join("")}
  <path d="M330 300 q-20 -30 0 -60 q20 -30 0 -60 M400 300 q-20 -30 0 -60 q20 -30 0 -60 M470 300 q-20 -30 0 -60 q20 -30 0 -60" ${line("#8e8a84", 2)} opacity="0.6"/>
  <rect x="120" y="330" width="560" height="60" rx="4" fill="#4a4f52"/>
  <rect x="120" y="330" width="560" height="10" fill="#6a7073"/>
  <rect x="100" y="390" width="600" height="40" fill="#8b6f4e"/>
  <ellipse cx="360" cy="330" rx="56" ry="10" fill="#8c4b32"/>
  <path d="M312 328 q48 -24 96 0" fill="#a85c3d"/>
  ${[440, 470, 500].map((x) => `<ellipse cx="${x}" cy="330" rx="14" ry="6" fill="#d9b36b"/>`).join("")}
  <path d="M560 300 l40 -50 M570 306 l40 -50" ${line("#c9ccce", 4)}/>
  <rect x="540" y="296" width="34" height="14" rx="2" fill="#c9ccce" transform="rotate(-50 557 303)"/>
  <ellipse cx="400" cy="200" rx="260" ry="90" fill="#f2c88f" opacity="0.06"/>`,
  ),

  // 地元料理（炉端焼き）：炭火・串・提灯
  local: frame(
    { bg: "#33443b", floor: "#27342d", glow: "#f2b866", glowOpacity: 0.2 },
    `  <rect x="90" y="70" width="620" height="60" fill="#27342d"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${110 + i * 75}" y="82" width="56" height="36" rx="2" fill="#efe6d6" opacity="0.9"/>`).join("")}
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${122 + i * 75} 100 h32" stroke="#33443b" stroke-width="3"/>`).join("")}
  <line x1="660" y1="130" x2="660" y2="170" stroke="#1d2621" stroke-width="2"/>
  <ellipse cx="660" cy="210" rx="30" ry="40" fill="#d9763f"/>
  <ellipse cx="660" cy="210" rx="30" ry="40" fill="none" stroke="#8c3f21" stroke-width="2"/>
  <rect x="200" y="300" width="400" height="80" rx="4" fill="#5a4633"/>
  <rect x="220" y="300" width="360" height="30" fill="#2a1e16"/>
  ${Array.from({ length: 18 }, (_, i) => `<circle cx="${236 + i * 19}" cy="${316 + (i % 2) * 4}" r="7" fill="${i % 3 === 0 ? "#f08a3e" : "#c9542a"}" opacity="0.9"/>`).join("")}
  <ellipse cx="400" cy="300" rx="220" ry="60" fill="#f2b866" opacity="0.08"/>
  ${[270, 340, 410, 480].map((x) => `<line x1="${x}" y1="250" x2="${x + 30}" y2="296" stroke="#d8c7a6" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M${x + 2} 262 q14 -8 22 10 q-4 10 -14 10 q-10 -6 -8 -20z" fill="#c9cfd2" stroke="#7c8487" stroke-width="1.5"/>`).join("")}
  <rect x="0" y="400" width="800" height="30" fill="#8b6f4e"/>
  <path d="M120 396 h52 l-6 -36 h-40z" fill="#efe6d6" stroke="#b59a72" stroke-width="2"/>`,
  ),

  // 一人向けカウンター：長いカウンターとスツール、ペンダントライト
  counter: frame(
    { bg: "#efe8db", floor: "#d9ccb4", glow: "#ffffff", glowOpacity: 0.45 },
    `  <rect y="0" width="800" height="300" fill="#e6dccb"/>
  <rect x="80" y="120" width="640" height="16" fill="#8b6f4e"/>
  ${[150, 230, 310, 390, 470, 550, 630].map((x, i) => `<rect x="${x}" y="${92 - (i % 3) * 6}" width="16" height="${28 + (i % 3) * 6}" rx="3" fill="${["#33443b", "#b59a72", "#7d2f37"][i % 3]}" opacity="0.85"/>`).join("")}
${pendant(250, 150, "#33443b", "#ffe6b0", 24)}
${pendant(400, 150, "#33443b", "#ffe6b0", 24)}
${pendant(550, 150, "#33443b", "#ffe6b0", 24)}
  <rect x="40" y="330" width="720" height="26" rx="3" fill="#c9a46a"/>
  <rect x="60" y="356" width="680" height="90" fill="#b48d58"/>
  <ellipse cx="400" cy="326" rx="40" ry="8" fill="#ffffff" stroke="#cfc4b0" stroke-width="2"/>
  <path d="M364 322 q36 26 72 0z" fill="#33443b"/>
  <path d="M372 316 q28 -8 56 0" ${line("#c9b48b", 2)}/>
  <line x1="450" y1="320" x2="500" y2="312" stroke="#8b6f4e" stroke-width="3" stroke-linecap="round"/>
  ${[220, 400, 580].map((x) => `<ellipse cx="${x}" cy="470" rx="34" ry="8" fill="#33443b"/>
  <line x1="${x}" y1="476" x2="${x}" y2="560" stroke="#33443b" stroke-width="5"/>
  <line x1="${x - 24}" y1="560" x2="${x + 24}" y2="560" stroke="#33443b" stroke-width="5" stroke-linecap="round"/>`).join("")}`,
  ),
};

for (const [name, svg] of Object.entries(scenes)) {
  writeFileSync(join(outDir, `${name}.svg`), svg);
}

// トップページのメインビジュアル：テーブルセッティングの線画
const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1100" role="img">
  <defs>
    <radialGradient id="candle" cx="50%" cy="40%" r="50%">
      <stop offset="0%" stop-color="#f6d9a6" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#f6d9a6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="900" height="1100" fill="#33443b"/>
  <rect x="60" y="60" width="780" height="980" fill="none" stroke="#b59a72" stroke-width="1.5" opacity="0.6"/>
  <path d="M250 560 V330 a200 200 0 0 1 400 0 V560" fill="#3b4d43" stroke="#b59a72" stroke-width="2" opacity="0.9"/>
  <line x1="450" y1="130" x2="450" y2="560" stroke="#b59a72" stroke-width="1.5" opacity="0.6"/>
  <line x1="250" y1="390" x2="650" y2="390" stroke="#b59a72" stroke-width="1.5" opacity="0.6"/>
  <circle cx="560" cy="250" r="26" fill="#efe3c4" opacity="0.85"/>
  <ellipse cx="450" cy="640" rx="380" ry="260" fill="url(#candle)"/>
  <path d="M90 760 h720" stroke="#b59a72" stroke-width="2"/>
  <path d="M90 760 v260 M810 760 v260" stroke="#27342d" stroke-width="2"/>
  <rect x="90" y="762" width="720" height="278" fill="#2c3b33"/>
  <ellipse cx="450" cy="752" rx="150" ry="26" fill="#f8f6f0"/>
  <ellipse cx="450" cy="748" rx="96" ry="15" fill="none" stroke="#b59a72" stroke-width="2"/>
  <path d="M260 700 v50 M248 700 v20 q12 14 24 0 v-20 M260 720 v30" stroke="#d9cdb6" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M640 696 q14 0 14 22 v32 M640 696 v54" stroke="#d9cdb6" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M690 600 q0 70 34 82 q34 -12 34 -82z" fill="none" stroke="#efe6d6" stroke-width="2.5"/>
  <path d="M693 640 q31 14 62 0 q-4 34 -31 42 q-27 -8 -31 -42z" fill="#7d2f37" opacity="0.9"/>
  <line x1="724" y1="682" x2="724" y2="744" stroke="#efe6d6" stroke-width="2.5"/>
  <ellipse cx="724" cy="748" rx="28" ry="6" fill="none" stroke="#efe6d6" stroke-width="2.5"/>
  <rect x="166" y="620" width="16" height="128" fill="#efe6d6"/>
  <rect x="150" y="744" width="48" height="8" rx="2" fill="#b59a72"/>
  <path d="M174 586 q-12 18 0 32 q12 -14 0 -32z" fill="#f2c46b"/>
  <ellipse cx="174" cy="604" rx="60" ry="60" fill="#f6d9a6" opacity="0.12"/>
</svg>
`;
writeFileSync(join(root, "public", "images", "hero.svg"), hero);

// 画像が取得できない場合のプレースホルダー
const placeholder = frame(
  { bg: "#efece4", floor: "#e5e1d8", glow: "#ffffff", glowOpacity: 0.4 },
  `  <g transform="translate(400 280)" fill="none" stroke="#b59a72" stroke-width="3" stroke-linecap="round">
    <ellipse cx="0" cy="40" rx="110" ry="22"/>
    <path d="M-70 36 a70 60 0 0 1 140 0"/>
    <circle cx="0" cy="-30" r="7" fill="#b59a72"/>
  </g>`,
);
writeFileSync(join(root, "public", "images", "placeholder.svg"), placeholder);

console.log("Generated illustrations:", Object.keys(scenes).length + 2);
