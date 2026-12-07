// SVG diagram + data-graph renderer for question figures.
// Figures are drawn as clean, schematic, exam-style diagrams on a light "paper" panel.

const INK = '#1e293b';
const SOFT = '#64748b';
const SERIES = ['#2563eb', '#db2777', '#059669', '#d97706'];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (w, h, body, label) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label || 'Diagram')}" xmlns="http://www.w3.org/2000/svg" font-family="Inter, system-ui, sans-serif">${body}</svg>`;
const txt = (x, y, t, o = {}) =>
  `<text x="${x}" y="${y}" fill="${o.fill || INK}" font-size="${o.size || 15}" font-weight="${o.weight || 500}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="${o.base || 'middle'}"${o.style ? ` font-style="${o.style}"` : ''}>${t}</text>`;
const line = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke || INK}" stroke-width="${o.w || 2}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
// Letter label in a circle with a leader line to (tx,ty)
const tag = (x, y, letter, tx, ty) =>
  (tx !== undefined ? line(x, y, tx, ty, { stroke: '#0f766e', w: 1.6 }) + `<circle cx="${tx}" cy="${ty}" r="3" fill="#0f766e"/>` : '') +
  `<circle cx="${x}" cy="${y}" r="13" fill="#0f766e"/>` + txt(x, y + 1, letter, { fill: '#fff', size: 14, weight: 700 });

// ---------- Static diagrams ----------
function glucose(alpha) {
  const P = { O: [200, 62], C1: [262, 100], C2: [228, 148], C3: [132, 148], C4: [98, 100], C5: [140, 62] };
  let b = '';
  b += line(...P.C5, ...P.O) + line(...P.O, ...P.C1) + line(...P.C1, ...P.C2) + line(...P.C3, ...P.C4) + line(...P.C4, ...P.C5);
  b += line(...P.C2, ...P.C3, { w: 5 }); // front edge
  // ring O label background
  b += `<circle cx="${P.O[0]}" cy="${P.O[1]}" r="11" fill="#fff"/>` + txt(P.O[0], P.O[1], 'O', { weight: 700 });
  const sub = (p, up, down) => {
    const [x, y] = p;
    return line(x, y, x, y - 34) + txt(x, y - 46, up) + line(x, y, x, y + 34) + txt(x, y + 46, down);
  };
  b += sub(P.C1, alpha ? 'H' : 'OH', alpha ? 'OH' : 'H');
  b += sub(P.C2, 'H', 'OH');
  b += sub(P.C3, 'OH', 'H');
  b += sub(P.C4, 'H', 'OH');
  // C5 has CH2OH up and H down
  b += line(...P.C5, P.C5[0], P.C5[1] - 30) + txt(P.C5[0], P.C5[1] - 42, 'CH<tspan baseline-shift="sub" font-size="11">2</tspan>OH');
  // carbon numbers
  const n = (p, t, dx, dy) => txt(p[0] + dx, p[1] + dy, t, { size: 11, fill: SOFT });
  b += n(P.C1, '1', 14, 0) + n(P.C2, '2', 14, -8) + n(P.C3, '3', -14, -8) + n(P.C4, '4', -14, 0) + n(P.C5, '5', -16, -6);
  return svg(360, 215, b, 'Ring structure of a hexose sugar');
}

function aminoAcid() {
  let b = '';
  const N = [100, 115], C = [180, 115], K = [260, 115];
  b += line(N[0] + 12, N[1], C[0] - 12, C[1]) + line(C[0] + 12, C[1], K[0] - 12, K[1]);
  b += txt(...N, 'N', { weight: 700 }) + txt(...C, 'C', { weight: 700 }) + txt(...K, 'C', { weight: 700 });
  b += line(N[0] - 8, N[1] - 9, 70, 82) + txt(62, 74, 'H') + line(N[0] - 8, N[1] + 9, 70, 148) + txt(62, 156, 'H');
  b += line(C[0], C[1] - 12, C[0], 72) + txt(C[0], 60, 'H') + line(C[0], C[1] + 12, C[0], 158) + txt(C[0], 172, 'R', { weight: 700 });
  b += line(K[0] + 7, K[1] - 10, 290, 78) + line(K[0] + 13, K[1] - 6, 296, 82) + txt(302, 70, 'O');
  b += line(K[0] + 9, K[1] + 9, 292, 148) + txt(306, 158, 'OH');
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  b += box(46, 56, 72, 118) + box(160, 44, 40, 86) + box(158, 152, 44, 38) + box(240, 52, 92, 124);
  b += tag(30, 36, 'A') + tag(180, 22, 'B') + tag(226, 196, 'C', 204, 172) + tag(352, 36, 'D');
  return svg(380, 220, b, 'General structure of an amino acid with four labelled regions');
}

