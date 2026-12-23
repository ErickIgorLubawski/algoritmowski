/* Base das cenas 3D: renderizador, luz de estúdio e enquadramento dentro de um retângulo da tela. */
window.Algo = { calmo: matchMedia("(prefers-reduced-motion: reduce)").matches, cenas: [] };
Algo.lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
Algo.mix = (a, b, t) => a + (b - a) * t;
Algo.suave = (a, b, v) => { const t = Algo.lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };

Algo.palco3d = function (canvas, luz = 1, sombra = false) {
  const fov = 26, tan = Math.tan((fov / 2) * Math.PI / 180);
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  r.outputEncoding = THREE.sRGBEncoding; r.debug.checkShaderErrors = false; // conferir cada shader trava a página
  r.toneMapping = THREE.LinearToneMapping; // mantém as cores vivas
  r.toneMappingExposure = luz;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 200);

  // Estúdio: caixa cinza com três janelas de luz, usada só como reflexo
  const est = new THREE.Scene();
  const caixa = (sx, sy, sz, x, y, z, cor, f) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(f), side: THREE.DoubleSide }));
    m.position.set(x, y, z); est.add(m);
  };
  caixa(20, 20, 20, 0, 0, 0, "#8fa3a6", .5);
  caixa(9, .1, 7, 0, 9.4, 1, "#ffffff", 2.6);
  caixa(.1, 8, 5, -9.4, 2, 2, "#ffffff", 3.4);
  caixa(4, 7, .1, 6, 1, 9.4, "#fff1e2", 2.2);
  const pm = new THREE.PMREMGenerator(r);
  cena.environment = pm.fromScene(est, .03).texture; pm.dispose();
  const sol = new THREE.DirectionalLight("#ffffff", 1.25); sol.position.set(-3, 6, 5); cena.add(sol);
  if (sombra) {
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 4;
    Object.assign(sol.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: .5, far: 22 });
  }

  let w = 0, h = 0;
  return {
    r, cena, cam, sol,
    get w() { return w; }, get h() { return h; },
    medir() {
      const b = canvas.getBoundingClientRect(); w = Math.round(b.width); h = Math.round(b.height);
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h;
    },
    // faz um objeto de "larg" x "alt" unidades caber no retângulo e centraliza nele
    enquadrar(ret, larg, alt) {
      const d = Math.max(alt * h / (2 * tan * ret.h), larg * h / (2 * tan * ret.w));
      cam.position.set(0, 0, d);
      cam.setViewOffset(w, h, w / 2 - (ret.x + ret.w / 2), h / 2 - (ret.y + ret.h / 2), w, h);
    },
    desenhar() { r.render(cena, cam); },
    // prepara um material por vez, para nenhum deles travar a tela sozinho
    passos() {
      const mats = new Set(); cena.traverse(o => o.material && mats.add(o.material));
      return [...mats].map(m => () => {
        const antes = []; cena.traverse(o => { antes.push([o, o.visible]); o.visible = o.material ? o.material === m : true; });
        r.render(cena, cam); antes.forEach(([o, v]) => o.visible = v);
      });
    },
  };
};

// Nesta versão do Three.js as cores precisam ser convertidas à mão para o espaço linear
Algo.cor = c => new THREE.Color(c).convertSRGBToLinear();

// Placa de cantos redondos, com chanfro, centrada na origem. Eixo z = espessura.
Algo.contorno = function (l, a, raio, F = THREE.Shape) {
  const s = new F(), x = -l / 2, y = -a / 2, q = raio;
  s.moveTo(x + q, y); s.lineTo(x + l - q, y); s.quadraticCurveTo(x + l, y, x + l, y + q);
  s.lineTo(x + l, y + a - q); s.quadraticCurveTo(x + l, y + a, x + l - q, y + a);
  s.lineTo(x + q, y + a); s.quadraticCurveTo(x, y + a, x, y + a - q);
  s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y);
  return s;
};
Algo.placa = function (l, a, e, raio, chanfro = .012, furo) {
  const c = Math.min(chanfro, e / 2.01), s = Algo.contorno(l - 2 * c, a - 2 * c, Math.max(raio - c, .001));
  if (furo) s.holes.push(furo);
  const g = new THREE.ExtrudeGeometry(s, { depth: e - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(e - 2 * c) / 2);
  return g;
};
// Face plana com textura ajustada de 0 a 1
Algo.face = function (l, a, raio, mat) {
  const g = new THREE.ShapeGeometry(Algo.contorno(l, a, raio), 10), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / l + .5, p.getY(i) / a + .5);
  return new THREE.Mesh(g, mat);
};
Algo.textura = function (l, a, pintar) {
  const c = document.createElement("canvas"); c.width = l; c.height = a;
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  t.pintar = () => { pintar(c.getContext("2d"), l, a); t.needsUpdate = true; };
  t.pintar(); return t;
};
