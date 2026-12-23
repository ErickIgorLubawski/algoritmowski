/* Cena 2. Um notebook que abre, se desmonta em peças reais e volta a montar. Cada peça é uma parte do site. */
{
  const { lim, mix, suave } = Algo;
  const el = document.getElementById("site"), cv = document.getElementById("notebook"), svg = document.getElementById("riscos");
  const itens = [...document.querySelectorAll("#pecas li")], rot = [...el.querySelectorAll(".rotulo")], cabeca = el.querySelector(".cabeca"), legenda = document.getElementById("pecas");
  let p3; try { p3 = Algo.palco3d(cv, .98, true); } catch (e) { Algo.sem3d = true; }
  if (p3) {
    p3.sol.position.set(-2.6, 7, 3.4); p3.sol.intensity = 1.5;
    const M = (cor, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: Algo.cor(cor), metalness: 0, roughness: .5 }, o));
    const alum = M("#d3d6d9", { metalness: .88, roughness: .34, envMapIntensity: 1.12 }), alumE = M("#a3a8ac", { metalness: .88, roughness: .4 }), preto = M("#0c0d0e", { roughness: .42 }), fosco = M("#17191b", { roughness: .78 }), cobre = M("#c87846", { metalness: 1, roughness: .27 }), prata = M("#cfd4d7", { metalness: 1, roughness: .24 }), ouro = M("#d9a94a", { metalness: 1, roughness: .3 }), borracha = M("#202224", { roughness: .95 });
    const raiz = new THREE.Group(); p3.cena.add(raiz);
    const deitar = g => g.rotateX(-Math.PI / 2);
    const malha = (g, m, pai, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
    const chapa = (l, p, e, r, m, pai, x = 0, y = 0, z = 0, ch = .008, furo) => malha(deitar(Algo.placa(l, p, e, r, ch, furo)), m, pai, x, y, z);
    const face = (l, p, r, m, pai, x = 0, y = 0, z = 0) => { const o = Algo.face(l, p, r, m); o.geometry.rotateX(-Math.PI / 2); o.position.set(x, y, z); o.receiveShadow = true; pai.add(o); return o; };
    const grupo = () => { const g = new THREE.Group(); raiz.add(g); return g; };
    const L = 3.04, D = 2.12, R = .13;

    /* Tampa com a tela: o próprio site rodando */
    const tampa = grupo(), dob = new THREE.Group(); dob.position.set(0, .075, -D / 2 + .05); tampa.add(dob);
    chapa(L, D, .042, R, alum, dob, 0, .022, D / 2 - .05);
    const marca = Algo.textura(256, 256, g => { g.clearRect(0, 0, 256, 256); const f = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }; f("#f4f6f7", [[128, 24], [218, 74], [128, 124], [38, 74]]); f("#7b8286", [[32, 86], [122, 136], [122, 236], [32, 186]]); f("#4d5458", [[224, 86], [134, 136], [134, 236], [224, 186]]); });
    face(.42, .42, .01, M("#ffffff", { map: marca, transparent: true, metalness: .6, roughness: .25 }), dob, 0, .0436, D / 2 - .05);
    const foto = new Image(); foto.src = "cena/g/030.webp";
    const tela = Algo.textura(1280, 832, (g, l, a) => {
      g.fillStyle = "#100e0d"; g.fillRect(0, 0, l, a);
      if (foto.complete && foto.naturalWidth) g.drawImage(foto, 60, 0, 1300, 810, 90, 40, 1270, 792);
      const d = g.createLinearGradient(0, 0, 860, 0); d.addColorStop(0, "rgba(16,14,13,1)"); d.addColorStop(.45, "rgba(16,14,13,.86)"); d.addColorStop(1, "rgba(16,14,13,0)"); g.fillStyle = d; g.fillRect(0, 0, 860, a);
      g.fillStyle = "#24211f"; g.fillRect(0, 0, l, 44); ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(28 + i * 26, 22, 8, 0, 7); g.fill(); });
      g.fillStyle = "#3a3633"; g.fillRect(430, 10, 420, 24); g.fillStyle = "#c9c4bf"; g.font = "500 15px Archivo,sans-serif"; g.textAlign = "center"; g.fillText("algoritmowski.vercel.app", 640, 27); g.textAlign = "left";
      g.fillStyle = "#fff"; g.font = '900 66px "Archivo Exp",Archivo,sans-serif'; ["Programo", "com IA.", "E te ensino", "a usar."].forEach((t, i) => { g.fillStyle = "#8d1226"; g.fillText(t, 65, 251 + i * 66); g.fillStyle = "#fff"; g.fillText(t, 60, 246 + i * 66); });
      g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(62, 482, 350, 10); g.fillRect(62, 506, 290, 10);
      g.fillStyle = "#22c55e"; g.beginPath(); g.roundRect ? g.roundRect(60, 546, 300, 66, 10) : g.rect(60, 546, 300, 66); g.fill(); g.fillStyle = "#06210f"; g.font = "700 25px Archivo,sans-serif"; g.fillText("Chamar no WhatsApp", 84, 588);
    });
    foto.onload = () => tela.pintar(); document.fonts && document.fonts.load('900 66px "Archivo Exp"').then(() => tela.pintar());
    const vira = (l, p, r, m, y) => { const o = Algo.face(l, p, r, m); o.geometry.rotateX(Math.PI / 2); o.position.set(0, y, D / 2 - .05); dob.add(o); return o; };
    vira(L - .05, D - .05, R - .02, M("#060707", { roughness: .18, clearcoat: 1 }), -.0008);
    const lcd = vira(L - .17, D - .23, .045, new THREE.MeshBasicMaterial({ map: tela, toneMapped: false }), -.0022); lcd.position.z += .035;
    vira(L - .05, D - .05, R - .02, M("#ffffff", { transparent: true, opacity: .055, roughness: .05, clearcoat: 1, clearcoatRoughness: .03 }), -.004);
    malha(new THREE.SphereGeometry(.014, 12, 8), M("#1b2a44", { roughness: .1, clearcoat: 1 }), dob, 0, -.002, D - .1);
    const dobra = malha(new THREE.CylinderGeometry(.035, .035, L * .72, 20).rotateZ(Math.PI / 2), fosco, tampa, 0, .07, -D / 2 + .045);

    /* Teclado de verdade: larguras de um teclado comum e letras impressas */
    const teclas = grupo(), u = .1845, zt = -.86, F = [
      ["esc:1.04", ..."F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12".split(" ").map(k => k + ":1.035"), "⏻:1.04"], ["'", ..."1234567890-=".split(""), "⌫:1.5"], ["⇥:1.5", ..."QWERTYUIOP´[".split(""), "]"],
      ["⇪:1.8", ..."ASDFGHJKLÇ~".split(""), "⏎:1.7"], ["⇧:2.3", ..."ZXCVBNM,.;".split(""), "⇧:2.2"], ["fn", "⌃", "⌥", "⌘:1.25", ":5", "⌘:1.25", "⌥", "◀", "▲▼", "▶"]];
    const cel = []; let z = zt; F.forEach((lin, i) => { const al = i ? 1 : .62; let x = -7.25 * u; lin.forEach(k => { const [t, w = 1] = k.includes(":") ? [k.split(":")[0], +k.split(":")[1]] : [k]; cel.push({ t, x: x + w * u / 2, z: z + al * u / 2, w: w * u - .022, h: al * u - .022 }); x += w * u; }); z += al * u; });
    const cap = deitar(Algo.placa(1, 1, .034, .12, .0)), teclaG = (() => { const g = Algo.placa(.1625, .1625, .032, .026, .006); return deitar(g); })();
    const inst = new THREE.InstancedMesh(teclaG, fosco, cel.length), mt = new THREE.Matrix4();
    cel.forEach((c, i) => { mt.compose(new THREE.Vector3(c.x, 0, c.z), new THREE.Quaternion(), new THREE.Vector3(c.w / .1625, 1, c.h / .1625)); inst.setMatrixAt(i, mt); }); inst.castShadow = inst.receiveShadow = true; teclas.add(inst);
    const zc = zt + 5.62 * u / 2, letras = Algo.textura(1660, 660, (g, l, a) => { g.clearRect(0, 0, l, a); g.fillStyle = "#e8ecee"; g.textAlign = "center"; g.textBaseline = "middle"; const e = l / 2.76; cel.forEach(c => { g.font = `500 ${c.t.length > 2 ? 24 : c.h < .1 ? 24 : 40}px Archivo,Arial,sans-serif`; g.fillText(c.t, l / 2 + c.x * e, a / 2 + (c.z - zc) * e); }); });
    const imp = face(2.76, 660 / 1660 * 2.76, .01, new THREE.MeshBasicMaterial({ map: letras, transparent: true, depthWrite: false, toneMapped: false, opacity: .9 }), teclas, 0, .0172, zc); imp.receiveShadow = false;

    /* Base de cima: alumínio com o berço do teclado e o trackpad */
    const topo = grupo(), berco = Algo.contorno(2.74, 1.1, .05, THREE.Path), bp = new THREE.Path(berco.getPoints(6).map(v => new THREE.Vector2(v.x, v.y - zc)));
    chapa(L, D, .05, R, alum, topo, 0, 0, 0, .012, bp); chapa(2.76, 1.12, .02, .05, preto, topo, 0, -.026, zc, .002);
    chapa(1.22, .72, .006, .05, alumE, topo, 0, .0255, .62, .002); chapa(1.2, .7, .006, .045, alum, topo, 0, .0275, .62, .002);

    /* Placa-mãe: circuito preto, chip, memórias, tubo de cobre e duas ventoinhas */
    const placa = grupo(), pcbT = Algo.textura(1024, 512, (g, l, a) => {
      g.fillStyle = "#0b2219"; g.fillRect(0, 0, l, a); let s = 11; const al = () => (s = s * 16807 % 2147483647) / 2147483647;
      g.lineWidth = 1.6; for (let i = 0; i < 260; i++) { g.strokeStyle = al() > .5 ? "#1d5a44" : "#17452f"; let x = al() * l, y = al() * a; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { const d = 10 + al() * 60, q = Math.floor(al() * 4); x += [d, 0, d * .7, -d * .7][q]; y += [0, d, d * .7, d * .7][q]; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 420; i++) { g.fillStyle = al() > .3 ? "#b98f3f" : "#2f7a5c"; g.beginPath(); g.arc(al() * l, al() * a, 1.6, 0, 7); g.fill(); }
      g.fillStyle = "#9fb7ab"; g.font = "500 10px Archivo,sans-serif"; for (let i = 0; i < 46; i++) g.fillText("RCUL"[Math.floor(al() * 4)] + Math.floor(100 + al() * 899), al() * l, al() * a);
    });
    const forma = new THREE.Shape([[-1.0,.34],[-1.42,.34],[-1.42,-.02],[-.98,-.06],[-.92,-.36],[.92,-.36],[.98,-.06],[1.42,-.02],[1.42,.34],[1.0,.34],[.9,.44],[-.9,.44]].map(([x, y]) => new THREE.Vector2(x, y)));
    malha(deitar(new THREE.ExtrudeGeometry(forma, { depth: .028, bevelEnabled: false })), M("#08160f", { roughness: .5 }), placa, 0, -.014, -.5);
    { const g = new THREE.ShapeGeometry(forma), p = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, p.getX(i) / 2.9 + .5, p.getY(i) / .9 + .5); const m = malha(deitar(g), M("#ffffff", { map: pcbT, roughness: .42, clearcoat: .35 }), placa, 0, .0148, -.5); m.castShadow = false; }
    { let s = 5; const al = () => (s = s * 16807 % 2147483647) / 2147483647, n = 210, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M("#5d564c", { roughness: .45, metalness: .3 }), n), c = new THREE.Color(); for (let i = 0; i < n; i++) { let x = (al() - .5) * 1.75, y = -.82 + al() * .7; if (Math.abs(x) < .34 && y > -.75 && y < -.22) x += x < 0 ? -.42 : .42; const w = .014 + al() * .03; mt.compose(new THREE.Vector3(x, .022, y), new THREE.Quaternion(), new THREE.Vector3(w, .014 + al() * .012, w * (.5 + al()))); im.setMatrixAt(i, mt); im.setColorAt(i, c.set(["#6b5a45", "#2a2a2c", "#9b9ea0", "#3a3027"][Math.floor(al() * 4)])); } placa.add(im); }
    [[-.62, -.66, .24, .16], [-.62, -.44, .24, .16], [.62, -.66, .24, .16], [.62, -.44, .24, .16]].forEach(([x, y, l, p]) => chapa(l, p, .03, .01, preto, placa, x, .03, y));
    [[-1.2, -.68, .3, .1], [1.2, -.68, .3, .1], [0, -.17, .5, .06]].forEach(([x, y, l, p]) => chapa(l, p, .05, .01, prata, placa, x, .035, y));
    [[-.8, -.2], [.8, -.2], [.3, -.88], [-.3, -.88]].forEach(([x, y]) => chapa(.16, .045, .03, .005, ouro, placa, x, .028, y));
    const chip = new THREE.Group(); placa.add(chip); chip.position.set(0, .03, -.49);
    chapa(.5, .42, .022, .02, M("#12331f", { roughness: .5 }), chip); chapa(.34, .3, .03, .012, prata, chip, 0, .024, 0);
    const grav = Algo.textura(256, 224, (g, l, a) => { g.clearRect(0, 0, l, a); g.fillStyle = "rgba(40,46,50,.85)"; g.font = "700 74px Archivo,sans-serif"; g.textAlign = "center"; g.fillText("IA", l / 2, 128); g.font = "500 20px Archivo,sans-serif"; g.fillText("ALG 2026", l / 2, 164); });
    face(.33, .29, .01, M("#ffffff", { map: grav, transparent: true, roughness: .4, metalness: .4 }), chip, 0, .0402, 0).receiveShadow = false;
    const fans = []; for (const s of [-1, 1]) {
      const f = new THREE.Group(); f.position.set(s * 1.18, .02, -.32 + .2); placa.add(f);
      const aro = new THREE.Shape(); aro.absarc(0, 0, .3, 0, Math.PI * 2); const b = new THREE.Path(); b.absarc(0, 0, .255, 0, Math.PI * 2, true); aro.holes.push(b);
      malha(deitar(new THREE.ExtrudeGeometry(aro, { depth: .07, bevelEnabled: false, curveSegments: 40 })), preto, f, 0, -.03, 0); malha(new THREE.CylinderGeometry(.29, .29, .008, 40), preto, f, 0, -.03, 0);
      const he = new THREE.Group(); f.add(he); malha(new THREE.CylinderGeometry(.08, .08, .062, 28), fosco, he, 0, .006, 0); const pa = new THREE.BoxGeometry(.16, .045, .006); for (let i = 0; i < 27; i++) { const a = i / 27 * Math.PI * 2, m = new THREE.Mesh(pa, fosco); m.position.set(Math.cos(a) * .163, .004, Math.sin(a) * .163); m.rotation.y = -a + .55; he.add(m); } fans.push(he);
    }
    const via = new THREE.CatmullRomCurve3([[-1.32, .05, -.86], [-.9, .05, -.86], [-.5, .055, -.72], [-.16, .066, -.53], [.16, .066, -.53], [.5, .055, -.72], [.9, .05, -.86], [1.32, .05, -.86]].map(v => new THREE.Vector3(...v)));
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(via, 90, .034, 10), cobre); tubo.scale.y = .55; tubo.position.y = .036; tubo.castShadow = tubo.receiveShadow = true; placa.add(tubo);

    /* Bateria: seis células */
    const bat = grupo(), rotB = Algo.textura(512, 256, (g, l, a) => { g.fillStyle = "#17191b"; g.fillRect(0, 0, l, a); g.fillStyle = "#8d9498"; g.font = "700 25px Archivo,sans-serif"; g.fillText("Li-ion  11,4 V", 26, 50); g.font = "500 15px Archivo,sans-serif"; ["Bateria recarregável", "Não perfurar, não aquecer", "Reciclar"].forEach((t, i) => g.fillText(t, 26, 82 + i * 22)); for (let i = 0; i < 46; i++) g.fillRect(26 + i * 5, 176, i % 3 ? 2 : 3.4, 46); });
    const cel6 = M("#1d2022", { roughness: .55, clearcoat: .25 }); [[-1.08, .56, .66, .8], [-.36, .7, .7, .56], [.36, .7, .7, .56], [1.08, .56, .66, .8]].forEach(([x, y, l, p]) => chapa(l, p, .058, .035, cel6, bat, x, 0, y, .014));
    [-.36, .36].forEach(x => face(.6, .3, .01, M("#ffffff", { map: rotB, roughness: .6 }), bat, x, .0296, .7)); chapa(.5, .07, .02, .01, M("#a8661f", { roughness: .5 }), bat, 0, .02, .36, .003);

    /* Fundo usinado com pés e parafusos */
    const fundo = grupo(); chapa(L, D, .035, R, alumE, fundo, 0, -.03, 0, .012); chapa(L, D, .07, R, alum, fundo, 0, .0, 0, .01, Algo.contorno(L - .09, D - .09, R - .04, THREE.Path));
    for (const x of [-.72, 0, .72]) chapa(.03, .8, .03, .005, alumE, fundo, x, -.004, .56, .003); chapa(L - .3, .03, .03, .005, alumE, fundo, 0, -.004, .1, .003);
    for (const x of [-1, 1]) for (const y of [-1, 1]) { malha(new THREE.CylinderGeometry(.11, .11, .03, 28), borracha, fundo, x * 1.24, -.058, y * .8); malha(new THREE.CylinderGeometry(.028, .028, .02, 18), prata, fundo, x * 1.38, .0, y * .92); }

    const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .24 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; raiz.add(chao);

    //         peça, y montado, y desmontado, avanço em z, rótulo: lado, meio-largura, meio-fundo, z do centro
    const P = [[tampa, .0, 1.74, -.1], [teclas, .062, 1.3, .06], [topo, .045, .93, 0], [placa, .0, -.34, 0], [bat, .0, -.98, .06], [fundo, 0, -1.42, 0]];
    // câmera: momento, altura que ela olha, largura e altura que cabem no quadro
    const VOO = [[.3, 1.12, 5.6, 5.95], [.335, 1.12, 5.6, 5.95], [.375, 2.3, 4.7, 3.5], [.445, 2.2, 4.6, 3.4], [.49, 1.28, 3.8, 2.9], [.55, 1.12, 3.8, 2.9], [.59, -.12, 3.2, 2.1], [.64, -.16, 3.2, 2.1], [.69, -.4, 3.7, 2.6], [.75, -.5, 3.7, 2.6], [.79, -1.0, 3.9, 2.9], [.84, -1.0, 4.0, 3.0]];
    const voo = p => { if (p <= VOO[0][0]) return VOO[0]; for (let i = 1; i < VOO.length; i++) if (p <= VOO[i][0]) { const a = VOO[i - 1], b = VOO[i], t = suave(a[0], b[0], p); return a.map((q, k) => mix(q, b[k], t)); } return VOO[VOO.length - 1]; };
    const FOCO = [.41, .52, .615, .715, .81], RO = [[dob, 1, L / 2, .0, D * .62, 0], [teclas, -1, 1.33, .5, zc, 1], [chip, 1, .17, .0, 0, 3], [placa, -1, 1.4, .2, -.62, 3], [bat, 1, 1.38, .36, .58, 4]], at = [0, 0, 0, 0, 0];
    let ret = { x: 0, y: 0, w: 1, h: 1 }, largo = false, qual = -1; const v = new THREE.Vector3();
    const linhas = rot.map(() => { const l = document.createElementNS("http://www.w3.org/2000/svg", "path"), c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("r", 4.5); svg.append(l, c); return [l, c]; });

    function medir() {
      p3.medir(); largo = p3.w >= 900; if (Algo.calmo) { ret = { x: 0, y: 8, w: p3.w, h: p3.h - 16 }; return; }
      const t = el.querySelector(".palco").getBoundingClientRect().top, c = cabeca.getBoundingClientRect(), l = legenda.getBoundingClientRect();
      ret = largo ? { x: p3.w * .42, y: p3.h * .1, w: p3.w * .56, h: p3.h * .84 } : { x: 0, y: c.bottom - t + 2, w: p3.w, h: l.top - c.bottom - 8 };
      // no celular as peças somem antes de encostar nos textos
      const m = largo ? "none" : `linear-gradient(transparent ${ret.y - 6}px,#000 ${ret.y + 26}px,#000 ${ret.y + ret.h - 34}px,transparent ${ret.y + ret.h + 2}px)`; cv.style.webkitMaskImage = m; cv.style.maskImage = m;
    }
    function quadro(p, dt, agora) {
      if (Algo.calmo) p = .33;
      const ab = suave(.01, .13, p), ex = suave(.16, .31, p) * (1 - suave(.85, .94, p)), fim = suave(.86, .97, p);
      const V = voo(p);
      p3.enquadrar(ret, mix(mix(3.9, largo ? 4.0 : 4.4, ab), largo ? V[2] * 1.12 : V[2], ex), mix(mix(2.2, 3.35, ab), V[3], ex));
      raiz.rotation.x = mix(.42, .46, ex); raiz.rotation.y = mix(mix(-.75, -.42, ab), mix(-.62, -.3, suave(.3, .84, p)), ex) + fim * .2 + (Algo.calmo ? 0 : Math.sin(agora / 1900) * .018);
      raiz.position.y = mix(mix(.05, -.72, ab), -V[1] * Math.cos(.46), ex); raiz.position.z = -V[1] * Math.sin(.46) * ex; placa.visible = bat.visible = ex > .02;
      dob.rotation.x = -mix(0, mix(1.88, 1.3, ex), ab);
      FOCO.forEach((f, i) => { const o = !Algo.calmo && Math.abs(p - f) < .05 && ex > .9 ? 1 : 0; at[i] += (o - at[i]) * (1 - Math.exp(-dt * 9)); });
      P.forEach(([g, a, b, zz], i) => { const sobe = i < 3 ? at[2] * .5 * ex : 0; g.position.set(0, mix(a, b, ex) + sobe, zz * ex - sobe * .7); });
      const puxa = (g, a) => { g.position.x += a * (largo ? .32 : .16); g.position.z += a * .16; g.position.y += a * .1; };
      puxa(tampa, at[0] * ex); puxa(teclas, at[1] * ex); puxa(placa, at[3] * ex); puxa(bat, at[4] * ex); chip.position.y = .03 + at[2] * .16 * ex; tubo.position.y = ex * .2 + at[2] * .2 * ex; tubo.position.z = -at[2] * .3 * ex;
      fans.forEach((f, i) => f.rotation.y = (i ? 1 : -1) * agora / 260); chao.position.y = mix(-.075, -1.7, ex); chao.material.opacity = .26 * (1 - ex);
      let novo = 0; if (ex > .85) FOCO.forEach((f, i) => { if (Math.abs(p - f) < .05) novo = i + 1; }); if (p > .87) novo = 6;
      if (novo !== qual) { if (novo || p < .33 || p > .87 || qual < 0) { qual = novo; itens.forEach((li, i) => li.classList.toggle("agora", i === novo)); } rot.forEach((r, i) => r.classList.toggle("agora", i + 1 === novo)); }
      p3.desenhar();
      const vis = Algo.calmo ? 0 : suave(.9, 1, ex);
      const uy = { 1: -99, "-1": -99 };
      RO.forEach(([g, lado, ml, mp, zz], i) => {
        const r = rot[i], [ln, bola] = linhas[i], por = o => { r.style.opacity = ln.style.opacity = bola.style.opacity = o; r.style.visibility = o > .02 ? "visible" : "hidden"; }; if (vis <= .02) return por(0);
        let bx = null, by = 0; for (const s of [-1, 1]) for (const q of [-1, 1]) { v.set(s * ml, .02, zz + q * mp); g.localToWorld(v); v.project(p3.cam); const x = (v.x + 1) / 2 * p3.w, y = (1 - v.y) / 2 * p3.h; if (bx === null || (x - bx) * lado > 0) { bx = x; by = y; } }
        const cabe = Math.min(suave(ret.y - 6, ret.y + 26, by), 1 - suave(ret.y + ret.h - 26, ret.y + ret.h + 6, by)) * vis * (qual > 0 && qual < 6 && (!largo || qual !== i + 1) ? 0 : 1); por(cabe); if (cabe <= .02) return;
        const rl = r.offsetWidth, m = largo ? 14 : 8; let x, y = by;
        if (largo) x = lado > 0 ? Math.max(bx + 46, ret.x + ret.w * .84) : Math.min(bx - 46 - rl, ret.x + ret.w * .02); else { x = lado > 0 ? p3.w - rl - m : m; y = by + (lado > 0 ? -26 : 26) * (i === 2 ? -1 : 1); }
        y = Math.max(y, uy[lado] + 30); uy[lado] = y; x = lim(x, m, p3.w - rl - m); r.style.transform = `translate(${x.toFixed(1)}px,${(y - 22).toFixed(1)}px)`;
        const x1 = lado > 0 ? x - 6 : x + rl + 6, dentro = lado > 0 ? x1 < bx + 6 : x1 > bx - 6;
        ln.setAttribute("d", dentro ? `M${x + rl / 2} ${y + (y < by ? 14 : -14)}L${bx} ${by}` : `M${x1} ${y}H${mix(x1, bx, .35)}L${bx} ${by}`); bola.setAttribute("cx", bx); bola.setAttribute("cy", by);
      });
      return !Algo.calmo;
    }
    Algo.cenas.push({ el, medir, quadro, suavidade: 8, passos: p3.passos, aquece: [.33] });
  }
}
