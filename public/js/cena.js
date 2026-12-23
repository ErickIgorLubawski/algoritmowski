/* Motor da cena do Erick de costas no computador. Três roteiros:
   janela  - o tempo passa lá fora, pela janela, e a janela vira o espaço
   zoom    - a câmera se afasta: sala, prédio, cidade, Terra, galáxia, e volta (ideia do filme Powers of Ten)
   silhueta - versão gráfica: silhueta preta, um círculo que vira sol, lua, tempestade, Terra e galáxia, e faixas de palavras */
window.CenaErick = function (cv, Algo) {
  const { lim, mix, suave } = Algo;
  const VW = 1600, VH = 1000;                       // cena virtual
  const FOCO = { x: 960, y: 600 };                  // cabeça e monitor
  const JAN = { x: 170, y: 40, w: 1360, h: 610 };   // a janela grande à frente dele
  const CUBO = { x: 690, y: 676, l: 48 };           // cubo mágico na mesa
  const g = cv.getContext("2d");
  let w = 0, h = 0, dpr = 1, largo = false, relogio = 0, intro = 1, modo = "janela", sub = null, buf = null, forte = false;

  // números pseudoaleatórios fixos, para a cena ser sempre a mesma
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const cor = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join()})`; };
  const corA = (c, a) => { const x = hex(c); return `rgba(${x.join()},${a})`; };

  // céu: [p, topo, base]
  const CEU = [[0, "#7fc2ec", "#f6dcaa"], [.12, "#3f93da", "#c4e4f4"], [.2, "#3b3a78", "#f39250"], [.27, "#0a0f26", "#26305a"],
    [.34, "#080b1c", "#1a2140"], [.38, "#16191f", "#343a43"], [.47, "#1a1c22", "#3b3f47"], [.5, "#2a1d2b", "#7c3a36"],
    [.58, "#1f1622", "#5a2c30"], [.74, "#1c2440", "#e9a46a"], [.77, "#7fc2ec", "#f6dcaa"], [1, "#7fc2ec", "#f6dcaa"]];
  const ceu = p => { for (let i = 1; i < CEU.length; i++) if (p <= CEU[i][0]) { const [a, t1, b1] = CEU[i - 1], [b, t2, b2] = CEU[i], t = (p - a) / (b - a); return [cor(t1, t2, t), cor(b1, b2, t)]; } return [CEU[0][1], CEU[0][2]]; };
  const faixa = (p, a, b, c, d) => suave(a, b, p) * (1 - suave(c, d, p));

  // peças fixas
  const ESTRELAS = Array.from({ length: 170 }, (_, i) => ({ x: rnd(i), y: rnd(i + 500), r: .4 + rnd(i + 900) * 1.3, t: rnd(i + 1300) * 6 }));
  const PREDIOS = []; for (let x = 0, i = 0; x < 1; i++) { const l = .025 + rnd(i + 40) * .05; PREDIOS.push({ x, l, a: .07 + rnd(i + 80) * .17, j: i }); x += l + .004; }
  const NUVENS = Array.from({ length: 9 }, (_, i) => ({ x: rnd(i + 2000), y: .08 + rnd(i + 2100) * .32, s: .6 + rnd(i + 2200) * .9, v: .006 + rnd(i + 2300) * .01 }));
  const GALAXIA = Array.from({ length: 760 }, (_, i) => { const braco = i % 2, r = Math.pow(rnd(i + 3000), .7), a = r * 7.5 + braco * Math.PI + (rnd(i + 3500) - .5) * .7; return { r, a, b: .35 + rnd(i + 4000) * .65 }; });
  const TERRA = Array.from({ length: 60 }, (_, i) => { const c = Math.floor(i / 10); return { lon: c * 1.05 + rnd(i + 5000) * .55, lat: (rnd(c + 5100) - .5) * 1.6 + (rnd(i + 5150) - .5) * .5, r: .06 + rnd(i + 5200) * .09 }; });
  const SINAIS = ["{ }", "</>", "λ", "∞", "Σ", "π", "E=mc²", "if", "01", "Δt", "?", "∫", "#", "=>", "ψ", "∅", "( )", "AI", "★", "→"];
  const CORES = ["#ffd400", "#22c55e", "#e0142c", "#ffffff", "#7fc2ec"];
  const CODIGO = Array.from({ length: 40 }, (_, i) => ({ ind: Math.floor(rnd(i + 6000) * 4), l: .2 + rnd(i + 6100) * .6, c: CORES[Math.floor(rnd(i + 6200) * 4)] }));

  function medir() {
    const b = cv.getBoundingClientRect(); w = b.width; h = b.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); largo = w >= 900;
  }

  // enquadramento: escala e deslocamento da cena virtual na tela
  function camera() {
    if (largo) {
      const k = Math.max(.74 * h / VH, .5 * w / VW);
      return { k, x: w * .64 - FOCO.x * k, y: h * .54 - FOCO.y * k };
    }
    const k = Math.max(.5 * w / 520, .44 * h / FOCO.y);
    return { k, x: w * .5 - FOCO.x * k, y: h * .44 - FOCO.y * k };
  }

  /* ---------- lá fora ---------- */
  function mundo(p, r, t, luz) {
    const [c1, c2] = ceu(p), m = g.createLinearGradient(0, r.y, 0, r.y + r.h); m.addColorStop(0, c1); m.addColorStop(1, c2);
    g.fillStyle = m; g.fillRect(r.x, r.y, r.w, r.h);
    const U = r.w / JAN.w; // unidade da janela

    const noite = faixa(p, .22, .28, .56, .62);
    if (noite > 0) for (const s of ESTRELAS) { g.globalAlpha = noite * (.55 + .45 * Math.sin(t * 1.3 + s.t)); g.fillStyle = "#fff"; g.fillRect(r.x + s.x * r.w, r.y + s.y * r.h * .7, s.r * U * 1.6, s.r * U * 1.6); }
    g.globalAlpha = 1;

    // sol de manhã até o pôr do sol
    const sol = 1 - suave(.2, .25, p);
    if (sol > 0) { const a = lim(p / .24), x = r.x + mix(.12, .9, a) * r.w, y = r.y + (.62 - Math.sin(a * Math.PI) * .45) * r.h, R = 46 * U;
      const halo = g.createRadialGradient(x, y, R * .4, x, y, R * 4); halo.addColorStop(0, `rgba(255,238,190,${.55 * sol})`); halo.addColorStop(1, "rgba(255,238,190,0)"); g.fillStyle = halo; g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = cor("#fff6d6", "#ffb15c", suave(.12, .22, p)); g.globalAlpha = sol; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.globalAlpha = 1; }
    // lua
    const lua = faixa(p, .25, .3, .36, .4);
    if (lua > 0) { const x = r.x + r.w * .78, y = r.y + r.h * .2, R = 30 * U; g.globalAlpha = lua; g.fillStyle = "#f1eedf"; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = cor("#0a0f26", "#16191f", suave(.34, .4, p)); g.beginPath(); g.arc(x + R * .42, y - R * .2, R * .86, 0, 7); g.fill(); g.globalAlpha = 1; }

    // nuvens: mais escuras e mais grossas na tempestade
    const tempo = faixa(p, .33, .38, .48, .53), nv = .55 + tempo * .45;
    for (const n of NUVENS) { const x = r.x + ((n.x + t * n.v) % 1.3 - .15) * r.w, y = r.y + n.y * r.h, s = n.s * 70 * U * (1 + tempo * .7);
      g.fillStyle = tempo > .1 ? `rgba(${Math.round(mix(240, 52, tempo))},${Math.round(mix(240, 56, tempo))},${Math.round(mix(245, 64, tempo))},${nv})` : `rgba(255,255,255,${.62 * (1 - noite * .8)})`;
      g.beginPath(); for (const [dx, dy, rr] of [[0, 0, 1], [.9, .15, .75], [-.9, .2, .7], [.4, -.4, .7], [-.35, -.3, .6]]) { g.moveTo(x + dx * s + rr * s, y + dy * s); g.arc(x + dx * s, y + dy * s, rr * s, 0, 7); } g.fill(); }

    // cidade
    const base = r.y + r.h, acesas = faixa(p, .19, .26, .74, .77);
    g.fillStyle = cor("#2c3440", "#06080d", lim(noite + tempo));
    for (const b of PREDIOS) g.fillRect(r.x + b.x * r.w, base - b.a * r.h, b.l * r.w, b.a * r.h);
    if (acesas > 0) { g.fillStyle = `rgba(255,212,120,${acesas * .85})`;
      for (const b of PREDIOS) for (let yy = 0; yy < b.a * r.h - 14 * U; yy += 14 * U) for (let xx = 4 * U; xx < b.l * r.w - 6 * U; xx += 11 * U) if (rnd(b.j * 97 + yy + xx * 3) > .58) g.fillRect(r.x + b.x * r.w + xx, base - b.a * r.h + 8 * U + yy, 5 * U, 6 * U); }

    // gente na rua: uma manifestação passa bem na frente da janela
    const povo = faixa(p, .44, .49, .58, .62);
    if (povo > 0) {
      g.fillStyle = `rgba(255,90,60,${.22 * povo})`; g.fillRect(r.x, r.y + r.h * .45, r.w, r.h * .55);
      for (let i = 0; i < 12; i++) { const x = r.x + (((rnd(i + 7000) * .3 + t * .03 + i / 12) % 1.15) - .07) * r.w, a = Math.min(r.h * (.42 + rnd(i + 7100) * .16), 300 * U * (1 + rnd(i + 7100) * .35)), y = base + a * .08, pass = Math.sin(t * 5 + i) * a * .03;
        g.globalAlpha = povo; g.fillStyle = "#0b0a0c";
        g.beginPath(); g.arc(x, y - a, a * .11, 0, 7); g.fill();
        g.beginPath(); g.moveTo(x - a * .16, y - a * .2); g.quadraticCurveTo(x - a * .18, y - a * .82, x, y - a * .86); g.quadraticCurveTo(x + a * .18, y - a * .82, x + a * .16, y - a * .2); g.closePath(); g.fill();
        if (i % 2 === 0) { const px = x + a * .14; g.fillRect(px - a * .012, y - a * 1.32, a * .024, a * .7 + pass); g.fillStyle = ["#ffd400", "#ffffff", "#e0142c", "#22c55e"][(i / 2) % 4]; g.fillRect(px - a * .2, y - a * 1.5 + pass, a * .4, a * .24); g.fillStyle = "#0b0a0c"; g.font = `900 ${a * .15}px "Archivo Exp",Archivo,sans-serif`; g.textAlign = "center"; g.fillText(["?", "!", "IA", "∞", "+", "≠"][(i / 2) % 6], px, y - a * 1.33 + pass); }
        else { g.fillRect(x + a * .12, y - a * .7 + pass, a * .05, a * .32); } }
      g.globalAlpha = 1;
    }

    // chuva e relâmpago
    if (tempo > 0) {
      g.strokeStyle = `rgba(190,210,230,${.45 * tempo})`; g.lineWidth = 1.3 * U; g.beginPath();
      for (let i = 0; i < 140; i++) { const x = r.x + rnd(i + 8000) * r.w, y = r.y + ((rnd(i + 8100) + t * (1.6 + rnd(i) * .6)) % 1) * r.h; g.moveTo(x, y); g.lineTo(x - 7 * U, y + 26 * U); } g.stroke();
      if (luz > 0) { g.fillStyle = `rgba(235,240,255,${luz * .55})`; g.fillRect(r.x, r.y, r.w, r.h);
        g.strokeStyle = `rgba(255,255,255,${luz})`; g.lineWidth = 3 * U; g.beginPath(); let x = r.x + r.w * (.3 + rnd(Math.floor(t * .5)) * .5), y = r.y; g.moveTo(x, y); for (let i = 0; i < 7; i++) { x += (rnd(i + Math.floor(t)) - .5) * 70 * U; y += r.h * .09; g.lineTo(x, y); } g.stroke(); }
    }
  }

  /* ---------- espaço: a Terra girando e a galáxia ---------- */
  function espaco(p, t, a) {
    g.fillStyle = "#04050b"; g.fillRect(0, 0, w, h);
    for (const s of ESTRELAS) { g.globalAlpha = a * (.4 + .6 * Math.sin(t + s.t * 3) ** 2); g.fillStyle = "#fff"; g.fillRect(s.x * w, s.y * h, s.r * 1.4, s.r * 1.4); }
    g.globalAlpha = a;
    const z = suave(.615, .67, p) * (1 - suave(.675, .725, p)); // 0 = perto da Terra, 1 = longe
    const cx = largo ? w * .64 : w * .5, cy = largo ? h * .5 : h * .42, M = Math.min(w, h);
    // galáxia ao fundo
    const gal = suave(.35, .85, z);
    if (gal > 0) { const G = M * mix(2.6, .55, z), rot = t * .05; g.globalCompositeOperation = "lighter";
      for (const s of GALAXIA) { const rr = s.r * G, an = s.a + rot, x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * .42; g.globalAlpha = a * gal * s.b * (1 - s.r * .6); g.fillStyle = s.r < .18 ? "#fff3d6" : s.r < .5 ? "#c9b8ff" : "#7fc2ec"; g.fillRect(x, y, 1.6 + (1 - s.r) * 2, 1.6 + (1 - s.r) * 2); }
      const n = g.createRadialGradient(cx, cy, 0, cx, cy, G * .3); n.addColorStop(0, `rgba(255,236,200,${.5 * gal * a})`); n.addColorStop(1, "rgba(255,236,200,0)"); g.fillStyle = n; g.globalAlpha = 1; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over"; }
    // Terra: começa como horizonte enorme, vira um ponto, volta
    const R = M * 1.25 * Math.pow(.012, z), ty = mix(cy + R * .78, cy, suave(0, .25, z)), rot = t * .25 + p * 14;
    g.globalAlpha = a;
    const at = g.createRadialGradient(cx, ty, R * .95, cx, ty, R * 1.18); at.addColorStop(0, "rgba(120,190,255,.55)"); at.addColorStop(1, "rgba(120,190,255,0)"); g.fillStyle = at; g.beginPath(); g.arc(cx, ty, R * 1.18, 0, 7); g.fill();
    const oc = g.createRadialGradient(cx - R * .3, ty - R * .3, R * .1, cx, ty, R); oc.addColorStop(0, "#2f7fd0"); oc.addColorStop(1, "#0b2a55"); g.fillStyle = oc; g.beginPath(); g.arc(cx, ty, R, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(cx, ty, R, 0, 7); g.clip(); g.fillStyle = "#3f9b5a";
    for (const c of TERRA) { const l = c.lon + rot, f = Math.cos(l); if (f <= 0) continue; const x = cx + Math.sin(l) * Math.cos(c.lat) * R, y = ty - Math.sin(c.lat) * R * .9, rr = c.r * R * (.4 + .6 * f); g.beginPath(); g.ellipse(x, y, rr * f, rr, 0, 0, 7); g.fill(); }
    const sombra = g.createLinearGradient(cx - R, 0, cx + R, 0); sombra.addColorStop(0, "rgba(0,0,10,0)"); sombra.addColorStop(.62, "rgba(0,0,10,.05)"); sombra.addColorStop(1, "rgba(0,0,10,.75)"); g.fillStyle = sombra; g.fillRect(cx - R, ty - R, R * 2, R * 2);
    g.restore(); g.globalAlpha = 1;
    // camadas de código atravessando o espaço-tempo
    const cod = faixa(p, .6, .64, .7, .74);
    if (cod > 0) { g.font = `500 ${Math.max(11, M * .018)}px ui-monospace,Menlo,monospace`; g.textAlign = "left";
      for (let i = 0; i < 14; i++) { const y = (i / 14) * h + ((t * 18 + i * 37) % (h / 14)), x = ((rnd(i + 9000) * w + t * 40 * (i % 2 ? 1 : -1)) % (w + 300)) - 150; g.fillStyle = corA(CORES[i % 4], .28 * cod * a); g.fillText(["const tempo = espaco * relatividade;", "while (mundo.gira) { criar(); }", "if (caos) return arte;", "agente.pensar(contexto)", "for (const pessoa of sociedade)", "// a complexidade também tem padrão"][i % 6], x, y); } }
  }

  /* ---------- a sala, a mesa e o Erick ---------- */
  function sala(p, t, ambiente, luz, abertura, tela) {
    const parede = cor("#2b2622", "#0f0d0c", ambiente);
    // parede em volta da janela
    g.fillStyle = parede; g.globalAlpha = 1 - abertura; g.beginPath(); g.rect(-400, -400, VW + 800, VH + 800); g.rect(JAN.x, JAN.y, JAN.w, JAN.h); g.fill("evenodd");
    // caixilho
    g.strokeStyle = cor("#4a423b", "#1b1816", ambiente); g.lineWidth = 14; g.strokeRect(JAN.x, JAN.y, JAN.w, JAN.h); g.lineWidth = 8; g.beginPath(); g.moveTo(JAN.x + JAN.w / 2, JAN.y); g.lineTo(JAN.x + JAN.w / 2, JAN.y + JAN.h); g.stroke();
    // prateleira com livros e o quadro
    g.fillStyle = cor("#5b3a20", "#24170d", ambiente); g.fillRect(40, 300, 110, 10);
    for (let i = 0; i < 6; i++) { g.fillStyle = cor(["#c94b3a", "#e8c547", "#3a7bbf", "#f2efe8", "#2f8f55", "#d97a2b"][i], "#141210", ambiente * .7); g.fillRect(48 + i * 16, 248 + (i % 3) * 6, 13, 52 - (i % 3) * 6); }
    g.globalAlpha = 1;

    // brilho da tela no ar
    const brilho = g.createRadialGradient(960, 560, 30, 960, 600, 620); brilho.addColorStop(0, `rgba(120,200,255,${.16 + ambiente * .2})`); brilho.addColorStop(1, "rgba(120,200,255,0)"); g.fillStyle = brilho; g.fillRect(200, 100, 1520, 1000);
    // luminária quente à noite
    const lamp = faixa(p, .24, .3, .74, .77) * (1 - abertura);
    if (lamp > 0) { const l = g.createRadialGradient(470, 610, 10, 470, 640, 360); l.addColorStop(0, `rgba(255,190,110,${.42 * lamp})`); l.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = l; g.fillRect(100, 300, 800, 700); }

    // mesa
    g.fillStyle = cor("#6a4326", "#2a1a0f", ambiente); g.beginPath(); g.moveTo(330, 700); g.lineTo(1560, 700); g.lineTo(1640, 760); g.lineTo(250, 760); g.closePath(); g.fill();
    g.fillStyle = cor("#3c2414", "#140c07", ambiente); g.fillRect(250, 760, 1390, 30);
    g.fillStyle = cor("#1d1612", "#0c0908", ambiente); g.fillRect(-400, 790, VW + 800, 800);
    // luminária
    g.strokeStyle = cor("#cfc8bf", "#3a3633", ambiente); g.lineWidth = 7; g.beginPath(); g.moveTo(440, 700); g.lineTo(470, 560); g.lineTo(530, 520); g.stroke();
    g.fillStyle = cor("#e0dbd4", "#403b37", ambiente); g.beginPath(); g.moveTo(505, 505); g.lineTo(575, 530); g.lineTo(548, 566); g.closePath(); g.fill();
    if (lamp > 0) { g.fillStyle = `rgba(255,220,150,${lamp})`; g.beginPath(); g.ellipse(560, 552, 18, 7, .4, 0, 7); g.fill(); }
    // ampulheta: a areia acompanha a rolagem
    const am = { x: 1330, y: 640 }, ar = lim(p / .77);
    g.strokeStyle = cor("#d8d2c8", "#4a4540", ambiente); g.lineWidth = 4; g.strokeRect(am.x - 22, am.y - 2, 44, 4); g.strokeRect(am.x - 22, am.y + 58, 44, 4);
    g.fillStyle = "rgba(220,235,245,.18)"; g.beginPath(); g.moveTo(am.x - 16, am.y + 2); g.lineTo(am.x + 16, am.y + 2); g.lineTo(am.x + 2, am.y + 30); g.lineTo(am.x + 16, am.y + 58); g.lineTo(am.x - 16, am.y + 58); g.lineTo(am.x - 2, am.y + 30); g.closePath(); g.fill();
    g.fillStyle = "#e9c46a"; g.beginPath(); const tp = 26 * (1 - ar); g.moveTo(am.x - 14 * (tp / 26) - 1, am.y + 30 - tp); g.lineTo(am.x + 14 * (tp / 26) + 1, am.y + 30 - tp); g.lineTo(am.x, am.y + 31); g.closePath(); g.fill();
    g.beginPath(); const bt = 24 * ar; g.moveTo(am.x - 15, am.y + 58); g.lineTo(am.x + 15, am.y + 58); g.lineTo(am.x, am.y + 58 - bt); g.closePath(); g.fill(); if (ar < 1) g.fillRect(am.x - 1, am.y + 30, 2, 28);
    // caneca
    g.fillStyle = cor("#f2efe8", "#3b3734", ambiente); g.fillRect(1185, 650, 46, 54); g.strokeStyle = g.fillStyle; g.lineWidth = 7; g.beginPath(); g.arc(1236, 676, 13, -1.4, 1.4); g.stroke();
    if (p < .3) { g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 2; i++) { const x = 1200 + i * 16, o = Math.sin(t * 2 + i) * 5; g.moveTo(x, 640); g.bezierCurveTo(x + o, 620, x - o, 605, x + o, 585); } g.stroke(); }

    // monitor
    const mx = 760, my = 400, mw = 440, mh = 262;
    g.fillStyle = cor("#d9dcdf", "#3a3d40", ambiente); g.fillRect(940, my + mh + 30, 40, 40); g.fillRect(900, 694, 120, 8);
    g.fillStyle = cor("#e8eaec", "#4a4d50", ambiente); g.beginPath(); g.roundRect(mx - 12, my - 12, mw + 24, mh + 58, 14); g.fill();
    g.fillStyle = "#0b1220"; g.fillRect(mx, my, mw, mh);
    g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip();
    const passo = 15, rol = (t * 22 + p * 900) % passo, ini = Math.floor((t * 22 + p * 900) / passo);
    for (let i = 0; i < mh / passo + 2; i++) { const c = CODIGO[(ini + i) % CODIGO.length], y = my + 10 + i * passo - rol; g.fillStyle = corA(c.c, .85); g.fillRect(mx + 16 + c.ind * 18, y, c.l * (mw - 60 - c.ind * 18), 6); }
    g.fillStyle = `rgba(255,255,255,${.06 + tela * .25})`; g.fillRect(mx, my, mw, mh);
    g.restore();

    // teclado e mouse
    g.fillStyle = cor("#f3f4f5", "#4a4c4f", ambiente); g.beginPath(); g.roundRect(820, 716, 290, 30, 6); g.fill(); g.beginPath(); g.ellipse(1160, 730, 18, 12, 0, 0, 7); g.fill();

    // cubo mágico embaralhado (o cubo 3D toma o lugar dele depois)
    if (!(p > .772 && !Algo.sem3d)) {
      const s = CUBO.l, x = CUBO.x, y = CUBO.y, f = [["#e0142c", "#ffd400", "#12b244", "#ffffff", "#1668d8", "#ff6a1a"]];
      const pinta = (pts, i) => { g.fillStyle = f[0][(i * 7 + 3) % 6]; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); };
      g.fillStyle = "#101214"; g.beginPath(); g.moveTo(x, y - s * .55); g.lineTo(x + s * .5, y - s * .3); g.lineTo(x + s * .5, y + s * .3); g.lineTo(x, y + s * .55); g.lineTo(x - s * .5, y + s * .3); g.lineTo(x - s * .5, y - s * .3); g.closePath(); g.fill();
      const q = s / 3 * .92;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
        const tx = x + (a - b) * s * .16, ty = y - s * .5 + (a + b) * s * .09 + s * .04; pinta([[tx, ty], [tx + q * .5, ty + q * .27], [tx, ty + q * .54], [tx - q * .5, ty + q * .27]], a * 3 + b);
        const lx = x - s * .47 + a * s * .157, ly = y - s * .2 + a * s * .09 + b * s * .17; pinta([[lx, ly], [lx + q * .44, ly + q * .25], [lx + q * .44, ly + q * .8], [lx, ly + q * .55]], a * 3 + b + 2);
        const rx = x + s * .03 + a * s * .157, ry = y + s * .05 - a * s * .09 + b * s * .17; pinta([[rx, ry], [rx + q * .44, ry - q * .25], [rx + q * .44, ry + q * .3], [rx, ry + q * .55]], a * 3 + b + 4);
      }
    }

    // o Erick, de costas
    const dig = Math.sin(t * 9) * 1.5, aro = `rgba(150,215,255,${.35 + tela * .4})`;
    g.fillStyle = "#171513"; // cadeira
    g.beginPath(); g.roundRect(790, 830, 340, 700, 30); g.fill();
    g.fillStyle = "#1c1a19"; // moletom
    g.beginPath(); g.moveTo(752, 1400); g.lineTo(760, 1010); g.bezierCurveTo(760, 820, 800, 735, 880, 712); g.lineTo(1040, 712); g.bezierCurveTo(1120, 735, 1160, 820, 1160, 1010); g.lineTo(1168, 1400); g.closePath(); g.fill();
    // braços até o teclado
    g.beginPath(); g.moveTo(800, 790); g.bezierCurveTo(770, 760, 800, 735, 850, 728 + dig); g.lineTo(870, 742); g.bezierCurveTo(840, 760, 830, 790, 830, 820); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(1120, 790); g.bezierCurveTo(1150, 760, 1120, 735, 1070, 728 - dig); g.lineTo(1050, 742); g.bezierCurveTo(1080, 760, 1090, 790, 1090, 820); g.closePath(); g.fill();
    // capuz caído nas costas
    g.fillStyle = "#24211f"; g.beginPath(); g.moveTo(880, 712); g.bezierCurveTo(900, 790, 1020, 790, 1040, 712); g.closePath(); g.fill();
    g.strokeStyle = aro; g.lineWidth = 3; g.beginPath(); g.moveTo(762, 960); g.bezierCurveTo(762, 820, 800, 738, 880, 714); g.moveTo(1040, 714); g.bezierCurveTo(1120, 738, 1158, 820, 1158, 960); g.stroke();
    // pescoço e nuca, de costas
    g.fillStyle = "#b98a6c"; g.fillRect(940, 670, 40, 46);
    g.fillStyle = "#1a120e"; g.beginPath(); g.ellipse(960, 636, 60, 66, 0, 0, 7); g.fill(); // cabelo da nuca
    g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 3; g.beginPath(); for (let i = -3; i <= 3; i++) { g.moveTo(960 + i * 12, 650); g.quadraticCurveTo(960 + i * 14, 680, 960 + i * 9, 700); } g.stroke();
    g.fillStyle = "#b98a6c"; g.beginPath(); g.ellipse(899, 646, 9, 17, -.25, 0, 7); g.ellipse(1021, 646, 9, 17, .25, 0, 7); g.fill(); // orelhas
    g.strokeStyle = "#0a0a0a"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(903, 630); g.lineTo(872, 626); g.moveTo(1017, 630); g.lineTo(1048, 626); g.stroke(); // hastes dos óculos
    g.fillStyle = "#0e0e0f"; g.beginPath(); g.ellipse(960, 622, 72, 62, 0, Math.PI, 0); g.lineTo(1032, 636); g.quadraticCurveTo(960, 650, 888, 636); g.closePath(); g.fill(); // boné cobrindo a cabeça
    g.fillStyle = "#1a120e"; g.beginPath(); g.moveTo(940, 640); g.quadraticCurveTo(960, 612, 980, 640); g.closePath(); g.fill(); // abertura de trás do boné
    g.strokeStyle = "#2c2c2e"; g.lineWidth = 4; g.beginPath(); g.moveTo(936, 628); g.lineTo(984, 628); g.stroke(); // regulagem
    g.strokeStyle = aro; g.lineWidth = 2.5; g.beginPath(); g.ellipse(960, 622, 72, 62, 0, Math.PI * 1.04, Math.PI * 1.96); g.stroke();
    // relâmpago ilumina a sala por um instante
    if (luz > 0) { g.fillStyle = `rgba(220,230,255,${luz * .22})`; g.fillRect(-400, -400, VW + 800, VH + 800); }
  }

  /* ---------- o que sai da tela e da cabeça ---------- */
  function ideias(p, t, forca) {
    g.textAlign = "center";
    const n = Math.round(18 + forca * 26);
    for (let i = 0; i < n; i++) {
      const vida = 7 + rnd(i + 100) * 4, idade = (t + rnd(i + 200) * vida) % vida, f = idade / vida;
      const daCabeca = i % 3 === 0, ox = daCabeca ? 960 : 800 + rnd(i + 300) * 360, oy = daCabeca ? 570 : 400;
      const ang = (rnd(i + 400) - .5) * 2.4, dist = f * (520 + rnd(i + 500) * 380);
      const x = ox + Math.sin(ang) * dist * 1.3 + Math.sin(t * .7 + i) * 18, y = oy - Math.cos(ang) * dist * .85 - f * 60;
      const a = Math.sin(f * Math.PI) * (.55 + forca * .45), tam = 16 + rnd(i + 600) * 22 + f * 14;
      g.globalAlpha = a; g.fillStyle = CORES[i % CORES.length]; g.font = `800 ${tam}px Archivo,sans-serif`;
      g.save(); g.translate(x, y); g.rotate((rnd(i + 700) - .5) * .6 + f * (rnd(i + 800) - .5)); g.fillText(SINAIS[i % SINAIS.length], 0, 0); g.restore();
    }
    g.globalAlpha = 1;
  }


  /* ---------- prédio em volta da sala (roteiro zoom) ---------- */
  function predio(p, ambiente) {
    const acesas = faixa(p, .19, .26, .74, .77);
    g.fillStyle = cor("#3a3330", "#121010", ambiente); g.beginPath(); g.rect(-1500, -2600, 4600, 3700); g.rect(0, 0, VW, VH); g.fill("evenodd");
    for (let i = -1; i <= 2; i++) for (let j = -3; j <= 0; j++) { if (i >= 0 && i <= 1 && j === 0) continue; const x = -1300 + (i + 1) * 1150 + 100, y = -2400 + (j + 3) * 820 + 60;
      if (x > -100 && x < VW && y > -200 && y < VH) continue;
      g.fillStyle = rnd(i * 31 + j * 7 + 3) > .45 ? `rgba(255,212,120,${.25 + acesas * .6})` : cor("#5a6d7d", "#0d1420", ambiente); g.fillRect(x, y, 900, 560); }
    g.fillStyle = "#0b0a09"; g.fillRect(-1500, 1100, 4600, 60);
  }

  /* ---------- roteiro silhueta: o círculo muda, ele fica ---------- */
  const FAIXAS = ["CÓDIGO · ARTE · FILOSOFIA · SOCIEDADE · ", "TEMPO · ESPAÇO · RELATIVIDADE · CAOS · ", "PESSOAS · CONFRONTOS · IDEIAS · FUTURO · ", "DADOS · AGENTES · LLM · HARNESS · "];
  function silhueta(p, t, T, luz) {
    const [c1, c2] = ceu(p);
    g.fillStyle = c2; g.fillRect(0, 0, w, h); const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, c1); m.addColorStop(1, "rgba(16,14,13,.6)"); g.fillStyle = m; g.fillRect(0, 0, w, h);
    // faixas de palavras atrás dele
    g.textAlign = "left"; const fs = Math.max(26, Math.min(w, h) * .085);
    g.font = `900 ${fs}px "Archivo Exp","Arial Black",sans-serif`;
    FAIXAS.forEach((f, i) => { const y = h * (.16 + i * .2), lw = g.measureText(f).width, off = ((t * 30 + p * 2600) * (i % 2 ? -1 : 1)) % lw;
      g.fillStyle = `rgba(255,255,255,${(forte ? .2 : .07) + faixa(p, .55, .62, .7, .76) * .1})`; for (let x = -lw + (off > 0 ? off - lw : off); x < w + lw; x += lw) g.fillText(f, x, y); });
    // o círculo
    const cx = T.x + 960 * T.k, cy = T.y + 470 * T.k, R = mix(Math.min(w * .44, h * .3, 420 * T.k), Math.hypot(w, h), suave(.655, .7, p) * (1 - suave(.705, .735, p)));
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const fases = [[0, .22, "#ffd400", "#ff9d2e"], [.22, .34, "#f1eedf", "#c9c4b4"], [.34, .48, "#3b3f47", "#1a1c22"], [.48, .58, "#e0142c", "#8d1226"], [.58, .76, "#04050b", "#04050b"], [.76, 1, "#ffd400", "#ff9d2e"]];
    const f = fases.find(x => p < x[1]) || fases[0], cg = g.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R); cg.addColorStop(0, f[2]); cg.addColorStop(1, f[3]); g.fillStyle = cg; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    if (p >= .22 && p < .34) { g.fillStyle = "rgba(0,0,0,.08)"; [[.3, -.2, .18], [-.35, .25, .12], [.05, .45, .09]].forEach(([a, b, r]) => { g.beginPath(); g.arc(cx + a * R, cy + b * R, r * R, 0, 7); g.fill(); }); }
    if (p >= .34 && p < .48) { g.strokeStyle = `rgba(190,210,230,.5)`; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 60; i++) { const x = cx - R + rnd(i + 8000) * R * 2, y = cy - R + ((rnd(i + 8100) + t * 1.8) % 1) * R * 2; g.moveTo(x, y); g.lineTo(x - 5, y + 18); } g.stroke(); if (luz > 0) { g.fillStyle = `rgba(255,255,255,${luz * .6})`; g.fillRect(cx - R, cy - R, R * 2, R * 2); } }
    if (p >= .48 && p < .58) { g.fillStyle = "#0b0a0c"; for (let i = 0; i < 16; i++) { const x = cx - R + (((rnd(i + 7000) + t * .04 + i * .065) % 1.1) - .05) * R * 2, a = R * (.16 + rnd(i) * .05), y = cy + R * .92; g.beginPath(); g.arc(x, y - a, a * .17, 0, 7); g.fill(); g.fillRect(x - a * .17, y - a * .83, a * .34, a * .8); if (i % 3 === 0) { g.fillRect(x + a * .2, y - a * 1.5, 2, a * .9); g.fillStyle = "#ffd400"; g.fillRect(x - a * .15, y - a * 1.8, a * .7, a * .4); g.fillStyle = "#0b0a0c"; } } }
    if (p >= .58 && p < .76) { const sw = w, sh = h; w = R * 2; h = R * 2; g.translate(cx - R, cy - R); espaco(p, t, 1); g.translate(-(cx - R), -(cy - R)); w = sw; h = sh; }
    g.restore();
    g.strokeStyle = forte ? "#ffd400" : "rgba(255,255,255,.18)"; g.lineWidth = forte ? 4 : 2; g.beginPath(); g.arc(cx, cy, R + 8, 0, 7); g.stroke();
  }

  function desenhar(p, dt) {
    relogio += dt; const t = relogio;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#100e0d"; g.fillRect(0, 0, w, h);
    const c = camera();
    // descida até o cubo
    const d = suave(.77, .915, p);
    const alvo = largo ? { x: w * .62, y: h * .56, k: Math.min(190, h * .24) / CUBO.l } : { x: w * .5, y: h * .58, k: Math.min(150, w * .36) / CUBO.l };
    const ks = c.k * Math.pow(alvo.k / c.k, d), sx = mix(c.x + CUBO.x * c.k, alvo.x, d), sy = mix(c.y + CUBO.y * c.k, alvo.y, d);
    const T = { k: ks, x: sx - CUBO.x * ks, y: sy - CUBO.y * ks };

    const tempo = faixa(p, .33, .38, .48, .53);
    const pulso = Math.max(0, Math.sin(t * 1.7) * Math.sin(t * 2.9 + 1) - .8) * 5;
    const luz = lim(tempo * pulso);
    const noite = faixa(p, .22, .28, .74, .77);
    const abertura = faixa(p, .565, .615, .715, .765); // a janela vira o espaço inteiro
    const ambiente = lim(Math.max(noite, tempo) * .9 + abertura);

    if (modo === "silhueta") {
      silhueta(p, t, T, luz);
      g.save(); g.setTransform(dpr * T.k, 0, 0, dpr * T.k, dpr * T.x, dpr * T.y);
      sala(p, t, 1, luz, 1, .35);
      ideias(p, t, lim(.35 + abertura * .65) * (1 - d));
      g.restore();
    } else if (modo === "zoom" || (modo === "junte" && p >= .3 && p < .56)) {
      // a câmera se afasta: sala, prédio, cidade, Terra, galáxia; e volta
      const z = modo === "junte" ? suave(.3, .44, p) * (1 - suave(.5, .56, p)) : suave(.05, .34, p) * (1 - suave(.7, .77, p)), kz = mix(1, .085, Math.pow(z, .8));
      const fx = T.x + FOCO.x * T.k, fy = T.y + FOCO.y * T.k, k2 = T.k * kz, T2 = { k: k2, x: fx - FOCO.x * k2, y: fy - FOCO.y * k2 };
      mundo(p, { x: -w * .1, y: -h * .05, w: w * 1.2, h: Math.max(fy + 1400 * k2, h * .7) + h * .05 }, t, luz);
      const jr = { x: T2.x + JAN.x * k2, y: T2.y + JAN.y * k2, w: JAN.w * k2, h: JAN.h * k2 };
      g.save(); g.beginPath(); g.rect(jr.x, jr.y, jr.w, jr.h); g.clip(); mundo(p, jr, t, luz); g.restore();
      g.save(); g.setTransform(dpr * k2, 0, 0, dpr * k2, dpr * T2.x, dpr * T2.y);
      predio(p, ambiente);
      sala(p, t, ambiente, luz, 0, tempo * .3);
      g.restore();
      if (abertura > 0) { g.globalAlpha = abertura; espaco(p, t, 1); g.globalAlpha = 1; }
      if (abertura > .02) { // ele continua lá, programando, no meio do espaço
        g.save(); g.globalAlpha = abertura; g.setTransform(dpr * T.k * .55, 0, 0, dpr * T.k * .55, dpr * (fx - FOCO.x * T.k * .55), dpr * (fy - FOCO.y * T.k * .55 + h * .12)); sala(p, t, 1, 0, 1, .5); g.restore();
      }
      g.save(); g.setTransform(dpr * T.k, 0, 0, dpr * T.k, dpr * T.x, dpr * T.y);
      ideias(p, t, lim(.3 + abertura * .7) * (1 - d));
      g.restore();
    } else {
      // lá fora
      const jr = { x: T.x + JAN.x * T.k, y: T.y + JAN.y * T.k, w: JAN.w * T.k, h: JAN.h * T.k };
      g.save(); g.beginPath(); g.rect(jr.x, jr.y, jr.w, jr.h); g.clip(); mundo(p, jr, t, luz); g.restore();
      if (abertura > 0) { g.globalAlpha = abertura; espaco(p, t, 1); g.globalAlpha = 1; }
      // a sala por cima
      g.save(); g.setTransform(dpr * T.k, 0, 0, dpr * T.k, dpr * T.x, dpr * T.y);
      sala(p, t, ambiente, luz, abertura, tempo * .3 + abertura * .4);
      ideias(p, t, lim(.25 + abertura * .75 + faixa(p, .44, .5, .58, .62) * .4) * (1 - d));
      g.restore();
    }

    // véus para o texto
    if (!largo) { const b = T.y + 1000 * T.k, m = g.createLinearGradient(0, h * .42, 0, h); m.addColorStop(0, "rgba(16,14,13,0)"); m.addColorStop(.55, "rgba(16,14,13,.82)"); m.addColorStop(1, "rgba(16,14,13,1)"); g.fillStyle = m; g.fillRect(0, h * .42, w, h); if (b < h) { g.fillStyle = "#100e0d"; g.fillRect(0, b, w, h - b); } }
    const v = 1 - suave(.74, .84, p);
    if (largo && v > 0) { const m = g.createLinearGradient(0, 0, w * .66, 0); [[0, 1], [.2, 1], [.42, .9], [.62, .66], [.82, .24], [1, 0]].forEach(([s, o]) => m.addColorStop(s, `rgba(16,14,13,${o * v})`)); g.fillStyle = m; g.fillRect(0, 0, w * .66, h); }
    if (d > 0) {
      const m = g.createRadialGradient(sx, sy, alvo.k * 40 * d, sx, sy, Math.max(w, h) * mix(1.3, .62, d)); m.addColorStop(0, "rgba(16,14,13,0)"); m.addColorStop(1, `rgba(16,14,13,${d})`); g.fillStyle = m; g.fillRect(0, 0, w, h);
      g.fillStyle = `rgba(16,14,13,${suave(.9, 1, p) * .9})`; g.fillRect(0, 0, w, h);
    }
    // juntando as três: a silhueta e o círculo entram por cima, com a Terra e a galáxia
    if (modo === "junte") {
      const ws = faixa(p, .545, .585, .655, .695);
      if (ws > 0) {
        if (!sub) { buf = (Algo.novoCanvas || (() => document.createElement("canvas")))(); buf.getBoundingClientRect = () => ({ width: w, height: h }); sub = window.CenaErick(buf, Algo); sub.modo = "silhueta"; sub.forte = true; sub.medir(); }
        if (buf.width !== cv.width || buf.height !== cv.height) sub.medir();
        sub.desenhar(p, dt);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = ws; g.drawImage(buf, 0, 0); g.globalAlpha = 1; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    // entrada: a cena acende ao abrir a página
    if (intro < 1) { g.fillStyle = `rgba(16,14,13,${1 - suave(0, 1, intro)})`; g.fillRect(0, 0, w, h); }
    Algo.mesa = { x: sx, y: sy, s: CUBO.l * ks };
  }


  return { medir, desenhar, set modo(m) { modo = m; }, set forte(v) { forte = v; }, get modo() { return modo; }, get mesa() { return Algo.mesa; } };
};
