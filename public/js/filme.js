/* Cena 1. O Erick de costas no computador, desenhado em código (js/cena.js, roteiro "junte").
   A rolagem faz o tempo passar: manhã, pôr do sol, noite, tempestade, a câmera se afasta até a cidade
   e a manifestação, a silhueta na frente da Terra, a galáxia, o dia de novo. No fim a câmera desce
   até o cubo mágico da mesa, que passa o bastão para o cubo 3D (Algo.mesa). */
{
  const { suave } = Algo;
  const el = document.getElementById("inicio"), cv = document.getElementById("filme");
  const abre = document.getElementById("abre"), previa = document.getElementById("previa");
  const falas = [...el.querySelectorAll(".fala[data-de]")].map(f => ({ f, de: +f.dataset.de, ate: +f.dataset.ate }));
  const cena = CenaErick(cv, Algo); cena.modo = "junte";
  let acende = 0;
  cv.style.opacity = 0;

  const mostrar = (f, o) => { f.style.opacity = o; f.style.pointerEvents = o > .5 ? "auto" : "none"; };
  Algo.cenas.push({
    el, medir: () => cena.medir(), suavidade: 9,
    quadro(p, dt) {
      if (Algo.calmo) { cv.style.opacity = 1; cena.desenhar(.02, 0); Algo.entrou = true; return false; }
      acende = Math.min(1, acende + dt * 1.2); cv.style.opacity = suave(0, 1, acende);
      Algo.entrou = acende >= 1 || p > .03;
      mostrar(abre, 1 - suave(.045, .085, p)); if (previa) mostrar(previa, 1 - suave(.045, .085, p));
      for (const { f, de, ate } of falas) { const o = Math.min(suave(de, de + .03, p), 1 - suave(ate - .03, ate, p)); mostrar(f, o); f.style.transform = `translateY(${(1 - o) * 16}px)`; }
      cena.desenhar(p, dt);
      return true; // chuva, ideias e o mundo seguem vivos enquanto a cena aparece
    },
  });
}