function phospholipid() {
  let b = '';
  b += `<circle cx="120" cy="70" r="34" fill="#fde68a" stroke="${INK}" stroke-width="2"/>`;
  b += txt(120, 70, 'phosphate<tspan x="120" dy="15">group</tspan>', { size: 11, fill: SOFT });
  const tail = x => `<path d="M${x} 104 q-10 20 0 40 q10 20 0 40 q-10 20 0 40" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  b += tail(105) + tail(135);
  b += tag(220, 70, 'P', 156, 70) + tag(220, 185, 'Q', 140, 185);
  return svg(260, 250, b, 'A phospholipid with a head and two tails');
}

function nucleotide() {
  let b = '';
  b += `<circle cx="70" cy="110" r="30" fill="#fde68a" stroke="${INK}" stroke-width="2"/>`;
  b += `<polygon points="160,72 200,100 186,146 134,146 120,100" fill="#bfdbfe" stroke="${INK}" stroke-width="2"/>`;
  b += `<rect x="240" y="88" width="86" height="44" rx="6" fill="#bbf7d0" stroke="${INK}" stroke-width="2"/>`;
  b += line(100, 110, 120, 104) + line(200, 106, 240, 110);
  b += tag(70, 34, 'X', 70, 80) + tag(160, 194, 'Y', 160, 146) + tag(283, 34, 'Z', 283, 88);
  return svg(360, 220, b, 'A DNA nucleotide with three labelled components');
}

function prokaryote() {
  let b = '';
  b += `<rect x="70" y="60" width="300" height="140" rx="70" fill="#ecfeff" stroke="#94a3b8" stroke-width="10"/>`;
  b += `<rect x="78" y="68" width="284" height="124" rx="62" fill="#f0fdf4" stroke="${INK}" stroke-width="3"/>`;
  b += `<rect x="84" y="74" width="272" height="112" rx="56" fill="none" stroke="${SOFT}" stroke-width="1.5"/>`;
  // circular DNA (nucleoid)
  b += `<path d="M170 115 c20 -30 60 -20 70 0 c12 25 -20 40 -40 30 c-25 -12 30 -40 50 -10 c10 18 -30 30 -60 18 c-25 -10 -30 -30 -20 -38" fill="none" stroke="#7c3aed" stroke-width="2.5"/>`;
  // plasmids
  b += `<circle cx="300" cy="105" r="11" fill="none" stroke="#db2777" stroke-width="2.5"/><circle cx="318" cy="150" r="8" fill="none" stroke="#db2777" stroke-width="2.5"/>`;
  // ribosomes
  [[120, 100], [132, 150], [150, 92], [270, 165], [250, 90], [110, 130], [285, 135], [205, 168]].forEach(([x, y]) => b += `<circle cx="${x}" cy="${y}" r="3" fill="${INK}"/>`);
  // flagellum
  b += `<path d="M370 130 q20 -20 40 0 q20 20 40 0" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  b += tag(330, 30, 'W', 302, 94) + tag(60, 30, 'X', 80, 66) + tag(430, 175, 'Y', 420, 138) + tag(200, 232, 'Z', 205, 145);
  return svg(470, 250, b, 'A prokaryotic cell with four labelled structures');
}

function anaphase() {
  let b = '';
  b += `<ellipse cx="210" cy="125" rx="170" ry="95" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
  const L = [60, 125], R = [360, 125];
  for (let i = -3; i <= 3; i++) {
    b += `<path d="M${L[0]} ${L[1]} Q210 ${125 + i * 26} ${R[0]} ${R[1]}" fill="none" stroke="#cbd5e1" stroke-width="1.4"/>`;
  }
  const chrom = (x, y, dir, col) => {
    // V shape: centromere at (x,y), arms trailing behind
    const d = dir * 26;
    return `<path d="M${x + d} ${y - 16} L${x} ${y} L${x + d} ${y + 16}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  const ys = [92, 125, 158];
  const cols = ['#2563eb', '#db2777', '#059669'];
  ys.forEach((y, i) => { b += chrom(140, y, 1, cols[i]) + chrom(280, y, -1, cols[i]); });
  b += `<circle cx="${L[0]}" cy="${L[1]}" r="5" fill="${INK}"/><circle cx="${R[0]}" cy="${R[1]}" r="5" fill="${INK}"/>`;
  return svg(420, 250, b, 'A cell during a stage of mitosis');
}

