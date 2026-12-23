/* Liga a rolagem às cenas e ao cubo, cuida do topo, da linha do tempo, das fontes e da mensagem do WhatsApp. */
{
  const ZAP = "5541999353739", $ = i => document.getElementById(i), raiz = document.documentElement;
  const topo = $("topo"), secoes = [...document.querySelectorAll("section[data-tom]")];
  if (Algo.calmo) raiz.classList.add("calmo");
  const zap = t => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
  document.querySelectorAll("[data-zap]").forEach(a => { a.href = zap(a.dataset.zap); a.target = "_blank"; a.rel = "noopener"; });

  let rodando = false, ultimo = 0;
  const alvo = c => { const b = c.el.getBoundingClientRect(), d = b.height - innerHeight; c.visivel = b.bottom > -40 && b.top < innerHeight + 40; return d > 0 ? Algo.lim(-b.top / d) : 0; };
  function passo(agora) {
    const dt = Math.min(Math.max(agora - ultimo, 0) / 1000, .1); ultimo = agora; let vivo = false;
    for (const c of Algo.cenas) {
      const a = alvo(c); if (!c.visivel) { c.p = a; continue; }
      if (c.p === undefined) c.p = a;
      const antes = c.p; c.p += (a - c.p) * (1 - Math.exp(-dt * c.suavidade)); if (Math.abs(a - c.p) < .0002) c.p = a;
      const segue = c.quadro(c.p, dt, agora); vivo = vivo || segue || c.p !== a || c.p !== antes;
    }
    if (Algo.companhia && !Algo.calmo && Algo.companhia.quadro(dt, agora)) vivo = true;
    if (vivo) requestAnimationFrame(passo); else rodando = false;
  }
  Algo.acordar = () => { if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(passo); } };

  // ano gigante: uma tira de 0 a 9 por casa
  $("ano").innerHTML = "2019".split("").map(() => `<span><i>${[0,1,2,3,4,5,6,7,8,9].map(n => `<u>${n}</u>`).join("")}</i></span>`).join("");
  const antes = [...document.querySelectorAll(".antes span")];
  function rolar() {
    const s = secoes.find(x => { const b = x.getBoundingClientRect(); return b.top <= 34 && b.bottom > 34; });
    topo.className = "topo" + (s ? s.classList.contains("cena") ? s.id === "inicio" ? "" : " vidro" : " cheio" : "") + (s && s.dataset.tom === "claro" ? " no-claro" : "");
    if (!Algo.calmo) for (const a of antes) a.style.setProperty("--risco", Algo.suave(innerHeight * .74, innerHeight * .46, a.getBoundingClientRect().top).toFixed(3));
    Algo.acordar();
  }
  let larg = 0;
  function medir(forca) { if (forca !== true && innerWidth === larg && matchMedia("(pointer:coarse)").matches) return; larg = innerWidth; Algo.cenas.forEach(c => c.medir()); if (Algo.companhia && !Algo.calmo) Algo.companhia.medir(); rolar(); }
  addEventListener("scroll", rolar, { passive: true }); addEventListener("resize", medir); addEventListener("orientationchange", () => setTimeout(() => medir(true), 250));
  medir(true); document.fonts && document.fonts.ready.then(() => medir(true)); addEventListener("load", () => medir(true));

  // o vídeo vem primeiro; o 3D é montado depois da entrada, um pedaço por vez, enquanto a pessoa ainda lê o começo
  const pausa = ms => new Promise(f => setTimeout(f, ms)), folga = () => new Promise(f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 250 }) : setTimeout(f, 30));
  const buscar = n => new Promise((ok, erro) => { const e = document.createElement("script"); e.src = `js/${n}.js`; e.onload = ok; e.onerror = erro; document.head.append(e); });
  async function montar() {
    try {
      await pausa(200); await buscar("three.min");
      for (let t = 0; t < 40 && !Algo.entrou && !Algo.calmo && scrollY < 9; t++) await pausa(100);
      for (const n of ["cubo", "notebook", "llm"]) { await buscar(n); medir(true); await folga(); }
    } catch (e) { Algo.sem3d = true; }
    if (Algo.sem3d && !Algo.calmo) { Algo.calmo = true; raiz.classList.add("calmo"); }
    escrever(); medir(true); if (Algo.calmo) return;
    const c0 = Algo.companhia, fila = c0 ? [...c0.passos(), () => scrollY < 9 && c0.aquecer()] : [];
    Algo.cenas.forEach(c => c.passos && fila.push(...c.passos().map(f => () => c.visivel || f()), ...c.aquece.map(p => () => c.visivel || c.quadro(p, .016, 0))));
    for (const f of fila) { await folga(); f(); }
  }
  document.readyState === "complete" ? montar() : addEventListener("load", montar);

  document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => { const c = b.closest(".cena"); scrollTo({ top: c.offsetTop + (c.offsetHeight - innerHeight) * +b.dataset.ir, behavior: Algo.calmo ? "auto" : "smooth" }); }));

  // mensagem pronta e a face do cubo que combina com ela
  const QUER = { site: "quero um site ou app", auto: "quero automatizar uma tarefa que se repete", ia: "quero uma consultoria de IA", harness: "quero um harness de IA na minha empresa" };
  const FORMA = { hora: " Prefiro trabalhar por hora.", contrato: " Prefiro fechar um contrato.", sei: "" };
  const form = $("pedido"), msg = $("msg"), mandar = $("mandar");
  const escrever = () => { const d = new FormData(form), t = `Oi, Erick! Vi seu portfólio e ${QUER[d.get("quer")]}.${FORMA[d.get("forma")]} Podemos conversar 20 minutos?`; msg.textContent = t; mandar.href = zap(t); Algo.vista = d.get("quer") === "harness" ? "todas" : d.get("quer"); };
  form.addEventListener("change", escrever); form.addEventListener("submit", e => e.preventDefault()); escrever();
  document.querySelectorAll("[data-quer]").forEach(a => a.addEventListener("click", () => { $("q-" + a.dataset.quer).checked = true; escrever(); }));

  // prévia: teste de fontes nos títulos
  const pv = $("previa"); if (pv) {
    const usar = f => { raiz.dataset.fonte = f; pv.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f)); document.fonts.ready.then(() => medir(true)); try { localStorage.setItem("fonte-titulo", f); } catch (e) {} };
    pv.addEventListener("click", e => { const b = e.target.closest("button"); if (b) usar(b.dataset.f); });
    try { const f = localStorage.getItem("fonte-titulo"); if (f) usar(f); } catch (e) {}
  }
}
