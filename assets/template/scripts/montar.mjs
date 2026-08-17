/**
 * Aplica o conteúdo de um lead no app.
 *
 *   node demos/scripts/montar.mjs <slug>
 *
 * Lê `demos/leads/<slug>/lead.json`, valida, copia os assets, gera o conteúdo
 * ativo, pinta o tema e escreve o shell HTML. Depois disso o app está pronto pra
 * rodar (`npm run dev`) ou publicar (`publicar.mjs`).
 *
 * Roda quantas vezes for preciso: cada montagem sobrescreve a anterior por
 * inteiro, então não fica resíduo do lead antigo.
 */

import { readFile, writeFile, mkdir, rm, cp, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { aplicarTema, contraste } from "./tema.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEMOS = join(__dirname, "..");
const APP = join(DEMOS, "app");
const LEADS = join(DEMOS, "leads");

// sharp vive no node_modules do app.
const require = createRequire(join(APP, "package.json"));
const sharp = require("sharp");

// Retrato do Sobre e logo vêm do Instagram e chegam pesados. São servidos
// diretos de public/lead/, então não passam pela otimização do build — otimizo
// aqui, mantendo nome e formato pra não mexer nos caminhos do lead.json.
//
// O teto era 1400 e servia bem pra retrato e logo, mas estrangulava o hero:
// ele é full-bleed, então num desktop de 1440 em tela retina o navegador quer
// perto de 2880 e recebia 1400 esticado. 2000 é o meio termo que devolve
// nitidez sem estourar o peso da página.
const TETO_LEAD = 2000;

async function otimizarImagem(origem, destino) {
  const ext = extname(origem).toLowerCase();

  // Extensões que o sharp não processa (SVG, vídeo, etc.) copiam cru. Precisa
  // vir antes do `sharp(origem)`, senão o construtor já quebra pra .mp4.
  const suportado = [".png", ".jpg", ".jpeg", ".jfif", ".webp"].includes(ext);
  if (!suportado) {
    await cp(origem, destino);
    return null;
  }

  const img = sharp(origem)
    .rotate()
    .resize({ width: TETO_LEAD, height: TETO_LEAD, fit: "inside", withoutEnlargement: true });

  if (ext === ".png") {
    // Convenção: PNG é logo/gráfico (poucas cores), foto vem como .jpg. Palette
    // derruba a logo de ~1,5MB pra ~50KB sem perda visível. Se um retrato vier
    // como .png (contra a convenção da skill), aí sim posteriza — por isso a
    // skill manda salvar retrato em .jpg.
    await img.png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toFile(destino);
  } else if (ext === ".jpg" || ext === ".jpeg" || ext === ".jfif") {
    await img.jpeg({ quality: 82, mozjpeg: true }).toFile(destino);
  } else if (ext === ".webp") {
    await img.webp({ quality: 82, effort: 6 }).toFile(destino);
  }
  return (await stat(destino)).size;
}

/* ---------- validação ---------- */

/**
 * Seções que toda demo tem que trazer.
 *
 * `depoimentos` entrou na lista: prova social é o que separa um site bonito de
 * um site que convence, e é a primeira seção que o lead procura quando abre o
 * link. Sem avaliação real, as citações são escritas e vão anônimas — o que a
 * ausência de fonte proíbe é a assinatura, não a seção.
 *
 * `intro` e `menuPill` ficam de fora de propósito. A intro depende de existir uma
 * logo que se sustente sozinha sobre o overlay escuro, e nem todo lead tem. A
 * pill toda demo nova leva (a skill manda), mas travar a montagem por ela
 * quebraria uma dúzia de demos antigas que já estão no ar sem ganho nenhum —
 * então vira aviso logo abaixo.
 */
const OBRIGATORIOS = [
  "slug",
  "tema",
  "marca",
  "contato",
  "site",
  "seo",
  "hero",
  "sobre",
  "manifesto",
  "servicos",
  "banner",
  "projetos",
  "depoimentos",
  "ctaFinal",
  "rodape",
];

/**
 * Clichê de mercado. Frase que caberia no site de qualquer arquiteto do Brasil
 * não personaliza nada, e o lead reconhece o template de longe. Barrar aqui é
 * mais barato que descobrir na call.
 */
const CLICHES = [
  "transformamos sonhos em realidade",
  "transformar sonhos em realidade",
  "sonhos em realidade",
  "lar dos seus sonhos",
  "casa dos seus sonhos",
  "excelência em cada detalhe",
  "projetos únicos e personalizados",
  "superamos expectativas",
  "superar expectativas",
  "design que encanta",
  "experiências inesquecíveis",
  "momentos inesquecíveis",
  "sofisticação e exclusividade",
  "apaixonado por transformar espaços",
  "apaixonada por transformar espaços",
];

/** Resto de rascunho. Publicado é pior que seção faltando. */
const PLACEHOLDERS = ["lorem ipsum", "⟨", "TODO:", "a definir", "preencher", "xxx"];

/**
 * Slots de imagem que uma demo completa preenche. Ausência não impede montar
 * (o template tem fallback próprio pra cada um), mas entregar a demo com a foto
 * do template no lugar da do lead é entregar meia demo — por isso o aviso.
 */
const SLOTS_IMAGEM = [
  ["hero", (c) => c.hero?.imagemDesktop || c.hero?.imagens?.length || c.hero?.videoDesktop],
  ["hero (mobile)", (c) => c.hero?.imagemMobile || c.hero?.imagens?.length || c.hero?.videoMobile],
  ["manifesto", (c) => c.manifesto?.imagem],
  ["banner", (c) => c.banner?.imagem],
  ["sobre", (c) => c.sobre?.equipe?.pessoas?.some((p) => p.foto)],
  ["cta final", (c) => c.ctaFinal?.imagem || c.ctaFinal?.imagens?.length || c.ctaFinal?.comparacao],
  ["logo escura", (c) => c.marca?.logoEscura],
];

/**
 * Percorre só as strings de copy: as que o visitante lê. Caminho, hex, URL e
 * identificador ficam de fora, senão um `/lead/foto.jpg` cairia na checagem de
 * travessão e um `#1C1C1C` na de placeholder.
 */
function textosDeCopy(valor, achados = []) {
  if (typeof valor === "string") {
    const tecnico =
      valor.startsWith("/") ||
      valor.startsWith("#") ||
      valor.startsWith("http") ||
      valor.startsWith("mailto:") ||
      /^[0-9\s.,:%+-]*$/.test(valor);
    if (!tecnico) achados.push(valor);
  } else if (Array.isArray(valor)) {
    valor.forEach((v) => textosDeCopy(v, achados));
  } else if (valor && typeof valor === "object") {
    Object.values(valor).forEach((v) => textosDeCopy(v, achados));
  }
  return achados;
}

/** Corta a frase pro erro caber na tela sem perder o contexto. */
function trecho(texto, alvo) {
  const i = texto.toLowerCase().indexOf(alvo.toLowerCase());
  const inicio = Math.max(0, i - 30);
  const fim = Math.min(texto.length, i + alvo.length + 30);
  return `${inicio > 0 ? "…" : ""}${texto.slice(inicio, fim)}${fim < texto.length ? "…" : ""}`;
}

/**
 * Junta todo caminho `/lead/...` citado no JSON — é a lista de imagens que o
 * lead precisa ter entregue. Um caminho sem arquivo correspondente vira um
 * quadrado quebrado no site publicado, então falha aqui e não lá.
 */
function imagensCitadas(valor, achadas = new Set()) {
  if (typeof valor === "string") {
    if (valor.startsWith("/lead/")) achadas.add(valor.slice("/lead/".length));
  } else if (Array.isArray(valor)) {
    valor.forEach((v) => imagensCitadas(v, achadas));
  } else if (valor && typeof valor === "object") {
    Object.values(valor).forEach((v) => imagensCitadas(v, achadas));
  }
  return achadas;
}

function validar(conteudo, arquivosDisponiveis, slug) {
  const erros = [];

  for (const campo of OBRIGATORIOS) {
    if (!conteudo[campo]) erros.push(`falta o campo "${campo}"`);
  }
  if (erros.length) return erros;

  if (conteudo.slug !== slug) {
    erros.push(
      `o slug do lead.json ("${conteudo.slug}") não bate com a pasta ("${slug}") — ` +
        `o slug costura o lead do primeiro contato até a proposta, não pode divergir`
    );
  }

  if (!/^#[0-9a-fA-F]{3,6}$/.test(conteudo.tema.corBase ?? "")) {
    erros.push(`tema.corBase precisa ser um hex, veio "${conteudo.tema.corBase}"`);
  }

  for (const nome of imagensCitadas(conteudo)) {
    if (!arquivosDisponiveis.includes(nome)) {
      erros.push(`a imagem "${nome}" é citada no lead.json mas não está em assets/`);
    }
  }

  const naoCitados = arquivosDisponiveis.filter(
    (f) => !imagensCitadas(conteudo).has(f)
  );
  if (naoCitados.length) {
    console.warn(
      `  aviso: ${naoCitados.join(", ")} está em assets/ mas nada aponta pra ele`
    );
  }

  // Áreas de atuação saiu do template. Barrar em vez de ignorar em silêncio,
  // senão o conteúdo escrito pra ela some sem ninguém perceber.
  if (conteudo.atuacao) {
    erros.push(
      `o lead.json ainda traz "atuacao", e a seção Áreas de atuação saiu do ` +
        `template. Apague o campo: o que era relevante ali entra em servicos ou sobre`
    );
  }

  // Depoimento assinado sem fonte pública verificável é review forjada. A
  // liberação é explícita e vale pra seção inteira.
  const dep = conteudo.depoimentos;
  if (dep) {
    if (!Array.isArray(dep.itens) || dep.itens.length < 3) {
      erros.push(
        `depoimentos precisa de 3 a 5 itens, veio ${dep.itens?.length ?? 0}`
      );
    }
    if (!dep.fonteReal) {
      const assinados = (dep.itens ?? []).filter((i) => i.nome || i.contexto).length;
      if (assinados) {
        erros.push(
          `${assinados} depoimento(s) com nome ou contexto sem "depoimentos.fonteReal". ` +
            `Depoimento escrito pra demo vai anônimo; assinatura só com avaliação ` +
            `pública verificável registrada na pesquisa.json`
        );
      }
      if (dep.resumoNota) {
        erros.push(
          `depoimentos.resumoNota afirma uma nota agregada verificável, e ` +
            `"fonteReal" não está ligado. Sem avaliação real, tire o campo`
        );
      }
    }
  }

  // Regras de copy que até aqui só existiam escritas na skill.
  for (const texto of textosDeCopy(conteudo)) {
    if (texto.includes("—")) {
      erros.push(
        `travessão na copy: "${trecho(texto, "—")}". Trocar por vírgula, dois-pontos ou ponto`
      );
    }
    for (const marca of PLACEHOLDERS) {
      if (texto.toLowerCase().includes(marca.toLowerCase())) {
        erros.push(`placeholder na copy: "${trecho(texto, marca)}"`);
      }
    }
    // Um acerto por frase: a lista tem entradas que se sobrepõem de propósito
    // ("sonhos em realidade" pega as variações de "transformamos sonhos…"), e
    // repetir a mesma frase em três linhas de erro só atrapalha a leitura.
    const cliche = CLICHES.find((c) => texto.toLowerCase().includes(c));
    if (cliche) erros.push(`clichê de mercado: "${trecho(texto, cliche)}"`);
  }

  for (const [nome, tem] of SLOTS_IMAGEM) {
    if (!tem(conteudo)) {
      console.warn(`  aviso: sem imagem do lead no slot "${nome}" — vai sair a do template`);
    }
  }

  if (!conteudo.menuPill) {
    console.warn(`  aviso: sem menuPill — a navegação some junto com a navbar depois do hero`);
  }

  return erros;
}

/* ---------- shell HTML ---------- */

function escapar(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * `tema` é o retorno do `aplicarTema`; `overridesCss` é o conteúdo do
 * `overrides.css` do lead, ou string vazia quando ele não existe.
 */
function montarIndexHtml(base, conteudo, tema, overridesCss) {
  const home = conteudo.seo.rotas["/"];
  const url = conteudo.site.url.replace(/\/$/, "");
  const ogImage = conteudo.site.ogImage.startsWith("http")
    ? conteudo.site.ogImage
    : `${url}${conteudo.site.ogImage}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${url}/#business`,
    name: conteudo.marca.nome,
    description: conteudo.seo.descricaoNegocio,
    url: `${url}/`,
    image: ogImage,
    priceRange: conteudo.seo.faixaPreco,
    address: {
      "@type": "PostalAddress",
      addressLocality: conteudo.contato.cidade,
      addressRegion: conteudo.contato.uf,
      addressCountry: "BR",
    },
    areaServed: [
      { "@type": "City", name: conteudo.contato.cidade },
      { "@type": "Country", name: "Brasil" },
    ],
    employee: conteudo.sobre.equipe.pessoas.map((p) => ({
      "@type": "Person",
      name: p.nome,
      jobTitle: p.cargo,
    })),
  };

  const valores = {
    IDIOMA: conteudo.site.idioma,
    LOCALE: conteudo.site.idioma.replace("-", "_"),
    COR_TEMA: conteudo.tema.corBase,
    HTML_CLASS: [
      conteudo.tema.modo === "dark" ? "modo-dark" : "",
      tema.tituloPesoUnico ? "titulo-peso-unico" : "",
      tema.italicoTitulo ? "titulo-italico" : "",
      conteudo.tema.tituloSemSublinhado ? "titulo-sem-sublinhado" : "",
      conteudo.tema.densidade === "compacto" ? "densidade-compacto" : "",
      conteudo.tema.arredondamento === "reto" ? "raio-reto" : "",
    ]
      .filter(Boolean)
      .join(" "),
    MARCA: escapar(conteudo.marca.nome),
    ROBOTS: conteudo.site.noindex
      ? "noindex,nofollow"
      : "index,follow,max-image-preview:large",
    TITULO: escapar(home.title),
    DESCRICAO: escapar(home.description),
    URL: url,
    OG_IMAGE: ogImage,
    FONTES_URL: tema.fontesUrl,
    FONTES_FALLBACK_URL: tema.fontesFallbackUrl || "",
    FONTES_LOCAL: tema.fontesLocalCss || "",
    OVERRIDES_CSS: overridesCss || "",
    JSONLD: JSON.stringify(jsonLd, null, 2),
  };

  return base.replace(/\{\{(\w+)\}\}/g, (_, chave) => {
    if (!(chave in valores)) throw new Error(`marcador {{${chave}}} sem valor`);
    return valores[chave];
  });
}

function montarRobots(conteudo) {
  const url = conteudo.site.url.replace(/\/$/, "");
  // Demo não pode ser indexado: brigaria no Google com o site real do lead.
  if (conteudo.site.noindex) {
    return "User-agent: *\nDisallow: /\n";
  }
  return `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`;
}

function montarWebmanifest(conteudo) {
  return JSON.stringify(
    {
      name: conteudo.marca.nome,
      short_name: conteudo.marca.nome,
      description: conteudo.seo.descricaoNegocio,
      start_url: "/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: conteudo.tema.corBase,
      lang: conteudo.site.idioma,
      icons: [
        { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    null,
    2
  );
}

/* ---------- principal ---------- */

async function main() {
  const slug = process.argv[2];
  if (!slug) {
    console.error("Uso: node demos/scripts/montar.mjs <slug>");
    process.exit(1);
  }

  const pastaLead = join(LEADS, slug);
  const arquivoLead = join(pastaLead, "lead.json");
  if (!existsSync(arquivoLead)) {
    console.error(`Não achei ${arquivoLead}`);
    console.error("A pasta do lead precisa de lead.json e assets/.");
    process.exit(1);
  }

  const conteudo = JSON.parse(await readFile(arquivoLead, "utf8"));

  const pastaAssets = join(pastaLead, "assets");
  const arquivos = existsSync(pastaAssets) ? await readdir(pastaAssets) : [];

  const erros = validar(conteudo, arquivos, slug);
  if (erros.length) {
    console.error(`\nlead.json de "${slug}" não passou:\n`);
    erros.forEach((e) => console.error(`  · ${e}`));
    process.exit(1);
  }

  // Assets: zera e recopia otimizando, pra não sobrar foto do lead anterior.
  const destinoAssets = join(APP, "public", "lead");
  await rm(destinoAssets, { recursive: true, force: true });
  await mkdir(destinoAssets, { recursive: true });
  let pesoAssets = 0;
  for (const arquivo of arquivos) {
    const tam = await otimizarImagem(
      join(pastaAssets, arquivo),
      join(destinoAssets, arquivo)
    );
    if (tam) pesoAssets += tam;
  }

  // Conteúdo ativo — lido pelo app e pelos scripts de build.
  await writeFile(
    join(APP, "src", "conteudo", "ativo.json"),
    JSON.stringify(conteudo, null, 2) + "\n",
    "utf8"
  );

  const tema = await aplicarTema(conteudo.tema);

  // Correção pedida pra este lead e só pra ele. Antes isso morava num script
  // avulso na pasta do lead, que precisava ser rodado à mão depois de cada
  // montagem — e era esquecido. Agora entra sozinho, se o arquivo existir.
  const arquivoOverrides = join(pastaLead, "overrides.css");
  const overridesCss = existsSync(arquivoOverrides)
    ? await readFile(arquivoOverrides, "utf8")
    : "";

  const base = await readFile(join(APP, "index.base.html"), "utf8");
  await writeFile(
    join(APP, "index.html"),
    montarIndexHtml(base, conteudo, tema, overridesCss),
    "utf8"
  );

  // Peso que não existe na família derruba a folha inteira, e aí o site cai
  // pra fonte de sistema sem avisar. Confere antes de publicar.
  try {
    const resposta = await fetch(tema.fontesUrl, {
      headers: {
        // Sem UA de navegador o Google devolve a versão TTF, mas o status
        // continua sendo o que importa aqui.
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122 Safari/537.36",
      },
    });
    if (!resposta.ok) {
      const provedor = tema.fonteProvedor === "fontshare" ? "Fontshare" : "Google Fonts";
      console.warn(
        `  aviso: o ${provedor} recusou ${tema.fontesUrl} (${resposta.status}). ` +
          `Confira o nome da família e os pesos.`
      );
    }
  } catch {
    console.warn("  aviso: não deu pra checar a URL das fontes (sem rede).");
  }

  await writeFile(join(APP, "public", "robots.txt"), montarRobots(conteudo), "utf8");
  await writeFile(
    join(APP, "public", "site.webmanifest"),
    montarWebmanifest(conteudo),
    "utf8"
  );

  const { ctaComTextoBranco, textoNoFundo, textoNoBloco } = tema.contraste;

  // O botão do CTA final é o único par de cores que o lead escolhe à mão, fora
  // da rampa: `corBotao` e `corBotaoTexto` entram como hex bruto e não passam
  // por escurecimento nenhum. Sem esta medição dá pra montar um botão ilegível
  // e o script sair limpo — foi o que aconteceu na demo da Studio Exemplo, em
  // 12/08/2026. Só mede quando os dois existem; sem eles o componente usa o par
  // padrão do tema, que a rampa já garante.
  const { corBotao, corBotaoTexto } = conteudo.ctaFinal ?? {};
  const textoNoBotao =
    corBotao && corBotaoTexto
      ? Number(contraste(corBotao, corBotaoTexto).toFixed(2))
      : null;

  const passaAA =
    ctaComTextoBranco >= 4.5 &&
    textoNoFundo >= 4.5 &&
    textoNoBloco >= 4.5 &&
    (textoNoBotao === null || textoNoBotao >= 4.5);

  console.log(`\nMontado: ${conteudo.marca.nome} (${slug})`);
  console.log(`  cor base     ${conteudo.tema.corBase} → primary ${tema.tokens.primary}`);
  console.log(`  fontes       ${conteudo.tema.fonteTitulo} / ${conteudo.tema.fonteCorpo}`);
  console.log(`  arredondam.  ${conteudo.tema.arredondamento ?? "suave"}`);
  console.log(
    `  imagens      ${arquivos.length} otimizadas (${(pesoAssets / 1024).toFixed(0)}KB)`
  );
  if (overridesCss) console.log(`  overrides    overrides.css aplicado (só neste lead)`);
  console.log(`  indexação    ${conteudo.site.noindex ? "noindex (demo)" : "liberada"}`);
  console.log(
    `  contraste    CTA ${ctaComTextoBranco}:1 · texto ${textoNoFundo}:1 · ` +
      `bloco ${textoNoBloco}:1` +
      (textoNoBotao === null ? "" : ` · botão ${textoNoBotao}:1`) +
      `${passaAA ? " (AA ok)" : " ⚠ ABAIXO DE AA"}`
  );

  // O site fica montado (dá pra ver no dev e entender o problema olhando), mas
  // o script sai com erro: texto ilegível não vai pro lead, e falhar aqui é o
  // que impede o publicar de rodar em seguida sem ninguém notar.
  if (!passaAA) {
    const culpado =
      textoNoBotao !== null && textoNoBotao < 4.5
        ? `ctaFinal.corBotaoTexto (${corBotaoTexto}) não tem contraste sobre ` +
          `ctaFinal.corBotao (${corBotao}). Escureça o botão ou troque a cor do texto`
        : textoNoBloco < 4.5
          ? `tema.corBloco (${tema.tokens["bloco-escuro"]}) é claro demais pro texto ` +
            `branco de Serviços, CTA final e rodapé`
          : `a rampa da marca não sustenta texto legível`;
    console.error(`\n  ✗ contraste abaixo de AA (4,5:1): ${culpado}. Corrija e monte de novo.\n`);
    // `exitCode` em vez de `exit()`: o sharp ainda tem handles abertos aqui, e
    // derrubar o processo no meio faz o libuv gritar no Windows. Assim o Node
    // drena e sai com 1 do mesmo jeito.
    process.exitCode = 1;
    return;
  }

  console.log(`\n  npm --prefix demos/app run dev`);
  console.log(`  node demos/scripts/conferir.mjs ${slug}`);
  console.log(`  node demos/scripts/publicar.mjs ${slug}   (só depois do aval)\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