function membrane() {
  let b = '';
  const head = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fde68a" stroke="${INK}" stroke-width="1.5"/>`;
  const tails = (x, y, dir) => `<path d="M${x - 3} ${y + dir * 8} l0 ${dir * 30} M${x + 3} ${y + dir * 8} l0 ${dir * 30}" stroke="${INK}" stroke-width="1.5"/>`;
  const skip = x => (x > 200 && x < 262) || (x > 336 && x < 372);
  for (let x = 30; x <= 480; x += 19) {
    if (skip(x)) continue;
    b += tails(x, 80, 1) + head(x, 80) + tails(x, 180, -1) + head(x, 180);
  }
  // channel protein (C)
  b += `<path d="M208 64 h20 v132 h-20 z M240 64 h20 v132 h-20 z" fill="#c4b5fd" stroke="${INK}" stroke-width="1.5"/>`;
  // glycoprotein (B)
  b += `<ellipse cx="354" cy="130" rx="18" ry="62" fill="#93c5fd" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<path d="M354 68 l0 -22 M354 54 l-12 -12 M354 54 l12 -12 M342 42 l-6 -10 M366 42 l6 -10" stroke="#059669" stroke-width="3" stroke-linecap="round"/>`;
  // cholesterol (D)
  b += `<rect x="128" y="96" width="12" height="30" rx="4" fill="#fca5a5" stroke="${INK}" stroke-width="1.2"/>`;
  b += tag(40, 30, 'A', 49, 76) + tag(410, 24, 'B', 362, 44) + tag(234, 232, 'C', 234, 196) + tag(150, 232, 'D', 134, 126);
  return svg(510, 250, b, 'The fluid-mosaic model of a cell membrane with four labels');
}

function antibody() {
  let b = '';
  const H = '#3b82f6', Lc = '#f59e0b';
  // heavy chains (Y)
  b += `<path d="M200 240 L200 140 L130 60" fill="none" stroke="${H}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += `<path d="M222 240 L222 140 L292 60" fill="none" stroke="${H}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
  // light chains
  b += `<path d="M168 132 L108 66" fill="none" stroke="${Lc}" stroke-width="12" stroke-linecap="round"/>`;
  b += `<path d="M254 132 L314 66" fill="none" stroke="${Lc}" stroke-width="12" stroke-linecap="round"/>`;
  // variable region shading
  b += `<path d="M96 52 L140 52 L154 82 L112 92 Z" fill="#a7f3d0" opacity=".85"/><path d="M326 52 L282 52 L268 82 L310 92 Z" fill="#a7f3d0" opacity=".85"/>`;
  // disulfide bridges
  b += line(200, 170, 222, 170, { stroke: '#dc2626', w: 3 }) + line(200, 186, 222, 186, { stroke: '#dc2626', w: 3 });
  b += line(174, 120, 186, 130, { stroke: '#dc2626', w: 3 }) + line(248, 120, 236, 130, { stroke: '#dc2626', w: 3 });
  b += tag(60, 40, 'X', 110, 68) + tag(290, 220, 'Y', 226, 220) + tag(130, 200, 'Z', 198, 178);
  return svg(400, 260, b, 'An antibody molecule with labelled regions');
}

