/* Cena 3. Uma LLM por dentro: a caixa abre, a frase vira pedaços, os pedaços atravessam as camadas,
   sai a próxima palavra. Depois o harness, a armação amarela, fecha em volta e dá controle. */
{
  const { lim, mix, suave } = Algo;
  const el = document.getElementById("ia"), cv = document.getElementById("llm");
  const itens = [...document.querySelectorAll("#passosia li")], cabeca = el.querySelector(".cabeca"), legenda = document.getElementById("passosia"), rot = [...el.querySelectorAll(".rotulo")];
  let p3; try { p3 = Algo.palco3d(cv, 1.0); } catch (e) { Algo.sem3d = true; }
  if (p3) {
    const M = (cor, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: Algo.cor(cor), metalness: 0, roughness: .4 }, o));
    const raiz = new THREE.Group(); p3.cena.add(raiz);
    const deitar = g => g.rotateX(-Math.PI / 2), add = (g, m, pai, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); pai.add(o); return o; };
    const NC = 7, LG = 2.3, GR = 6, ps = LG / GR;

    // camadas: vidro escuro com uma malha de pontos que acendem
    const vidro = M("#1c2a2f", { transparent: true, opacity: .62, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 }), borda = M("#7d8d93", { metalness: .9, roughness: .3 });
    const camadas = [], furo = Algo.contorno(LG - .04, LG - .04, .1, THREE.Path), gV = deitar(Algo.placa(LG - .04, LG - .04, .05, .1, .006)), gB = deitar(Algo.placa(LG + .03, LG + .03, .07, .12, .008, furo));
    const pt = new THREE.SphereGeometry(.05, 12, 8), mp = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), mt = new THREE.Matrix4(), cor = new THREE.Color();
    for (let c = 0; c < NC; c++) { const g = new THREE.Group(); raiz.add(g); add(gV, vidro, g); add(gB, borda, g); const i = new THREE.InstancedMesh(pt, mp, GR * GR); let n = 0; for (let x = 0; x < GR; x++) for (let z = 0; z < GR; z++) { mt.setPosition((x - 2.5) * ps, .05, (z - 2.5) * ps); i.setMatrixAt(n, mt); i.setColorAt(n++, cor.set("#223")); } g.add(i); camadas.push({ g, i }); }
    // ligações entre uma camada e a seguinte
    let s = 21; const al = () => (s = s * 16807 % 2147483647) / 2147483647, pares = []; for (let c = 0; c < NC - 1; c++) for (let k = 0; k < 26; k++) pares.push([c, Math.floor(al() * GR), Math.floor(al() * GR), Math.floor(al() * GR), Math.floor(al() * GR), al()]);
    const gl = new THREE.BufferGeometry(), pl = new Float32Array(pares.length * 6), cl = new Float32Array(pares.length * 6); gl.setAttribute("position", new THREE.BufferAttribute(pl, 3)); gl.setAttribute("color", new THREE.BufferAttribute(cl, 3));
    const fios = new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); fios.frustumCulled = false; raiz.add(fios);

    // caixa-preta: quatro lados e a tampa
    const nome = Algo.textura(512, 512, g => { g.clearRect(0, 0, 512, 512); g.fillStyle = "#f3f5f5"; g.font = '900 250px "Archivo Exp",Archivo,sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("IA", 256, 268); }); document.fonts && document.fonts.load('900 66px "Archivo Exp"').then(() => nome.pintar());
    const caixaM = M("#050506", { roughness: .3, clearcoat: .8, clearcoatRoughness: .06, envMapIntensity: .5 }), LC = LG + .2, HC = 1.72, lados = [];
    for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.rotation.y = k * Math.PI / 2; raiz.add(g); const o = add(Algo.placa(LC, HC, .06, .06, .02), caixaM, g, 0, 0, LC / 2 - .03); lados.push(o); const m = Algo.face(1.5, 1.5, .02, new THREE.MeshBasicMaterial({ map: nome, transparent: true, toneMapped: false })); m.position.z = .032; o.add(m); }
    const tampa = add(deitar(Algo.placa(LC, LC, .06, .1, .02)), caixaM, raiz, 0, HC / 2, 0);

    // palavras
    const ficha = (t, f, c, l) => { const tx = Algo.textura(Math.round(l * 260), 128, (g, w, a) => { g.fillStyle = f; g.fillRect(0, 0, w, a); g.fillStyle = c; g.font = "700 66px Archivo,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, a / 2 + 5); }); document.fonts && document.fonts.ready.then(() => tx.pintar()); const g = new THREE.Group(); add(Algo.placa(l, .5, .1, .08, .02), M(f, { roughness: .35 }), g); const m = Algo.face(l - .05, .45, .06, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.z = .052; g.add(m); raiz.add(g); return g; };
    const F = [["Vocês", .98], ["abrem", 1.0], ["amanhã", 1.22], ["?", .44]].map(([t, l]) => ({ g: ficha(t, "#f3f5f5", "#111", l), l })); let xx = -(F.reduce((a, f) => a + f.l, 0) + .24) / 2; F.forEach(f => { f.x = xx + f.l / 2; xx += f.l + .08; });
    const inteira = ficha("Vocês abrem amanhã?", "#f3f5f5", "#111", 3.3), saida = [["Abrimos", "#22c55e", "#04160b", 1.3], ["Sim", "#2a3236", "#cfd8db", .7], ["Talvez", "#2a3236", "#cfd8db", 1.0]].map(([t, f, c, l]) => ({ g: ficha(t, f, c, l), l }));
    // arcos de atenção entre as palavras
    const arcos = [[0, 1], [0, 2], [1, 2], [2, 3], [1, 3]].map(([a, b]) => { const A = F[a].x, B = F[b].x, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(A, 0, 0), new THREE.Vector3((A + B) / 2, .3 + Math.abs(B - A) * .42, 0), new THREE.Vector3(B, 0, 0)), m = new THREE.Mesh(new THREE.TubeGeometry(c, 30, .016, 8), new THREE.MeshBasicMaterial({ color: "#ff3b4e", transparent: true, toneMapped: false })); raiz.add(m); return m; });

    // harness: armação de aço amarela, com quatro módulos
    const aco = M("#ffcc00", { metalness: .25, roughness: .34, clearcoat: .7 }), arm = new THREE.Group(); raiz.add(arm);
    const q = LG / 2 + .27, HA = 3.05, colunas = [], aneis = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const o = add(new THREE.CylinderGeometry(.055, .055, HA, 18), aco, arm, x * q, 0, z * q); o.userData = { x, z }; colunas.push(o); }
    for (const y of [-1, 1]) { const g = new THREE.Group(); arm.add(g); const b = new THREE.CylinderGeometry(.055, .055, q * 2, 18); for (const k of [-1, 1]) { const a = add(b, aco, g, 0, 0, k * q); a.rotation.z = Math.PI / 2; const c = add(b, aco, g, k * q, 0, 0); c.rotation.x = Math.PI / 2; for (const m of [-1, 1]) add(new THREE.SphereGeometry(.085, 18, 12), aco, g, k * q, 0, m * q); } g.userData.y = y; aneis.push(g); }
    const mod = [[-1, 1, .8, "#ff3b4e"], [1, 1, .4, "#35ff86"], [-1, 1, -.5, "#35ff86"], [1, 1, -.95, "#ff3b4e"]].map(([x, z, y, c]) => { const g = new THREE.Group(); g.userData = { x, z, y }; add(Algo.placa(.34, .34, .3, .06, .03), M("#15181a", { roughness: .4, clearcoat: .5 }), g); add(new THREE.SphereGeometry(.05, 14, 10), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), g, 0, 0, .17); arm.add(g); return g; });

    const FOCO = [.15, .32, .49, .66, .9]; let ret = { x: 0, y: 0, w: 1, h: 1 }, largo = false, qual = -1; const v = new THREE.Vector3(), verde = new THREE.Color("#35ff86"), frio = new THREE.Color("#1d3a3f");
    function medir() {
      p3.medir(); largo = p3.w >= 900; if (Algo.calmo) { ret = { x: 0, y: 8, w: p3.w, h: p3.h - 16 }; return; }
      const t = el.querySelector(".palco").getBoundingClientRect().top, c = cabeca.getBoundingClientRect(), l = legenda.getBoundingClientRect();
      ret = largo ? { x: p3.w * .43, y: p3.h * .09, w: p3.w * .55, h: p3.h * .84 } : { x: 0, y: c.bottom - t + 2, w: p3.w, h: l.top - c.bottom - 8 };
    }
    function quadro(p, dt, agora) {
      if (Algo.calmo) p = .93;
      const abre = suave(.09, .2, p), corta = suave(.2, .28, p), aten = suave(.34, .42, p) * (1 - suave(.52, .58, p)), corre = suave(.36, .6, p), sai = suave(.55, .63, p), har = suave(.69, .83, p), junta = suave(.69, .8, p);
      p3.enquadrar(largo ? ret : { x: ret.x - 16 * har, y: ret.y, w: ret.w, h: ret.h }, mix(mix(4.2, largo ? 5 : 4.4, abre), largo ? 5.4 : 5.5, har), mix(mix(4.1, 5.9, abre), 6.3, har));
      raiz.rotation.x = .4; raiz.rotation.y = -.62 + p * .55 + (Algo.calmo ? 0 : Math.sin(agora / 2100) * .02); raiz.position.y = mix(-.42, -.12, abre);
      const passo = mix(mix(.2, .47, abre), .4, junta), y0 = (NC - 1) / 2 * passo - abre * .22;
      lados.forEach((o, k) => { const e = abre; o.position.z = LC / 2 - .03 + e * 2.2; o.position.y = -e * .6; o.rotation.x = e * .9; o.visible = e < .97; o.scale.setScalar(1 - e * .75); }); tampa.position.set(0, HC / 2 + abre * 1.5, -abre * 2.4); tampa.rotation.x = -abre * 1.3; tampa.scale.setScalar(1 - abre * .8); tampa.visible = abre < .97;
      const onda = Algo.calmo ? 9 : agora / 240, ligado = Math.max(corre, 0);
      camadas.forEach(({ g, i }, c) => {
        g.position.y = y0 - c * passo; g.visible = abre > .02; const chega = suave(c / NC, (c + 1.2) / NC, corre * 1.15);
        for (let n = 0; n < GR * GR; n++) { const pulso = Math.max(0, Math.sin(n * 2.399 + c * 1.7 - onda * .55)) ** 3; cor.copy(frio).lerp(verde, chega * (.22 + .78 * pulso)); i.setColorAt(n, cor); } i.instanceColor.needsUpdate = true;
      });
      pares.forEach(([c, x, z, X, Z, f], n) => { const o = n * 6; pl[o] = (x - 2.5) * ps; pl[o + 1] = y0 - c * passo + .05; pl[o + 2] = (z - 2.5) * ps; pl[o + 3] = (X - 2.5) * ps; pl[o + 4] = y0 - (c + 1) * passo + .05; pl[o + 5] = (Z - 2.5) * ps; const b = suave(c / NC, (c + 1.2) / NC, corre * 1.15) * (.12 + .75 * Math.max(0, Math.sin(f * 40 - onda * .8 + c)) ** 4); for (let k = 0; k < 2; k++) { cl[o + k * 3] = b * .22; cl[o + k * 3 + 1] = b; cl[o + k * 3 + 2] = b * .5; } });
      gl.attributes.position.needsUpdate = gl.attributes.color.needsUpdate = true; fios.visible = corre > 0;

      const yT = y0 + mix(.75, 1.12, junta) + (1 - abre) * .28; inteira.visible = corta < .5; inteira.position.set(0, yT, .35); inteira.rotation.y = -raiz.rotation.y; inteira.scale.setScalar(mix(.98, .92, corta));
      const junto = 1 - corta; F.forEach((f, i) => { f.g.visible = corta >= .5; const e = suave(.4, 1, corta), cy = Math.cos(-raiz.rotation.y), sy = Math.sin(-raiz.rotation.y), X = f.x * mix(.86, 1.02, e); f.g.position.set(X * cy + .35 * sy, yT + (i % 2 ? .06 : -.02) * e * (1 - junta), -X * sy + .35 * cy); f.g.rotation.y = -raiz.rotation.y; f.g.scale.setScalar(.9); });
      arcos.forEach((a, i) => { const o = aten * (.35 + .65 * Math.max(0, Math.sin(agora / 420 + i * 1.3))); a.visible = o > .02; a.material.opacity = o; a.rotation.y = -raiz.rotation.y; a.position.set(.35 * Math.sin(-raiz.rotation.y), yT + .28, .35 * Math.cos(-raiz.rotation.y)); });
      const yS = y0 - (NC - 1) * passo - mix(.62, .98, junta); saida.forEach((f, i) => { const e = suave(i * .22, .5 + i * .22, sai) * (i ? 1 - junta : 1); f.g.visible = e > .02; const X = [0, -1.1, 1.22][i], ry = -raiz.rotation.y; f.g.position.set(X * Math.cos(ry) + .5 * Math.sin(ry), yS + (1 - e) * .5 - (i ? .1 : 0), -X * Math.sin(ry) + .5 * Math.cos(ry)); f.g.rotation.y = ry; f.g.scale.setScalar(e * (i ? .72 : 1.02)); });

      arm.visible = har > .01; const lo = 1 - har; colunas.forEach(o => { o.position.x = o.userData.x * (q + lo * 2.4); o.position.z = o.userData.z * (q + lo * 2.4); }); aneis.forEach(g => { g.position.y = g.userData.y * (HA / 2 + lo * 2.6); g.rotation.y = lo * 1.4; }); arm.position.y = -.05;
      mod.forEach((g, i) => { const { x, z, y } = g.userData, e = suave(.74 + i * .022, .82 + i * .022, p); g.visible = e > .01; g.position.set(x * (q + (1 - e) * 1.6), y, z * (q + (1 - e) * 1.6)); g.rotation.y = -raiz.rotation.y; g.scale.setScalar(e); });
      p3.desenhar();
      let novo = p < .19 ? 0 : p < .34 ? 1 : p < .54 ? 2 : p < .69 ? 3 : p < .91 ? 4 : 5; if (novo !== qual) { qual = novo; itens.forEach((li, i) => li.classList.toggle("agora", i === novo)); }
      const vis = Algo.calmo ? 0 : suave(.82, .87, p);
      rot.forEach((r, i) => { r.style.opacity = vis; r.style.visibility = vis > .02 ? "visible" : "hidden"; if (vis <= .02) return; mod[i].getWorldPosition(v); v.project(p3.cam); const l = mod[i].userData.x, x = (v.x + 1) / 2 * p3.w, y = (1 - v.y) / 2 * p3.h, f = largo ? 34 : 20; r.style.transform = `translate(${lim(l > 0 ? x + f : x - f - r.offsetWidth, 6, p3.w - r.offsetWidth - 6).toFixed(1)}px,${(y - 22).toFixed(1)}px)`; });
      return !Algo.calmo;
    }
    Algo.cenas.push({ el, medir, quadro, suavidade: 8, passos: p3.passos, aquece: [.45, .9] });
  }
}
