/**
 * Confere a demo montada antes de mostrar pro usuário.
 *
 *   node demos/scripts/conferir.mjs <slug> [url]
 *
 * Sobe nada: espera o dev já estar rodando (`npm --prefix demos/app run dev`)
 * ou recebe a URL de produção como segundo argumento.
 *
 * Faz duas coisas numa passada:
 *
 * 1. Os prints de desktop e celular, em `demos/leads/<slug>/`. O de celular é o
 *    que importa mais: é onde o lead vai abrir o link.
 * 2. Um checklist que roda no DOM da página montada, não no JSON. Erro de
 *    montagem (logo estourando o cabeçalho, seção que não renderizou, imagem
 *    quebrada) só aparece na página, e é exatamente o que passa batido quando a
 *    conferência é só olhar o print no susto.
 *
 * Sai com 1 se qualquer item falhar, pra a demo não seguir pro publicar.
 */

import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(__dirname, "..", "..");
const LEADS = join(__dirname, "..", "leads");
const APP = join(__dirname, "..", "app");

// Playwright vive no node_modules de `scripts/` (mesmo motivo do sharp morar no
// do app): é onde ele já estava instalado quando os primeiros scripts nasceram.
const require = createRequire(join(APP, "package.json"));
const { chromium } = require("playwright");

const VIEWPORTS = [
  { nome: "desktop", width: 1440, height: 900, escala: 1 },
  { nome: "celular", width: 390, height: 844, escala: 2 },
];

/** Seções que têm que existir no DOM da home montada. */
const SECOES = ["hero", "sobre", "manifesto", "servicos", "banner", "projetos", "depoimentos", "contato"];

/**
 * Convenção de nome dos assets do lead. O que não casa aqui é sinal de arquivo
 * herdado de outra demo ou de slot improvisado.
 */
const NOME_DE_ASSET = new RegExp(
  "^(" +
    [
      "logo(-branco|-preto)?",
      "hero(-2)?-(desktop|mobile)",
      "hero-still-(desktop|mobile)",
      "hero-poster",
      "manifesto",
      "banner-(desktop|mobile)",
      "sobre(-[1-4])?",
      "cta-final(-2)?",
      "cta-(antes|depois)",
      "complementar",
      "servico-[a-z0-9-]+",
      // Portfólio real do lead (`projetos.itens`): uma capa e a galeria numerada.
      "projeto-[a-z0-9-]+-(capa|[1-9][0-9]?)",
      "vertical-[1-9](-poster)?",
      "og",
    ].join("|") +
    ")\\.(png|jpg|jpeg|jfif|webp|svg|mp4)$|" +
    // Fonte local do lead entra na mesma pasta e tem nome livre.
    "\\.(ttf|otf|woff2?)$",
  "i"
);

/**
 * Rola a página inteira devagar. As seções entram por ScrollTrigger e
 * IntersectionObserver: sem passar por elas, metade do site fica invisível no
 * print e nas medições.
 *
 * Duas armadilhas, as duas descobertas com o CTA final saindo em branco:
 *
 * - **`scroll-behavior: smooth`.** Com ele, `window.scrollTo` só agenda a
 *   animação, e o laço termina com a página ainda a meio caminho. As últimas
 *   seções nunca chegam a entrar na tela, e o `scrollTo(0, 0)` do fim puxa tudo
 *   de volta antes de o gatilho disparar. Por isso o passeio corre com o scroll
 *   em `auto` e volta ao valor original depois.
 * - **O reveal leva ~1s pra completar.** Esperar um tempo fixo é chute: em
 *   página longa o último bloco fica pela metade. Em vez de dormir, espera o
 *   GSAP soltar os elementos (`autoAlpha` sai de 0), com teto pra não pendurar
 *   o script se algum reveal legitimamente não existir.
 */
async function acordarPagina(page) {
  await page.evaluate(async () => {
    const raiz = document.documentElement;
    const comportamentoOriginal = raiz.style.scrollBehavior;
    raiz.style.scrollBehavior = "auto";

    const passo = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += passo) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    // Garante o fundo mesmo se a página cresceu durante o passeio.
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 200));

    // Espera os reveals terminarem. `visibility: hidden` é como o GSAP
    // segura o que ainda não entrou (autoAlpha), então é isso que se mede.
    const animados = [...document.querySelectorAll("[data-reveal], [data-entra]")];
    const teto = Date.now() + 6000;
    while (Date.now() < teto) {
      const presos = animados.filter((el) => {
        const s = getComputedStyle(el);
        return s.visibility === "hidden" || Number(s.opacity) === 0;
      });
      if (!presos.length) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    window.scrollTo(0, 0);
    raiz.style.scrollBehavior = comportamentoOriginal;
  });
  await page.waitForTimeout(1200);
}

/**
 * Tudo que dá pra saber olhando a página pronta. Roda no browser e volta como
 * dados simples, pra a decisão de passa/não passa ficar aqui fora.
 */