function heart() {
  let b = '';
  // outline
  b += `<path d="M60 70 Q60 40 100 40 L300 40 Q340 40 340 70 L340 160 Q340 300 205 330 Q60 300 60 160 Z" fill="#fee2e2" stroke="${INK}" stroke-width="2.5"/>`;
  // septum
  b += `<path d="M196 40 L196 320 L214 320 L214 40 Z" fill="#fca5a5" stroke="${INK}" stroke-width="1.5"/>`;
  // atria
  b += `<rect x="78" y="56" width="102" height="78" rx="18" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>`;
  b += `<rect x="230" y="56" width="94" height="78" rx="18" fill="#fecaca" stroke="${INK}" stroke-width="2"/>`;
  // ventricles: right (thin wall), left (thick wall)
  b += `<path d="M84 156 L182 156 L182 290 Q120 280 90 220 Z" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>`;
  b += `<path d="M246 160 L302 160 Q300 240 252 280 Z" fill="#fecaca" stroke="${INK}" stroke-width="2"/>`;
  // AV valves
  b += line(100, 144, 128, 150, { w: 3 }) + line(160, 150, 176, 144, { w: 3 }) + line(240, 144, 262, 150, { w: 3 }) + line(290, 150, 312, 144, { w: 3 });
  // vessels
  b += `<rect x="96" y="6" width="26" height="40" rx="5" fill="#bfdbfe" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<rect x="150" y="2" width="28" height="44" rx="5" fill="#bfdbfe" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<rect x="220" y="-2" width="34" height="48" rx="6" fill="#fecaca" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<rect x="276" y="10" width="26" height="36" rx="5" fill="#fecaca" stroke="${INK}" stroke-width="1.5"/>`;
  b += tag(30, 96, 'A', 100, 96) + tag(374, 96, 'B', 300, 96) + tag(30, 230, 'C', 120, 210) + tag(374, 230, 'D', 272, 220);
  b += txt(205, 350, 'Section through the heart (viewed from the front)', { size: 12, fill: SOFT });
  return svg(410, 362, b, 'Section through a mammalian heart with four labelled chambers');
}

function synapse() {
  let b = '';
  // presynaptic knob
  b += `<path d="M150 0 L150 50 Q60 70 70 150 Q80 200 230 200 Q380 200 390 150 Q400 70 310 50 L310 0" fill="#e0f2fe" stroke="${INK}" stroke-width="2.5"/>`;
  // mitochondrion
  b += `<ellipse cx="150" cy="110" rx="36" ry="17" fill="#fed7aa" stroke="${INK}" stroke-width="1.6"/><path d="M124 110 q6 -10 12 0 q6 10 12 0 q6 -10 12 0 q6 10 12 0" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  // vesicles
  [[240, 110], [280, 125], [255, 150], [300, 160], [215, 165], [320, 120]].forEach(([x, y]) => {
    b += `<circle cx="${x}" cy="${y}" r="13" fill="#fef9c3" stroke="${INK}" stroke-width="1.5"/>`;
    for (let i = 0; i < 4; i++) b += `<circle cx="${x - 5 + (i % 2) * 10}" cy="${y - 4 + Math.floor(i / 2) * 8}" r="1.8" fill="#ca8a04"/>`;
  });
  // postsynaptic membrane
  b += `<path d="M40 240 Q230 225 420 240 L420 300 L40 300 Z" fill="#ede9fe" stroke="${INK}" stroke-width="2.5"/>`;
  // receptors
  [130, 190, 250, 310].forEach(x => b += `<path d="M${x - 9} 226 v10 h18 v-10" fill="#a78bfa" stroke="${INK}" stroke-width="1.5"/>`);
  b += tag(40, 70, 'A', 118, 110) + tag(410, 80, 'B', 330, 118) + tag(450, 214, 'C', 380, 216) + tag(80, 276, 'D', 128, 234);
  return svg(480, 305, b, 'A cholinergic synapse with four labelled structures');
}

function sarcomere() {
  let b = '';
  const Z1 = 60, Z2 = 460, mid = 260, yTop = 70, yBot = 170;
  // Z lines
  b += line(Z1, yTop - 10, Z1, yBot + 10, { w: 4 }) + line(Z2, yTop - 10, Z2, yBot + 10, { w: 4 });
  // actin (thin) from Z lines
  const actRows = [84, 104, 136, 156];
  actRows.forEach(y => {
    b += line(Z1, y, 215, y, { stroke: '#2563eb', w: 3 }) + line(Z2, y, 305, y, { stroke: '#2563eb', w: 3 });
  });
  // myosin (thick) centred
  [94, 120, 146].forEach(y => b += `<rect x="150" y="${y - 6}" width="220" height="12" rx="6" fill="#db2777"/>`);
  // M line
  b += line(mid, yTop, mid, yBot, { stroke: SOFT, w: 1.5, dash: '4 4' });
  // brackets
  const br = (x1, x2, y, letter) => line(x1, y, x2, y, { stroke: '#0f766e', w: 1.8 }) + line(x1, y - 6, x1, y + 6, { stroke: '#0f766e', w: 1.8 }) + line(x2, y - 6, x2, y + 6, { stroke: '#0f766e', w: 1.8 }) + tag((x1 + x2) / 2, y + (y > 150 ? 22 : -22), letter);
  b += br(Z1, 150, 205, 'A');
  b += br(150, 370, 40, 'B');
  b += br(215, 305, 205, 'C');
  b += tag(Z2 + 36, 120, 'D', Z2 + 4, 120);
  b += `<g font-size="12">${txt(110, 260, '▬ actin (thin)', { fill: '#2563eb', size: 12 })}${txt(260, 260, '▬ myosin (thick)', { fill: '#db2777', size: 12 })}${txt(400, 260, '┆ M-line', { fill: SOFT, size: 12 })}</g>`;
  return svg(520, 275, b, 'A sarcomere with four labelled regions');
}

const STATIC = {
  alphaGlucose: () => glucose(true),
  betaGlucose: () => glucose(false),
  aminoAcid, phospholipid, nucleotide, prokaryote, anaphase, membrane, antibody, heart, synapse, sarcomere, potometer, respirometer
};

// ---------- Data graphs ----------
function monotonePath(pts) {
  // Fritsch–Carlson monotone cubic interpolation → smooth curve without overshoot
  const n = pts.length;
  if (n < 3) return 'M' + pts.map(p => p.join(',')).join(' L');
  const dx = [], dy = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; dy[i] = pts[i + 1][1] - pts[i][1]; m[i] = dy[i] / dx[i]; }
  const t = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${(pts[i][0] + h).toFixed(1)},${(pts[i][1] + t[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)},${(pts[i + 1][1] - t[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`;
  }
  return d;
}

