/* O cubo que acompanha a página inteira. Sai da mesa do vídeo, desce com a rolagem, anda na linha do tempo
   e fecha as faces vermelha, amarela e verde no contato. 20 movimentos de verdade: voltar a rolagem embaralha de novo. */
{
  const { lim, mix, suave } = Algo, $ = i => document.getElementById(i);
  const cv = $("cubo"); let p3 = null;
  if (!Algo.calmo) try { p3 = Algo.palco3d(cv, 1.02); } catch (e) { Algo.sem3d = true; }
  if (p3) {
    const corpo = Algo.placa(.985, .985, .985, .13, .09), adesivo = Algo.placa(.86, .86, .05, .15, .02);
    const preto = new THREE.MeshPhysicalMaterial({ color: Algo.cor("#101214"), roughness: .42, clearcoat: .4 });
    const cor = c => new THREE.MeshPhysicalMaterial({ color: Algo.cor(c), roughness: .46, clearcoat: .3, clearcoatRoughness: .25, envMapIntensity: .62 });
    const F = [[0, 1, cor("#e0142c")], [0, -1, cor("#ff6a1a")], [1, 1, cor("#ffd400")], [1, -1, cor("#eef1f2")], [2, 1, cor("#12b244")], [2, -1, cor("#1668d8")]];
    const pose = new THREE.Group(), cubo = new THREE.Group(); pose.add(cubo); p3.cena.add(pose); p3.sol.intensity = .92;
    const pecas = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      const g = new THREE.Group(), c = [x, y, z]; g.add(new THREE.Mesh(corpo, preto));
      for (const [e, s, m] of F) if (c[e] === s) { const a = new THREE.Mesh(adesivo, m), n = [0, 0, 0]; n[e] = s * .487; a.position.set(...n); if (e === 0) a.rotation.y = s * Math.PI / 2; if (e === 1) a.rotation.x = -s * Math.PI / 2; if (e === 2 && s < 0) a.rotation.y = Math.PI; g.add(a); }
      cubo.add(g); pecas.push({ g, p: new THREE.Vector3(x, y, z), q: new THREE.Quaternion() });
    }
    const M = [[2,1,1],[0,1,-1],[1,1,1],[2,-1,1],[0,1,1],[1,-1,-1],[2,1,1],[1,1,1],[0,-1,-1],[2,1,-1],[1,1,-1],[0,1,-1],[2,-1,1],[1,1,1],[2,1,-1],[0,1,1],[1,0,1],[2,1,1],[0,1,-1],[1,1,1]];
    const EIXO = [new THREE.Vector3(1,0,0), new THREE.Vector3(0,1,0), new THREE.Vector3(0,0,1)], N = M.length, Q = new THREE.Quaternion();
    const est = []; est[N] = pecas.map(k => ({ p: k.p.clone(), q: k.q.clone() }));
    for (let i = N - 1; i >= 0; i--) { const [e, c, s] = M[i]; Q.setFromAxisAngle(EIXO[e], -s * Math.PI / 2); est[i] = est[i + 1].map(k => Math.round(k.p.getComponent(e)) === c ? { p: k.p.clone().applyQuaternion(Q).round(), q: Q.clone().multiply(k.q) } : k); }
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: Algo.textura(128, 128, g => { const d = g.createRadialGradient(64, 64, 3, 64, 64, 63); d.addColorStop(0, "rgba(0,0,0,.6)"); d.addColorStop(.5, "rgba(0,0,0,.2)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }) }));
    const lado2 = new THREE.DirectionalLight("#fff4ea", .85); lado2.position.set(6, 1.2, 4.5); p3.cena.add(lado2); p3.cena.add(sombra); p3.cam.near = 10; p3.cam.far = 9000;

    let P = [], W = 1, H = 1, largo = false, yFilme = 0, yFim = 1, ys = null, giroMao = 0;
    const niveis = document.querySelector(".niveis"), marcos = $("marcos"), trilho = $("trilho"), itens = [...document.querySelectorAll("#marcos>li")], topoDe = e => e.getBoundingClientRect().top + scrollY;
    let tM = 0, aM = 1, pontos = [];
    const caixa = id => { const b = $(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, s: Math.min(b.width, b.height) }; };

    function medir() {
      p3.medir(); W = p3.w; H = p3.h; largo = W >= 900;
      const cena = id => { const e = $(id), t = topoDe(e), d = e.offsetHeight - innerHeight; return f => t + d * f; };
      const f = cena("inicio"), n = cena("site"), l = cena("ia"), tr = topoDe($("trilha")), ct = topoDe($("contato"));
      tM = topoDe(marcos); aM = marcos.offsetHeight; yFilme = f(1); yFim = Math.min(ct - H * .3, document.documentElement.scrollHeight - innerHeight - H * .26); // em tela alta a página acaba antes: o cubo precisa fechar a tempo
      pontos = itens.map(i => ({ i, y: topoDe(i) - tM + 14, ano: +i.dataset.ano }));
      const lado = () => largo ? { x: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mx")) || W * .05 + 46, y: H * .5, s: 88 } : { x: W - 56, y: 134, s: 62 };
      P = [
        { a: f(.77), b: f(.92), pos: () => Algo.mesa || { x: W / 2, y: H / 2, s: 100 }, mesa: 1 },
        { a: f(1) + H * .08, b: f(1) + H * .34, pos: () => ({ x: W * (largo ? .64 : .5), y: H * (largo ? .5 : .6), s: Math.min(W, H) * (largo ? .5 : .54) }) },
        { a: n(.03), b: n(.985), pos: () => largo ? { x: W * .05 + 46, y: H * .5, s: 88 } : { x: W - 54, y: 118, s: 60 }, claro: 1 },
        { a: l(.03), b: l(.985), pos: () => largo ? { x: W * .05 + 46, y: H * .5, s: 88 } : { x: W - 54, y: 118, s: 60 } },
        largo ? { a: tr - H * .55, b: tr + $("trilha").offsetHeight - H * .6, pos: () => { const c = caixa("pouso1"); c.s *= .8; return c; } }
          : { a: topoDe(niveis) - H * .5, b: topoDe(niveis) + niveis.offsetHeight - H * .42, pos: () => ({ x: niveis.getBoundingClientRect().left + 26, y: H * .5, s: 50 }) },
        { a: tM - H * .46, b: Math.min(tM + aM - H * .5, yFim - H * .3), pos: () => ({ x: trilho.getBoundingClientRect().left + 2, y: H * .5, s: largo ? 74 : 46 }), claro: 1 },
        { a: yFim, b: 1e9, pos: () => { const c = caixa("pouso2"); c.s *= .78; return c; }, fim: 1 },
      ];
    }

    const qMesa = new THREE.Quaternion().setFromEuler(new THREE.Euler(.62, .55, .42)), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), eu = new THREE.Euler();
    const VISTA = { todas: [.56, -.74], site: [.3, -1.18], auto: [1.02, -.74], ia: [.3, -.32] }; let vx = .56, vy = -.74;
    Algo.vista = "todas";

    // linha do tempo: preenche até o cubo, acende os marcos e gira o ano
    let anoAgora = 0;
    function tempo(y) {
      const a = Algo.calmo ? 1e9 : y + innerHeight * .5 - tM; $("cheio").style.transform = `scaleY(${lim(a / aM)})`;
      let v = pontos[0].ano; pontos.forEach((p, i) => { const on = a >= p.y - 40; p.i.classList.toggle("aceso", on); if (on) v = p.ano; const n = pontos[i + 1]; if (on && n && n.ano > p.ano) v = Math.floor(mix(p.ano, n.ano, suave(.55, .98, (a - p.y) / (n.y - p.y)))); });
      if (v !== anoAgora) { anoAgora = v; const ano = document.querySelectorAll("#ano i"); String(v).split("").forEach((d, i) => ano[i].style.transform = `translateY(${-d * 10}%)`); }
    }

    let batida = 0;
    Algo.companhia = {
      medir, passos: p3.passos, aquecer() { pecas.forEach((pc, j) => pc.g.position.copy(est[0][j].p)); pose.scale.setScalar(20); p3.cam.position.set(0, 0, H * 2); p3.desenhar(); },
      quadro(dt, agora) {
        const alvoY = scrollY; if (ys === null) ys = alvoY; ys += (alvoY - ys) * (1 - Math.exp(-dt * 11)); if (Math.abs(ys - alvoY) < .3) ys = alvoY;
        tempo(alvoY);
        const ve = alvoY > P[0].a - 4; cv.style.visibility = ve ? "visible" : "hidden"; if (!ve) return ys !== alvoY;
        let i = 0; while (i < P.length - 1 && ys >= P[i + 1].a) i++;
        const A = P[i], B = P[i + 1], pa = A.pos(); let x = pa.x, y = pa.y, s = pa.s, t = 0, som = A.claro ? .55 : .3;
        if (B && ys > A.b) { const pb = B.pos(); t = suave(A.b, B.a, ys); const arco = Math.sin(t * Math.PI); x = mix(pa.x, pb.x, !largo && i === 3 ? suave(.6, 1, t) : t) + (i > 0 ? arco * W * (largo ? .1 : .06) * (i % 2 || i === 4 ? 1 : -1) : 0); y = mix(pa.y, pb.y, t) - (i === 0 ? arco * H * .16 : 0); s = mix(pa.s, pb.s, t) * (1 + arco * (i > 1 && i < 4 ? .3 : .1)); som = mix(som, B.claro ? .55 : .3, t); }
        const g = lim((ys - yFilme) / (yFim - yFilme)), bob = Math.sin(agora / 900);

        // movimentos do cubo
        const m = g * N, k = Math.min(Math.floor(m), N - 1), f = m >= N ? 1 : suave(.1, .9, m - k), [e, c, sn] = M[k];
        const pulsa = Math.sin(suave(.985, 1, g) * Math.PI) * .0, fecha = suave(yFim, yFim + H * .22, ys), abre = Math.sin(fecha * Math.PI) * .34 + pulsa;
        Q.setFromAxisAngle(EIXO[e], sn * f * Math.PI / 2);
        pecas.forEach((pc, j) => { const a = est[k][j]; if (Math.round(a.p.getComponent(e)) === c) { pc.g.position.copy(a.p).applyQuaternion(Q); pc.g.quaternion.copy(Q).multiply(a.q); } else { pc.g.position.copy(a.p); pc.g.quaternion.copy(a.q); } if (abre > .001) pc.g.position.multiplyScalar(1 + abre); });

        // giro: rola com a página e para mostrando as três faces
        const alvo = VISTA[fecha > .98 ? Algo.vista : "todas"]; vx += (alvo[0] - vx) * (1 - Math.exp(-dt * 6)); vy += (alvo[1] - vy) * (1 - Math.exp(-dt * 6));
        const volta = (yFim + H * .22 - ys) / H; const resto = Math.max(0, volta);
        eu.set(vx + Math.sin(resto * 1.7) * .22 * Math.min(1, resto), vy - resto * 1.15 + (resto ? 0 : bob * .04), Math.sin(resto * 2.3) * .12 * Math.min(1, resto)); qb.setFromEuler(eu);
        if (i === 0) { qa.copy(qMesa).slerp(qb, t); pose.quaternion.copy(qa); } else pose.quaternion.copy(qb);

        const d = H / (2 * Math.tan(13 * Math.PI / 180)); p3.cam.position.set(0, 0, d); p3.cam.updateProjectionMatrix();
        // corrige a perspectiva: longe do meio da tela, as três faces continuam do mesmo tamanho
        eu.set(Math.atan((H / 2 - y) / d), -Math.atan((x - W / 2) / d), 0); qa.setFromEuler(eu); if (i > 0) pose.quaternion.premultiply(qa);
        const flutua = i === 0 ? t : 1; pose.position.set(x - W / 2, H / 2 - y + bob * s * .025 * flutua, 0); pose.scale.setScalar(s / 4.35);
        sombra.position.set(x - W / 2, H / 2 - y - s * .66, -s * .8); sombra.scale.set(s * 1.5, s * .34, 1); sombra.material.opacity = som * flutua;
        p3.desenhar(); return true;
      },
    };
  }
}