function auditar(secoes) {
  const visivel = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  const faltando = secoes.filter((id) => !document.getElementById(id));

  // Imagem que não carregou aparece como caixa vazia no site publicado.
  const quebradas = [...document.images]
    .filter((img) => img.complete && img.naturalWidth === 0)
    .map((img) => img.getAttribute("src") || "(sem src)");

  // Logo do cabeçalho: tem que caber dentro da barra. Wordmark alta demais
  // vaza pra fora e é o defeito mais comum das demos com logo criada do zero.
  const header = document.querySelector("header");
  const logoHeader = header?.querySelector("img");
  let logo = null;
  if (header && logoHeader) {
    const h = header.getBoundingClientRect();
    const l = logoHeader.getBoundingClientRect();
    logo = {
      cabe: l.height <= h.height + 1 && l.width <= h.width,
      alturaLogo: Math.round(l.height),
      alturaHeader: Math.round(h.height),
      carregou: logoHeader.naturalWidth > 0,
    };
  }

  // Divisória entre o CTA final e o rodapé: é a borda de baixo do #contato.
  const cta = document.getElementById("contato");
  const borda = cta ? getComputedStyle(cta) : null;
  const divisoria = borda
    ? parseFloat(borda.borderBottomWidth) > 0 && borda.borderBottomStyle !== "none"
    : false;

  // Áreas de atuação saiu do template: se reapareceu, alguém mexeu no app.
  const atuacaoViva = visivel(document.getElementById("atuacao"));

  // Assinatura em depoimento: a demo escreve as citações, então elas vão
  // anônimas. <figcaption> aqui significa nome ou contexto renderizado.
  const depoimentosAssinados =
    document.querySelectorAll("#depoimentos figcaption").length;

  // Texto que transbordou a caixa. Pega título gigante quebrando o layout.
  const estouros = [...document.querySelectorAll("h1, h2, h3")]
    .filter((el) => el.scrollWidth > el.clientWidth + 4)
    .map((el) => (el.textContent || "").trim().slice(0, 50));

  return {
    faltando,
    quebradas,
    logo,
    divisoria,
    atuacaoViva,
    depoimentosAssinados,
    estouros,
    larguraDocumento: document.documentElement.scrollWidth,
    larguraJanela: window.innerWidth,
  };
}

async function main() {
  const [, , slug, urlArg] = process.argv;
  if (!slug) {
    console.error("Uso: node demos/scripts/conferir.mjs <slug> [url]");
    process.exit(1);
  }

  const pastaLead = join(LEADS, slug);
  if (!existsSync(pastaLead)) {
    console.error(`Não achei ${pastaLead}`);
    process.exit(1);
  }

  const url = urlArg ?? "http://localhost:5173";

  // O ativo.json é o que está montado de verdade. Conferir contra o lead.json
  // deixaria passar o caso clássico: editou o lead e esqueceu de montar.
  const ativo = JSON.parse(
    await readFile(join(__dirname, "..", "app", "src", "conteudo", "ativo.json"), "utf8")
  );
  if (ativo.slug !== slug) {
    console.error(
      `\nO app está montado com "${ativo.slug}", não com "${slug}".\n` +
        `  node demos/scripts/montar.mjs ${slug}\n`
    );
    process.exit(1);
  }

  const problemas = [];
  const avisos = [];

  const browser = await chromium.launch();
  try {
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.escala,
      });

      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
      } catch {
        console.error(
          `\nNão consegui abrir ${url}.\n  npm --prefix demos/app run dev\n`
        );
        process.exit(1);
      }
      await page.evaluate(() => document.fonts.ready);
      await acordarPagina(page);

      const r = await page.evaluate(auditar, SECOES);

      const onde = `[${vp.nome}]`;
      for (const id of r.faltando) problemas.push(`${onde} seção #${id} não renderizou`);
      for (const src of r.quebradas) problemas.push(`${onde} imagem quebrada: ${src}`);
      if (r.atuacaoViva) problemas.push(`${onde} a seção Áreas de atuação reapareceu`);
      if (!r.divisoria) problemas.push(`${onde} sem divisória entre o CTA final e o rodapé`);
      if (r.depoimentosAssinados > 0 && !ativo.depoimentos?.fonteReal) {
        problemas.push(
          `${onde} ${r.depoimentosAssinados} depoimento(s) com assinatura sem fonte real`
        );
      }
      if (r.larguraDocumento > r.larguraJanela + 1) {
        problemas.push(
          `${onde} a página rola pro lado (${r.larguraDocumento}px num viewport de ${r.larguraJanela}px)`
        );
      }
      if (r.logo && !r.logo.carregou) problemas.push(`${onde} a logo do cabeçalho não carregou`);
      if (r.logo && !r.logo.cabe) {
        problemas.push(
          `${onde} a logo estoura o cabeçalho (${r.logo.alturaLogo}px numa barra de ${r.logo.alturaHeader}px)`
        );
      }
      if (!r.logo) avisos.push(`${onde} cabeçalho sem logo em imagem, está saindo em texto`);
      for (const t of r.estouros) avisos.push(`${onde} título transbordando: "${t}"`);

      const arquivo = join(pastaLead, `conferir-${vp.nome}.png`);
      await page.screenshot({ path: arquivo, fullPage: true });
      console.log(`  print  ${arquivo}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }

  // Nome fora do padrão quase sempre é sobra de outra demo: a pasta foi copiada
  // e um arquivo ficou pra trás com o nome do dono antigo. Foi assim que
  // Um arquivo de outro projeto foi parar dentro da pasta do lead. A convenção
  // está em `.claude/skills/demo/references/imagens.md`.
  const arquivosAssets = await readdir(join(pastaLead, "assets")).catch(() => []);
  for (const arquivo of arquivosAssets) {
    if (!NOME_DE_ASSET.test(arquivo)) {
      avisos.push(`assets/${arquivo} está fora da convenção de nome (sobra de outro lead?)`);
    }
  }

  console.log("");
  if (avisos.length) {
    console.log("Avisos:");
    avisos.forEach((a) => console.log(`  · ${a}`));
    console.log("");
  }

  if (problemas.length) {
    console.error(`Não passou (${problemas.length}):`);
    problemas.forEach((p) => console.error(`  ✗ ${p}`));
    console.error("");
    process.exitCode = 1;
    return;
  }

  console.log(`Conferido: ${ativo.marca.nome} (${slug}) — tudo no lugar.`);
  console.log(`  Olhe o print de celular antes de mandar: é onde o lead vai abrir.\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