const fmt = v => (Math.abs(v) < 1e-9 ? '0' : +v.toFixed(2)).toString();

function lineChart(f) {
  const W = 560, L = 74, R = 24, T = f.legend ? 50 : 24, B = 64, H = 336 + T;
  const pw = W - L - R, ph = H - T - B;
  const [x0, x1] = f.xr, [y0, y1] = f.yr;
  const X = x => L + ((x - x0) / (x1 - x0)) * pw;
  const Y = y => T + ph - ((y - y0) / (y1 - y0)) * ph;
  let b = `<rect x="${L}" y="${T}" width="${pw}" height="${ph}" fill="#fff"/>`;
  // grid + ticks
  if (!f.noTicks) {
    for (let v = x0; v <= x1 + 1e-9; v += f.xt) {
      b += line(X(v), T, X(v), T + ph, { stroke: '#e2e8f0', w: 1 }) + txt(X(v), T + ph + 16, fmt(v), { size: 12, fill: SOFT });
    }
    for (let v = y0; v <= y1 + 1e-9; v += f.yt) {
      b += line(L, Y(v), L + pw, Y(v), { stroke: '#e2e8f0', w: 1 }) + txt(L - 10, Y(v), fmt(v), { size: 12, fill: SOFT, anchor: 'end' });
    }
  }
  if (f.zero && y0 < 0 && y1 > 0) b += line(L, Y(0), L + pw, Y(0), { stroke: SOFT, w: 1.4 });
  b += line(L, T, L, T + ph, { w: 1.8 }) + line(L, T + ph, L + pw, T + ph, { w: 1.8 });
  b += txt(L + pw / 2, H - 16, esc(f.xl), { size: 13, weight: 600 });
  b += `<text transform="translate(18 ${T + ph / 2}) rotate(-90)" fill="${INK}" font-size="13" font-weight="600" text-anchor="middle" dominant-baseline="middle">${esc(f.yl)}</text>`;
  // series
  f.series.forEach((s, i) => {
    const col = SERIES[i % SERIES.length];
    const pts = s.p.map(([x, y]) => [X(x), Y(y)]);
    s.p.forEach(([x, y, e]) => { if (e) { const xx = X(x); b += line(xx, Y(y - e), xx, Y(y + e), { stroke: col, w: 1.6 }) + line(xx - 5, Y(y - e), xx + 5, Y(y - e), { stroke: col, w: 1.6 }) + line(xx - 5, Y(y + e), xx + 5, Y(y + e), { stroke: col, w: 1.6 }); } });
    if (s.line !== false) {
      const d = f.straight || s.straight ? 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L') : monotonePath(pts);
      b += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"${s.dash ? ' stroke-dasharray="8 6"' : ''}/>`;
    }
    if (s.ring) pts.forEach(([x, y]) => b += `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff" stroke="${col}" stroke-width="2.2"/>`);
    if (s.dots) pts.forEach(([x, y]) => b += `<path d="M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x - 5} ${y + 5} L${x + 5} ${y - 5}" stroke="${col}" stroke-width="2.2"/>`);
    if (s.n && !f.legend) {
      const [lx, ly] = pts[pts.length - 1];
      b += txt(lx - 8, ly - 12, esc(s.n), { fill: col, weight: 700, anchor: 'end' });
    }
  });
  // series labels at curve ends when a legend is requested (inline labels read better than a box)
  if (f.legend) {
    let lx = L;
    f.series.forEach((s, i) => {
      const col = SERIES[i % SERIES.length];
      b += line(lx, 18, lx + 26, 18, { stroke: col, w: 3, dash: s.dash ? '6 4' : '' }) + txt(lx + 33, 18, esc(s.n), { size: 12.5, anchor: 'start', weight: 600 });
      lx += 48 + String(s.n).length * 7.5;
    });
  }
  (f.marks || []).forEach(m => {
    b += `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="4.5" fill="#0f766e"/>` + tag(X(m.x) + 22, Y(m.y) - 20, m.t, X(m.x) + 3, Y(m.y) - 3);
  });
  return svg(W, H, b, `Graph of ${f.yl} against ${f.xl}`);
}

