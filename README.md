# algoritmowski — portfólio e consultoria de IA

Site de Erick Lubawski (@algoritmowski): o portfólio (sites, apps, automações e IA)
e a página da consultoria de IA, que é o link da bio do Instagram.

## Estrutura
Site estático, sem etapa de build. Tudo que vai ao ar está em `public/`:

- `public/index.html`: o portfólio. A abertura é desenhada em código (`js/cena.js`,
  roteiro "junte") e guiada pela rolagem; o cubo mágico 3D (`js/cubo.js`, three.js)
  sai da mesa e acompanha a página.
- `public/consultoria.html`: a consultoria de IA, com o diagnóstico A, B ou C e o
  WhatsApp. Abre em `/consultoria`.
- `vercel.json`: diz à Vercel que não há build e que a pasta publicada é `public/`.

A versão anterior, em Next.js, está guardada no ramo `portfolio-next-antigo`.

## Rodando local
```bash
cd public && python3 -m http.server 3000
```
Abre em http://localhost:3000.

## Domínio próprio
Hoje o site está em `algoritmowski.vercel.app`. Para usar um domínio próprio, adicione
o domínio em Settings > Domains no projeto da Vercel e aponte o DNS como a Vercel indicar.
Nada no código precisa mudar: os links internos são relativos.
