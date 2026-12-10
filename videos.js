/* Lumo Lernvideos: kurze animierte Erklärvideos (Bühne 640 x 360).
   Jede Szene: say = Text (wird angezeigt und vorgelesen), svg = Inhalt.
   Klassen: d = Linie wird gezeichnet, f = einblenden, p = aufploppen. */
(function () {
  const N = '#0E1E4A', B = '#3D7BF7', Y = '#FFC23D', G = '#2BB673', R = '#E5484D', S = '#4E5F8A', W = '#8B5A2B';
  const dl = d => ` style="animation-delay:${d || 0}s"`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 28}" font-weight="${o.w || 800}" fill="${o.c || N}" text-anchor="${o.a || 'middle'}" class="${o.k || 'f'}"${dl(o.d)}>${s}</text>`;
  const L = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || N}" stroke-width="${o.w || 4}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ' pathLength="1"'} class="${o.k || (o.dash ? 'f' : 'd')}"${dl(o.d)}/>`;
  const P = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.c || N}" stroke-width="${o.w == null ? 4 : o.w}" stroke-linejoin="round" stroke-linecap="round"${o.fill ? '' : ' pathLength="1"'} class="${o.k || (o.fill ? 'p' : 'd')}"${dl(o.d)}/>`;
  const Rc = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}" fill="${o.fill || 'none'}" stroke="${o.c || 'none'}" stroke-width="${o.w || 3}" class="${o.k || 'f'}"${dl(o.d)}/>`;
  const C = (cx, cy, r, o = {}) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill || 'none'}" stroke="${o.c || 'none'}" stroke-width="${o.w || 4}" class="${o.k || 'p'}"${dl(o.d)}/>`;
  /* Gleichung mit gestapelten Brüchen: Tokens wie '3/4', '+', '=' oder Text */
  function eq(x, y, toks, o = {}) {
    const s = o.s || 34, items = toks.map(t => {
      const m = /^(-?\d+)\/(\d+)$/.exec(t);
      return m ? { f: true, n: m[1], z: m[2], w: Math.max(m[1].length, m[2].length) * s * 0.62 + s * 0.4 } : { t, w: t.length * s * 0.55 + s * 0.35 };
    });
    let tot = items.reduce((a, i) => a + i.w, 0), cx = x - tot / 2, out = '', d = o.d || 0;
    items.forEach((it, k) => {
      const mx = cx + it.w / 2, dd = d + k * (o.step == null ? 0.25 : o.step), col = o.c || N;
      if (it.f) out += T(mx, y - s * 0.22, it.n, { s, c: col, k: 'p', d: dd }) + `<line x1="${mx - it.w * 0.38}" y1="${y}" x2="${mx + it.w * 0.38}" y2="${y}" stroke="${col}" stroke-width="${Math.max(3, s / 11)}" stroke-linecap="round" class="p"${dl(dd)}/>` + T(mx, y + s * 0.95, it.z, { s, c: col, k: 'p', d: dd });
      else out += T(mx, y + s * 0.36, it.t, { s, c: col, k: 'p', d: dd });
      cx += it.w;
    });
    return out;
  }
  /* Balken in n gleiche Teile, die ersten "fill" Teile farbig */
  function bar(x, y, w, h, n, fills, o = {}) {
    let out = '', pw = w / n, d = o.d || 0;
    fills.forEach(([from, to, col, dd]) => { for (let i = from; i < to; i++) out += Rc(x + i * pw, y, pw, h, { fill: col, k: 'p', d: dd + (i - from) * 0.12 }); });
    out += Rc(x, y, w, h, { c: N, w: 3, d });
    for (let i = 1; i < n; i++) out += L(x + i * pw, y, x + i * pw, y + h, { w: 2.5, d: d + 0.1 });
    return out;
  }
  const merke = (lines, d0 = 0.3) => Rc(60, 60, 520, 250, { fill: '#FFF8E1', c: Y, w: 4, r: 24, d: 0 }) + T(320, 112, 'Merke', { s: 34, w: 900, d: 0.15 }) + lines.map((l, i) => T(320, 170 + i * 44, l[0], { s: l[1] || 23, w: 800, c: l[2] || N, d: d0 + i * 0.6 })).join('');
  const wedge = (cx, cy, r, a0, a1, fill, d) => { const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)], [x0, y0] = p(a0), [x1, y1] = p(a1); return P(`M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`, { fill, w: 3, d }); };
  /* Koordinatensystem: Ursprung (140|300), 1 Einheit = 40 px */
  const O = [140, 300], U = 40, X = x => O[0] + x * U, Yc = y => O[1] - y * U;
  function axes(d = 0) {
    let o = L(120, 300, 565, 300, { w: 3, d, k: 'f' }) + P('M565 300 L553 294 L553 306 Z', { fill: N, w: 0, d, k: 'f' }) + L(140, 320, 140, 42, { w: 3, d, k: 'f' }) + P('M140 42 L134 54 L146 54 Z', { fill: N, w: 0, d, k: 'f' });
    o += T(575, 322, 'x', { s: 20, a: 'start', d }) + T(152, 46, 'y', { s: 20, a: 'start', d });
    for (let i = 1; i <= 10; i++) o += L(X(i), 295, X(i), 305, { w: 2, d, k: 'f' }) + T(X(i), 324, i, { s: 15, w: 700, c: S, d });
    for (let i = 1; i <= 6; i++) o += L(135, Yc(i), 145, Yc(i), { w: 2, d, k: 'f' }) + T(126, Yc(i) + 5, i, { s: 15, w: 700, c: S, a: 'end', d });
    return o + T(128, 322, '0', { s: 15, w: 700, c: S, a: 'end', d });
  }
  const dot = (x, y, col, d, lab, lx = 14, ly = -10) => C(X(x), Yc(y), 7, { fill: col, d }) + (lab ? T(X(x) + lx, Yc(y) + ly, lab, { s: 18, c: col, a: 'start', d: d + 0.1 }) : '');
  const pizza = (cx, cy, r, d) => C(cx, cy, r, { fill: '#FFE3A3', c: N, w: 4, d }) + [[-35, -30], [30, -45], [40, 25], [-30, 40], [5, 5]].map(([a, b], i) => C(cx + a * r / 100, cy + b * r / 100, r / 11, { fill: R, d: d + 0.3 + i * 0.1 })).join('');

  const V = {};
  V['brueche'] = { title: 'Was ist ein Bruch?', fach: 'Mathe', klasse: '5–6', scenes: [
    { say: 'Stell dir eine Pizza vor. Die wollen wir gerecht aufteilen.', svg: T(320, 58, 'Was ist ein Bruch?', { s: 32, w: 900 }) + pizza(320, 210, 105, 0.4) },
    { say: 'Wir schneiden sie in vier gleich große Stücke. Ein Stück davon ist ein Viertel.', svg: C(250, 190, 110, { fill: '#FFE3A3', c: N, k: 'f' }) + L(250, 80, 250, 300, { d: 0.4 }) + L(140, 190, 360, 190, { d: 0.9 }) + wedge(250, 190, 110, -90, 0, Y, 1.6) + eq(490, 170, ['1/4'], { s: 64, d: 2.2 }) + T(490, 300, 'ein Viertel', { s: 24, c: S, d: 2.6 }) },
    { say: 'Die Zahl oben heißt Zähler. Sie sagt, wie viele Teile du hast. Die Zahl unten heißt Nenner. Sie sagt, in wie viele gleiche Teile das Ganze geteilt wurde.', svg: T(320, 165, '1', { s: 100, w: 900, k: 'p', d: 0.2 }) + L(262, 190, 378, 190, { w: 7, d: 0.5 }) + T(320, 288, '4', { s: 100, w: 900, k: 'p', d: 0.8 }) + T(120, 112, 'Zähler', { s: 30, c: B, d: 1.4 }) + T(120, 142, 'wie viele Teile du hast', { s: 16, c: S, w: 700, d: 1.6 }) + L(200, 125, 268, 125, { c: B, w: 3, d: 1.5 }) + T(525, 245, 'Nenner', { s: 30, c: G, d: 2.6 }) + T(525, 275, 'in wie viele Teile geteilt', { s: 16, c: S, w: 700, d: 2.8 }) + L(440, 250, 372, 250, { c: G, w: 3, d: 2.7 }) },
    { say: 'Nimmst du drei Stücke, hast du drei Viertel der Pizza.', svg: C(240, 190, 110, { fill: '#FFE3A3', c: N, k: 'f' }) + L(240, 80, 240, 300, { k: 'f' }) + L(130, 190, 350, 190, { k: 'f' }) + wedge(240, 190, 110, -90, 0, Y, 0.4) + wedge(240, 190, 110, 0, 90, Y, 0.9) + wedge(240, 190, 110, 90, 180, Y, 1.4) + eq(490, 165, ['3/4'], { s: 70, d: 2 }) + T(490, 300, 'drei Viertel', { s: 24, c: S, d: 2.4 }) },
    { say: 'Brüche können verschieden aussehen und trotzdem gleich groß sein. Vier Achtel sind genauso viel wie ein Halb.', svg: bar(110, 95, 400, 56, 2, [[0, 1, Y, 0.3]], { d: 0 }) + eq(565, 105, ['1/2'], { s: 30, d: 0.5 }) + bar(110, 205, 400, 56, 8, [[0, 4, B, 1]], { d: 0.8 }) + eq(565, 215, ['4/8'], { s: 30, d: 1.6 }) + L(310, 75, 310, 285, { c: R, w: 3, dash: '8 7', d: 2.3 }) + eq(320, 315, ['1/2', '=', '4/8'], { s: 26, c: G, d: 2.8, step: 0.15 }) },
    { say: 'Merke: Der Nenner sagt, in wie viele gleiche Teile das Ganze geteilt wird. Der Zähler sagt, wie viele Teile du nimmst.', svg: merke([['Nenner = in wie viele gleiche Teile'], ['Zähler = wie viele Teile du nimmst'], ['3/4 heißt: 3 von 4 Teilen', 23, B]]) }
  ] };
  V['brueche-addieren'] = { title: 'Brüche addieren', fach: 'Mathe', klasse: '6', scenes: [
    { say: 'Wie addiert man Brüche? Wir fangen mit gleichen Nennern an: ein Fünftel plus zwei Fünftel.', svg: T(320, 55, 'Brüche addieren', { s: 32, w: 900 }) + eq(75, 120, ['1/5'], { s: 28, d: 0.3 }) + bar(130, 110, 400, 50, 5, [[0, 1, B, 0.5]]) + eq(75, 225, ['2/5'], { s: 28, d: 1 }) + bar(130, 215, 400, 50, 5, [[0, 2, G, 1.2]], { d: 0.8 }) },
    { say: 'Bei gleichen Nennern addierst du nur die Zähler. Der Nenner bleibt gleich. Das ergibt drei Fünftel.', svg: bar(120, 90, 400, 56, 5, [[0, 1, B, 0.3], [1, 3, G, 0.7]]) + eq(320, 215, ['1/5', '+', '2/5', '=', '3/5'], { s: 40, d: 1.3 }) + T(320, 335, 'Zähler + Zähler, Nenner bleibt', { s: 20, c: S, d: 2.8 }) },
    { say: 'Und bei verschiedenen Nennern? Ein Halb plus ein Drittel. Die Teile sind verschieden groß, so kann man sie nicht einfach zusammenzählen.', svg: eq(75, 105, ['1/2'], { s: 28 }) + bar(130, 95, 400, 50, 2, [[0, 1, B, 0.3]]) + eq(75, 205, ['1/3'], { s: 28, d: 0.6 }) + bar(130, 195, 400, 50, 3, [[0, 1, G, 0.9]], { d: 0.6 }) + T(330, 315, 'Die Teile sind verschieden groß!', { s: 24, c: R, d: 1.8 }) },
    { say: 'Wir suchen einen gemeinsamen Nenner, den Hauptnenner. Hier ist es die Sechs. Ein Halb sind drei Sechstel, ein Drittel sind zwei Sechstel.', svg: bar(130, 70, 400, 50, 6, [[0, 3, B, 0.4]]) + bar(130, 165, 400, 50, 6, [[0, 2, G, 1]], { d: 0.6 }) + eq(75, 80, ['3/6'], { s: 28, d: 0.5 }) + eq(75, 175, ['2/6'], { s: 28, d: 1.1 }) + eq(175, 265, ['1/2', '=', '3/6'], { s: 28, d: 1.6, step: 0.15 }) + T(175, 345, 'erweitern mit 3', { s: 16, c: S, d: 2 }) + eq(465, 265, ['1/3', '=', '2/6'], { s: 28, d: 2.4, step: 0.15 }) + T(465, 345, 'erweitern mit 2', { s: 16, c: S, d: 2.8 }) },
    { say: 'Jetzt haben beide den gleichen Nenner. Drei Sechstel plus zwei Sechstel sind fünf Sechstel.', svg: bar(120, 85, 400, 56, 6, [[0, 3, B, 0.3], [3, 5, G, 0.9]]) + eq(320, 215, ['3/6', '+', '2/6', '=', '5/6'], { s: 40, d: 1.6 }) },
    { say: 'Merke: Bei gleichen Nennern addierst du die Zähler. Bei verschiedenen Nennern erweiterst du zuerst auf den Hauptnenner.', svg: merke([['Gleicher Nenner: Zähler addieren'], ['Verschiedene Nenner: erst erweitern'], ['1/2 + 1/3 = 3/6 + 2/6 = 5/6', 23, B]]) }
  ] };
  V['prozent'] = { title: 'Prozentrechnung', fach: 'Mathe', klasse: '6–7', scenes: [
    { say: 'Prozent bedeutet: von Hundert. Hier sind hundert Kästchen. Fünfundzwanzig davon sind blau. Das sind fünfundzwanzig Prozent.', svg: (() => { let o = ''; for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10, x = 100 + c * 26, y = 45 + r * 26; o += Rc(x, y, 24, 24, { fill: i < 25 ? B : '#EEF2FA', r: 4, k: i < 25 ? 'p' : 'f', d: i < 25 ? 0.4 + i * 0.05 : 0 }); } return o; })() + T(500, 175, '25 %', { s: 60, w: 900, c: B, d: 1.9 }) + T(500, 215, '25 von 100', { s: 22, c: S, d: 2.3 }) },
    { say: 'Fünfundzwanzig Prozent ist dasselbe wie fünfundzwanzig Hundertstel. Gekürzt ist das ein Viertel.', svg: eq(320, 150, ['25 %', '=', '25/100', '=', '1/4'], { s: 48, d: 0.3, step: 0.4 }) + T(320, 300, 'Prozent = Hundertstel', { s: 24, c: S, d: 2.4 }) },
    { say: 'Ein Beispiel: Eine Jacke kostet fünfzig Euro. Es gibt zwanzig Prozent Rabatt. Wie viel Euro sparst du?', svg: P('M120 110 L250 110 L290 165 L250 220 L120 220 Z', { fill: '#FFF1D6', c: N, w: 4, d: 0.2 }) + C(140, 165, 9, { c: N, w: 3, d: 0.3 }) + T(205, 178, '50 €', { s: 38, w: 900, d: 0.5 }) + C(285, 100, 38, { fill: R, d: 0.9 }) + T(285, 110, '−20 %', { s: 20, c: '#fff', w: 900, d: 1 }) + T(380, 130, 'Grundwert G = 50 €', { s: 22, a: 'start', d: 1.5 }) + T(380, 175, 'Prozentsatz p = 20 %', { s: 22, a: 'start', d: 2 }) + T(380, 220, 'Prozentwert W = ?', { s: 22, a: 'start', c: B, d: 2.5 }) },
    { say: 'Zuerst rechnest du ein Prozent aus: fünfzig Euro geteilt durch hundert sind fünfzig Cent. Dann mal zwanzig: das sind zehn Euro.', svg: T(320, 75, '100 %  ≙  50 €', { s: 34, d: 0.2 }) + T(470, 120, ': 100', { s: 20, c: R, a: 'start', d: 0.8 }) + T(320, 170, '1 %  ≙  0,50 €', { s: 34, d: 1.1 }) + T(470, 215, '· 20', { s: 20, c: R, a: 'start', d: 1.7 }) + T(320, 265, '20 %  ≙  10 €', { s: 38, c: G, w: 900, d: 2 }) + L(440, 90, 440, 150, { c: R, w: 3, d: 0.7 }) + L(440, 185, 440, 245, { c: R, w: 3, d: 1.6 }) },
    { say: 'Mit der Formel geht es schneller: Prozentwert gleich Grundwert mal Prozentsatz durch hundert. Fünfzig mal zwanzig durch hundert sind zehn Euro. Die Jacke kostet also nur noch vierzig Euro.', svg: Rc(110, 50, 420, 70, { fill: '#EEF6FF', r: 18, d: 0 }) + T(320, 98, 'W = G · p : 100', { s: 36, w: 900, c: B, d: 0.2 }) + T(320, 190, '50 € · 20 : 100 = 10 €', { s: 32, d: 1 }) + T(320, 275, '50 € − 10 € = 40 €', { s: 32, c: G, d: 2 }) },
    { say: 'Merke: Prozent heißt Hundertstel. Den Prozentwert berechnest du mit Grundwert mal Prozentsatz durch hundert.', svg: merke([['Prozent = Hundertstel: 1 % = 1/100'], ['W = G · p : 100'], ['20 % von 50 € = 10 €', 23, B]]) }
  ] };
  const triA = [260, 140], triB = [380, 230], triC = [260, 230];
  const triSquares = (nums, d0) => P(`M${triC} L${triB} L${triA} Z`, { fill: '#FFF8E1', c: N, w: 4, d: d0, k: 'f' }) + Rc(260, 216, 14, 14, { c: R, w: 2.5, d: d0 }) +
    P('M260 230 L380 230 L380 350 L260 350 Z', { fill: 'rgba(61,123,247,.18)', c: B, w: 3, d: d0 + 0.5 }) + P('M260 140 L260 230 L170 230 L170 140 Z', { fill: 'rgba(43,182,115,.2)', c: G, w: 3, d: d0 + 1 }) + P('M260 140 L380 230 L470 110 L350 20 Z', { fill: 'rgba(255,194,61,.3)', c: '#E8A400', w: 3, d: d0 + 1.5 }) +
    T(320, 297, nums[0], { s: 22, c: B, d: d0 + 0.7 }) + T(215, 192, nums[1], { s: 22, c: G, d: d0 + 1.2 }) + T(365, 132, nums[2], { s: 22, c: '#B07800', d: d0 + 1.7 });
  V['pythagoras'] = { title: 'Satz des Pythagoras', fach: 'Mathe', klasse: '8–9', scenes: [
    { say: 'Hier ist ein rechtwinkliges Dreieck. Die beiden Seiten am rechten Winkel heißen Katheten, a und b. Die längste Seite, gegenüber dem rechten Winkel, ist die Hypotenuse c.', svg: P('M200 290 L440 290 L200 110 Z', { c: N, w: 5, d: 0.2 }) + Rc(200, 266, 24, 24, { c: R, w: 3, d: 1 }) + C(212, 278, 3, { fill: R, d: 1.1 }) + T(320, 322, 'a', { s: 28, c: B, d: 1.4 }) + T(178, 210, 'b', { s: 28, c: G, d: 1.7 }) + T(338, 186, 'c', { s: 28, c: '#E8A400', d: 2 }) + T(470, 120, 'a, b = Katheten', { s: 20, a: 'start', d: 2.4 }) + T(470, 155, 'c = Hypotenuse', { s: 20, a: 'start', c: '#B07800', d: 2.8 }) + T(470, 180, '(längste Seite)', { s: 15, a: 'start', c: S, w: 700, d: 3 }) },
    { say: 'Jetzt zeichnen wir über jede Seite ein Quadrat. Ihre Flächen heißen a Quadrat, b Quadrat und c Quadrat.', svg: triSquares(['a²', 'b²', 'c²'], 0.2) },
    { say: 'Bei a gleich vier und b gleich drei gilt: sechzehn plus neun gleich fünfundzwanzig. Und fünfundzwanzig ist genau c Quadrat. Also ist c gleich fünf.', svg: triSquares(['16', '9', '25'], 0) + T(560, 140, 'a = 4, b = 3', { s: 20, d: 2 }) + T(560, 195, '16 + 9 = 25', { s: 26, d: 2.6 }) + T(560, 250, 'c = 5', { s: 30, c: G, w: 900, d: 3.2 }) },
    { say: 'Das ist der Satz des Pythagoras: a Quadrat plus b Quadrat gleich c Quadrat. Die Hypotenuse berechnest du mit der Wurzel.', svg: Rc(100, 80, 440, 100, { fill: '#FFF8E1', c: Y, w: 4, r: 22 }) + T(320, 148, 'a² + b² = c²', { s: 52, w: 900, d: 0.3 }) + T(320, 265, 'c = √(a² + b²)', { s: 38, c: B, d: 1.4 }) },
    { say: 'Ein Beispiel: Eine fünf Meter lange Leiter lehnt an einer Wand. Ihr Fuß steht drei Meter von der Wand weg. Fünf Quadrat minus drei Quadrat sind sechzehn. Die Wurzel aus sechzehn ist vier. Die Leiter reicht vier Meter hoch.', svg: Rc(150, 50, 22, 250, { fill: '#D9DEE8' }) + L(90, 300, 420, 300, { w: 4, k: 'f' }) + L(172, 80, 337, 300, { c: W, w: 8, d: 0.4 }) + T(282, 180, '5 m', { s: 22, c: W, d: 1 }) + T(255, 328, '3 m', { s: 22, d: 1.3 }) + T(130, 195, 'h', { s: 24, c: B, a: 'end', d: 1.6 }) + T(400, 110, 'h² = 5² − 3²', { s: 26, a: 'start', d: 2.2 }) + T(400, 165, '= 25 − 9 = 16', { s: 26, a: 'start', d: 3 }) + T(400, 225, 'h = 4 m', { s: 32, a: 'start', c: G, w: 900, d: 3.8 }) },
    { say: 'Merke: Der Satz des Pythagoras gilt nur in rechtwinkligen Dreiecken. c ist immer die längste Seite, gegenüber dem rechten Winkel.', svg: merke([['Nur im rechtwinkligen Dreieck!'], ['a² + b² = c²'], ['c liegt gegenüber dem rechten Winkel', 21, B]]) }
  ] };
  V['lineare-funktionen'] = { title: 'Lineare Funktionen', fach: 'Mathe', klasse: '8', scenes: [
    { say: 'Eine lineare Funktion ist im Koordinatensystem eine Gerade. Sie hat immer die Form y gleich m mal x plus b.', svg: axes(0) + Rc(360, 60, 220, 64, { fill: '#EEF6FF', r: 16, d: 0.6 }) + T(470, 103, 'y = m·x + b', { s: 32, w: 900, c: B, d: 0.8 }) },
    { say: 'Das b ist der y-Achsenabschnitt. Dort schneidet die Gerade die y-Achse. Bei y gleich zwei x plus eins ist b gleich eins, also der Punkt null, eins.', svg: axes(0) + T(470, 90, 'y = 2x + 1', { s: 30, d: 0.2 }) + T(470, 130, 'b = 1', { s: 26, c: R, d: 0.8 }) + dot(0, 1, R, 1.2, '(0|1)') },
    { say: 'Das m ist die Steigung. m gleich zwei heißt: gehe eins nach rechts und zwei nach oben. Das ist das Steigungsdreieck.', svg: axes(0) + T(470, 90, 'm = 2', { s: 30, c: G, d: 0.2 }) + dot(0, 1, R, 0) + L(X(0), Yc(1), X(1), Yc(1), { c: B, w: 4, d: 0.6 }) + T(X(0.5), Yc(1) + 22, '1', { s: 20, c: B, d: 1 }) + L(X(1), Yc(1), X(1), Yc(3), { c: G, w: 4, d: 1.3 }) + T(X(1) + 16, Yc(2) + 6, '2', { s: 20, c: G, a: 'start', d: 1.8 }) + dot(1, 3, R, 2.2, '(1|3)') },
    { say: 'Wiederholst du das, findest du immer neue Punkte: eins, drei und zwei, fünf. Verbindest du sie, hast du die Gerade.', svg: axes(0) + dot(0, 1, R, 0.1) + dot(1, 3, R, 0.4, '(1|3)') + dot(2, 5, R, 0.7, '(2|5)') + L(X(-0.2), Yc(0.6), X(2.45), Yc(5.9), { c: B, w: 4, d: 1.2 }) + T(470, 90, 'y = 2x + 1', { s: 30, c: B, d: 2 }) },
    { say: 'Ist m negativ, fällt die Gerade. Bei y gleich minus x plus vier geht es pro Schritt nach rechts eins nach unten.', svg: axes(0) + T(470, 90, 'y = −x + 4', { s: 30, c: R, d: 0.2 }) + dot(0, 4, R, 0.5, '(0|4)') + L(X(-0.2), Yc(4.2), X(4.4), Yc(-0.4), { c: R, w: 4, d: 1 }) + L(X(1), Yc(3), X(2), Yc(3), { c: B, w: 3, d: 1.9 }) + L(X(2), Yc(3), X(2), Yc(2), { c: G, w: 3, d: 2.3 }) + T(X(1.5), Yc(3) - 10, '1', { s: 18, c: B, d: 2.1 }) + T(X(2) + 12, Yc(2.5) + 6, '−1', { s: 18, c: G, a: 'start', d: 2.5 }) },
    { say: 'Merke: b ist der Punkt auf der y-Achse. m sagt, wie viel es nach oben oder unten geht, wenn du eins nach rechts gehst. Ist m positiv, steigt die Gerade. Ist m negativ, fällt sie.', svg: merke([['b: Schnittpunkt mit der y-Achse'], ['m: 1 nach rechts, m nach oben'], ['m > 0 steigt, m < 0 fällt', 23, B]]) }
  ] };
  window.LUMO_VIDEOS = V;
})();