function gel(f) {
  const n = f.lanes.length, lw = 90, gap = 22, L = 40, T = 46, Hh = 250;
  const W = L * 2 + n * lw + (n - 1) * gap;
  let b = `<rect x="${L - 14}" y="${T - 24}" width="${W - 2 * L + 28}" height="${Hh + 40}" rx="12" fill="#0f172a"/>`;
  b += txt(L - 2, T - 8, '−', { fill: '#e2e8f0', size: 18, weight: 700 }) + txt(L - 2, T + Hh + 4, '+', { fill: '#e2e8f0', size: 18, weight: 700 });
  f.lanes.forEach(([name, bands], i) => {
    const x = L + 12 + i * (lw + gap);
    b += `<rect x="${x}" y="${T - 6}" width="${lw - 24}" height="8" rx="2" fill="#334155"/>`;
    bands.forEach(p => b += `<rect x="${x}" y="${T + 10 + p * (Hh - 30)}" width="${lw - 24}" height="7" rx="3" fill="#67e8f9"/>`);
    b += txt(x + (lw - 24) / 2, T + Hh + 40, esc(name), { size: 12.5, weight: 600 });
  });
  return svg(W, T + Hh + 56, b, 'Gel electrophoresis DNA profiles');
}

// Bar chart: {type:'bar', xl, yl, yr:[0,max], yt, cats:[...], series:[{n, v:[...], e:[...]}], legend, values}
function barChart(f) {
  const W = 560, L = 74, R = 24, T = f.legend ? 50 : 28, B = 70, H = 330 + T;
  const pw = W - L - R, ph = H - T - B, [y0, y1] = f.yr;
  const Y = y => T + ph - ((y - y0) / (y1 - y0)) * ph;
  let b = `<rect x="${L}" y="${T}" width="${pw}" height="${ph}" fill="#fff"/>`;
  for (let v = y0; v <= y1 + 1e-9; v += f.yt) b += line(L, Y(v), L + pw, Y(v), { stroke: '#e2e8f0', w: 1 }) + txt(L - 10, Y(v), fmt(v), { size: 12, fill: SOFT, anchor: 'end' });
  const nc = f.cats.length, ns = f.series.length, slot = pw / nc, gw = slot * 0.7, bw = gw / ns;
  f.cats.forEach((c, ci) => {
    const gx = L + ci * slot + (slot - gw) / 2;
    f.series.forEach((s, si) => {
      const v = s.v[ci]; if (v === null || v === undefined) return;
      const col = SERIES[si % SERIES.length], x = gx + si * bw + 2, w = bw - 4;
      b += `<rect x="${x}" y="${Y(Math.max(v, y0))}" width="${w}" height="${Y(y0) - Y(Math.max(v, y0))}" rx="3" fill="${col}" opacity=".85"/>`;
      const e = s.e && s.e[ci];
      if (e) { const cx = x + w / 2; b += line(cx, Y(v - e), cx, Y(v + e), { w: 1.6 }) + line(cx - 6, Y(v - e), cx + 6, Y(v - e), { w: 1.6 }) + line(cx - 6, Y(v + e), cx + 6, Y(v + e), { w: 1.6 }); }
      if (f.values) b += txt(x + w / 2, Y(v + (e || 0)) - 10, fmt(v), { size: 11.5, weight: 600 });
    });
    b += txt(L + ci * slot + slot / 2, T + ph + 18, esc(c), { size: 12, fill: INK });
  });
  b += line(L, T, L, T + ph, { w: 1.8 }) + line(L, T + ph, L + pw, T + ph, { w: 1.8 });
  b += txt(L + pw / 2, H - 18, esc(f.xl || ''), { size: 13, weight: 600 });
  b += `<text transform="translate(18 ${T + ph / 2}) rotate(-90)" fill="${INK}" font-size="13" font-weight="600" text-anchor="middle" dominant-baseline="middle">${esc(f.yl)}</text>`;
  if (f.legend) {
    let lx = L;
    f.series.forEach((s, i) => { b += `<rect x="${lx}" y="11" width="18" height="14" rx="3" fill="${SERIES[i % SERIES.length]}" opacity=".85"/>` + txt(lx + 25, 18, esc(s.n), { size: 12.5, anchor: 'start', weight: 600 }); lx += 46 + String(s.n).length * 7.5; });
  }
  return svg(W, H, b, `Bar chart of ${f.yl}`);
}

// Pedigree: {type:'pedigree', p:[[id, gen, x, 'm'|'f', status]], m:[[id1, id2, [childIds]]]}; status 0 unaffected, 1 affected, 2 carrier
function pedigree(f) {
  const U = 74, G = 100, S = 34, pad = 40;
  const maxX = Math.max(...f.p.map(q => q[2])), maxG = Math.max(...f.p.map(q => q[1]));
  const W = pad * 2 + maxX * U + S, H = pad + (maxG + 1) * G + 50;
  const P = {}; f.p.forEach(([id, g, x, sex, st]) => P[id] = { cx: pad + S / 2 + x * U, cy: pad + g * G, sex, st });
  let b = '';
  f.m.forEach(([a, c, kids]) => {
    const A = P[a], C = P[c], my = A.cy, mx = (A.cx + C.cx) / 2;
    b += line(Math.min(A.cx, C.cx) + S / 2, my, Math.max(A.cx, C.cx) - S / 2, my, { w: 2 });
    if (kids && kids.length) {
      const sy = my + G / 2, xs = kids.map(k => P[k].cx);
      b += line(mx, my, mx, sy, { w: 2 }) + line(Math.min(mx, ...xs), sy, Math.max(mx, ...xs), sy, { w: 2 });
      kids.forEach(k => b += line(P[k].cx, sy, P[k].cx, P[k].cy - S / 2, { w: 2 }));
    }
  });
  const sym = (cx, cy, sex, st, sz = S) => {
    const fill = st === 1 ? INK : '#fff', h = sz / 2;
    let o = sex === 'm' ? `<rect x="${cx - h}" y="${cy - h}" width="${sz}" height="${sz}" fill="${fill}" stroke="${INK}" stroke-width="2"/>` : `<circle cx="${cx}" cy="${cy}" r="${h}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
    if (st === 2) o += `<circle cx="${cx}" cy="${cy}" r="${sz / 7}" fill="${INK}"/>`;
    return o;
  };
  Object.entries(P).forEach(([id, q]) => { b += sym(q.cx, q.cy, q.sex, q.st) + txt(q.cx, q.cy + S / 2 + 14, esc(id), { size: 12.5, weight: 700, fill: SOFT }); });
  const ly = H - 22; let lx = pad;
  const hasC = f.p.some(q => q[4] === 2);
  [['m', 0, 'Unaffected male'], ['f', 0, 'Unaffected female'], ['m', 1, 'Affected male'], ['f', 1, 'Affected female'], ...(hasC ? [['f', 2, 'Carrier female']] : [])].forEach(([sx, st, t]) => {
    b += sym(lx + 8, ly, sx, st, 16) + txt(lx + 22, ly, t, { size: 11.5, anchor: 'start', fill: SOFT }); lx += 26 + t.length * 6.4;
  });
  return svg(Math.max(W, lx + 10), H, b, 'Family pedigree diagram');
}

function potometer() {
  let b = '';
  // shoot
  b += `<path d="M90 40 q-30 -20 -50 0 q25 10 50 0 M90 70 q30 -25 55 -5 q-25 15 -55 5 M90 40 q25 -30 50 -15 q-20 20 -50 15" fill="#86efac" stroke="#15803d" stroke-width="2"/>`;
  b += line(90, 20, 90, 130, { stroke: '#15803d', w: 4 });
  // tubing and capillary
  b += `<rect x="80" y="120" width="20" height="40" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<path d="M90 160 L90 190 L470 190" fill="none" stroke="#7dd3fc" stroke-width="10"/><path d="M90 160 L90 190 L470 190" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="0"/>`;
  b += `<path d="M180 190 L180 120 L210 120" fill="none" stroke="#7dd3fc" stroke-width="10"/>`;
  b += `<rect x="200" y="96" width="44" height="40" rx="6" fill="#e0f2fe" stroke="${INK}" stroke-width="1.5"/>` + txt(222, 84, 'reservoir', { size: 11.5, fill: SOFT });
  b += `<rect x="176" y="150" width="8" height="12" fill="${INK}"/>` + txt(150, 140, 'tap', { size: 11.5, fill: SOFT });
  // bubble + scale
  b += `<ellipse cx="380" cy="190" rx="10" ry="4.5" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
  for (let x = 250; x <= 460; x += 10) b += line(x, 200, x, x % 50 === 0 ? 212 : 206, { w: 1, stroke: SOFT });
  b += txt(355, 230, 'capillary tube with scale', { size: 11.5, fill: SOFT }) + txt(380, 172, 'air bubble', { size: 11.5, fill: SOFT });
  b += `<path d="M470 190 q20 0 20 20 l0 20" fill="none" stroke="#7dd3fc" stroke-width="10"/><rect x="470" y="232" width="40" height="22" rx="4" fill="#e0f2fe" stroke="${INK}" stroke-width="1.5"/>` + txt(490, 268, 'beaker of water', { size: 11.5, fill: SOFT });
  return svg(540, 285, b, 'A potometer');
}

function respirometer() {
  let b = '';
  const tube = (x, label, seeds) => {
    let o = `<rect x="${x}" y="70" width="90" height="170" rx="12" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    o += `<rect x="${x + 4}" y="196" width="82" height="40" rx="8" fill="#e0e7ff"/>` + txt(x + 45, 216, 'KOH solution', { size: 10.5, fill: SOFT });
    o += line(x + 6, 186, x + 84, 186, { w: 2, dash: '4 3' });
    for (let i = 0; i < 6; i++) o += seeds ? `<ellipse cx="${x + 18 + i * 11}" cy="176" rx="6" ry="8" fill="#fcd34d" stroke="#a16207" stroke-width="1.2"/>` : `<circle cx="${x + 18 + i * 11}" cy="177" r="6" fill="#e2e8f0" stroke="${SOFT}" stroke-width="1.2"/>`;
    o += txt(x + 45, 262, label, { size: 12, weight: 600 });
    return o;
  };
  b += tube(40, 'Tube A: seeds', true) + tube(330, 'Tube B: glass beads', false);
  // manometer
  b += `<path d="M85 70 L85 40 L190 40 L190 150 Q190 175 230 175 Q270 175 270 150 L270 40 L375 40 L375 70" fill="none" stroke="${SOFT}" stroke-width="7"/>`;
  b += `<path d="M190 120 L190 150 Q190 175 230 175 Q270 175 270 150 L270 95" fill="none" stroke="#ef4444" stroke-width="5"/>`;
  b += txt(230, 200, 'coloured liquid', { size: 11.5, fill: SOFT });
  for (let y = 60; y <= 150; y += 10) b += line(276, y, 284, y, { w: 1, stroke: SOFT });
  b += txt(305, 100, 'scale', { size: 11.5, fill: SOFT, anchor: 'start' });
  b += `<rect x="150" y="30" width="16" height="20" fill="${INK}"/>` + txt(158, 16, 'tap', { size: 11.5, fill: SOFT });
  return svg(460, 280, b, 'A respirometer');
}

export function renderFigure(fig) {
  if (!fig) return '';
  if (fig.k && STATIC[fig.k]) return STATIC[fig.k]();
  if (fig.type === 'line') return lineChart(fig);
  if (fig.type === 'gel') return gel(fig);
  if (fig.type === 'bar') return barChart(fig);
  if (fig.type === 'pedigree') return pedigree(fig);
  return '';
}

export function renderTable(t) {
  if (!t) return '';
  return `<table class="data-table"><thead><tr>${t.h.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
