/**
 * Tema por lead: cor da marca e par tipográfico.
 *
 * O template inteiro é pintado por ~50 tokens do Tailwind derivados de uma rampa
 * de 7 passos. Aqui a rampa é gerada a partir de uma cor só, e os tokens saem
 * dela — trocar a identidade do lead é trocar um hex.
 *
 * Reescreve apenas o trecho entre `TEMA — INÍCIO` e `TEMA — FIM` do
 * `tailwind.config.ts`, pra nunca haver a chance de estragar o resto do design
 * system enquanto se troca uma cor.
 *
 * Uso avulso (útil pra testar cores):
 *   node demos/scripts/tema.mjs "#303FAB" Poppins Inter
 */

import { readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP = join(__dirname, "..", "app");

const INICIO = "// ===== TEMA — INÍCIO =====";
const FIM = "// ===== TEMA — FIM =====";

/* ---------- cor ---------- */

function hexParaRgb(hex) {
  const limpo = hex.replace("#", "").trim();
  const cheio =
    limpo.length === 3
      ? limpo
          .split("")
          .map((c) => c + c)
          .join("")
      : limpo;
  return {
    r: parseInt(cheio.slice(0, 2), 16),
    g: parseInt(cheio.slice(2, 4), 16),
    b: parseInt(cheio.slice(4, 6), 16),
  };
}

function rgbParaHex({ r, g, b }) {
  const p = (v) =>
    Math.round(Math.max(0, Math.min(255, v)))
      .toString(16)
      .padStart(2, "0");
  return `#${p(r)}${p(g)}${p(b)}`.toUpperCase();
}

function rgbParaHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslParaRgb({ h, s, l }) {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = ln * 255;
    return { r: v, g: v, b: v };
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const canal = (t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  return {
    r: canal(hn + 1 / 3) * 255,
    g: canal(hn) * 255,
    b: canal(hn - 1 / 3) * 255,
  };
}

const hsl = (h, s, l) => rgbParaHex(hslParaRgb({ h, s, l }));

/** Luminância relativa (WCAG 2.1). */
function luminancia(hex) {
  const { r, g, b } = hexParaRgb(hex);
  const canal = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

export function contraste(hexA, hexB) {
  const a = luminancia(hexA);
  const b = luminancia(hexB);
  const claro = Math.max(a, b);
  const escuro = Math.min(a, b);
  return (claro + 0.05) / (escuro + 0.05);
}

/**
 * Gera a rampa de 7 passos a partir de uma cor.
 *
 * O passo 700 é o primary — o que aparece em botão, filete e ícone. Ele precisa
 * bater 4.5:1 com texto branco em cima, senão o CTA fica ilegível. Uma logo
 * amarela ou lima entra aqui como base e sai escurecida o quanto for preciso.
 */
export function gerarRampa(corBase) {
  const { h, s } = rgbParaHsl(hexParaRgb(corBase));
  // Cor neutra (preto/branco/cinza puro): gera rampa em escala de cinza sem
  // tingir. Um lead com identidade B&W recebe CTA preto de verdade, não bordô.
  const neutro = s < 5;
  const sat = neutro ? 0 : Math.max(18, Math.min(78, s));

  let l700 = 42;
  // Escurece até o branco por cima passar em AA.
  while (l700 > 8 && contraste(hsl(h, sat, l700), "#FFFFFF") < 4.5) {
    l700 -= 2;
  }

  if (neutro) {
    // Modo B&W: preto é preto de verdade. Fundos escuros (brand.800, brand.900)
    // vão pra #000000; o primary (brand.700) fica levemente acima pra
    // diferenciar filete/hover, mas ainda perto do preto puro.
    return {
      50: hsl(0, 0, 96),
      200: hsl(0, 0, 80),
      300: hsl(0, 0, 65),
      500: hsl(0, 0, 20),
      600: hsl(0, 0, 8),
      700: hsl(0, 0, 4),
      800: "#000000",
      900: "#000000",
    };
  }

  return {
    50: hsl(h, Math.min(sat, 40), 95),
    // 200 é o tom claro e vivo da marca: fica em cima de fundo escuro (filete,
    // ícone, contorno) sem lavar como o 300, que é o mesmo tom "de papel".
    200: hsl(h, Math.min(sat + 20, 88), 66),
    300: hsl(h, Math.min(sat, 55), 70),
    500: hsl(h, sat, Math.min(l700 + 6, 58)),
    600: hsl(h, sat, l700 + 2),
    700: hsl(h, sat, l700),
    800: hsl(h, Math.min(sat + 8, 85), Math.max(l700 - 16, 12)),
    900: hsl(h, Math.min(sat + 12, 85), Math.max(l700 - 26, 8)),
  };
}

/**
 * Rampa dark: cascata de cinzas escuros pra usar como surface-* no modo dark
 * sem depender da cor da marca. Fica a mesma pra todos os leads dark — é o
 * "papel preto" da revista editorial.
 */
function rampaDark() {
  return {
    background: "#0A0A0A",
    surface: "#0A0A0A",
    "surface-bright": "#1F1F1F",
    "surface-dim": "#000000",
    "surface-variant": "#141414",
    "surface-container-lowest": "#000000",
    "surface-container-low": "#111111",
    "surface-container": "#141414",
    "surface-container-high": "#1A1A1A",
    "surface-container-highest": "#242424",
    "on-surface": "#F5F5F5",
    "on-background": "#F5F5F5",
    "on-surface-variant": "#B8B8B8",
    outline: "#3D3D3D",
    "outline-variant": "#242424",
  };
}

/**
 * Tokens do design system a partir da rampa.
 *
 * O texto nunca é preto puro: é um cinza levemente tingido pela marca. É o que
 * dá o ar editorial do template — preto puro sobre branco puro pesa demais.
 *
 * Modo `dark`: inverte o papel — fundo preto editorial, texto branco, CTA
 * branco com texto preto. Usa a rampa dark neutra, então funciona pra qualquer
 * lead que peça modo dark, independente da corBase.
 */
export function gerarTokens(
  corBase,
  corAcento,
  modo = "light",
  corDetalhe,
  blocoEscuro,
  corBloco
) {
  const brand = gerarRampa(corBase);
  const { h, s } = rgbParaHsl(hexParaRgb(corBase));

  // Acento: se o lead entregou uma segunda cor da marca, escurece só o
  // suficiente pra passar em AA sobre branco e vira o token `accent`. Sem
  // acento, cai pro primary — os componentes que usam `accent` seguem
  // idênticos ao que eram antes do campo existir.
  let accent = brand[700];
  if (corAcento) {
    const acHsl = rgbParaHsl(hexParaRgb(corAcento));
    let l = acHsl.l;
    while (l > 8 && contraste(hsl(acHsl.h, acHsl.s, l), "#FFFFFF") < 4.5) {
      l -= 2;
    }
    accent = hsl(acHsl.h, acHsl.s, l);
  }

  // Cor exata do detalhe (opcional): usada quando `detalhes: "vivo"` pra
  // fugir do escurecimento de AA. O tom fica em cima de fundo escuro (bloco
  // dos serviços, pill, CTA final) onde o contraste já vem do preto do fundo,
  // não do branco do papel.
  const detalhe = corDetalhe
    ? corDetalhe.toUpperCase()
    : null;

  // Cor final dos blocos escuros (Serviços, CTA final não-claro, Rodapé
  // escuro). Cascata: hex direto do lead vence tudo; senão, o campo antigo
  // `blocoEscuro: "acento"` puxa o acento; senão, o tom escuro da rampa da
  // marca. Antes era `#5C604B` hardcoded no componente (resquício do Space
  // Obra) e todo lead sem `blocoEscuro: "acento"` herdava aquela cor.
  const blocoEscuroToken = corBloco
    ? corBloco.toUpperCase()
    : blocoEscuro === "acento"
      ? accent
      : brand[900];

  if (modo === "dark") {
    const dark = rampaDark();
    return {
      brand,
      ...dark,
      "surface-tint": accent,

      // CTA no dark: botão branco com texto preto — 21:1 sobre o fundo, e o
      // preto do label bate com o preto do fundo pra dar "ilha" clara.
      primary: "#FFFFFF",
      "primary-container": dark["surface-container-high"],
      "on-primary": "#0A0A0A",
      "on-primary-container": "#F5F5F5",
      "primary-fixed": "#FFFFFF",
      "primary-fixed-dim": "#B8B8B8",
      "on-primary-fixed": "#0A0A0A",
      "on-primary-fixed-variant": "#0A0A0A",
      "inverse-primary": "#0A0A0A",

      secondary: dark["on-surface-variant"],
      "secondary-container": dark["surface-container"],
      "on-secondary": "#0A0A0A",
      "on-secondary-container": "#F5F5F5",
      "secondary-fixed": dark["surface-container-high"],
      "secondary-fixed-dim": "#3D3D3D",
      "on-secondary-fixed": "#F5F5F5",
      "on-secondary-fixed-variant": "#F5F5F5",

      tertiary: accent,
      "tertiary-container": dark["surface-container-high"],
      "on-tertiary": "#0A0A0A",
      "on-tertiary-container": "#F5F5F5",
      "tertiary-fixed": detalhe ?? accent,
      "tertiary-fixed-dim": detalhe ?? accent,
      "on-tertiary-fixed": "#0A0A0A",
      "on-tertiary-fixed-variant": "#0A0A0A",

      "inverse-surface": "#F5F5F5",
      "inverse-on-surface": "#0A0A0A",

      accent,
      "on-accent": "#0A0A0A",

      "bloco-escuro": blocoEscuroToken,
      "on-bloco-escuro": "#FFFFFF",

      signal: "#f59e0b",
      error: "#f2b8b5",
      "on-error": "#601410",
      "error-container": "#8c1d18",
      "on-error-container": "#f9dedc",

      // Hover das superfícies escuras.
      "terracota-hover": dark["surface-container-high"],
    };
  }

  // Marca neutra também zera o tingimento das superfícies e do texto.
  const tint = s < 5 ? 0 : 4;
  const tintVar = s < 5 ? 0 : 3;
  const tintSurf = s < 5 ? 0 : 6;

  // Modo neutro: título/texto principal é preto puro. Fora do neutro, um cinza
  // escuro levemente tingido pela marca preserva o ar editorial.
  let onSurface = s < 5 ? "#000000" : hsl(h, tint, 28);
  while (s >= 5 && contraste(onSurface, "#FFFFFF") < 7 && onSurface !== "#000000") {
    const atual = rgbParaHsl(hexParaRgb(onSurface));
    if (atual.l <= 8) break;
    onSurface = hsl(h, tint, atual.l - 2);
  }
  const onSurfaceVariant = hsl(h, tintVar, 44);

  // Sobrescreve o tom vivo da rampa quando o lead passou `corDetalhe`. É o
  // token que pinta filete/ícone sobre bloco escuro: manter o hex bruto evita
  // que dourado brilhante vire mostarda.
  const brandLight = detalhe ? { ...brand, 200: detalhe } : brand;

  return {
    brand: brandLight,
    background: "#ffffff",
    surface: "#ffffff",
    "surface-bright": "#ffffff",
    "surface-dim": hsl(h, tintVar, 92),
    "surface-variant": hsl(h, tintSurf, 97),
    "surface-tint": brand[700],
    "surface-container-lowest": "#ffffff",
    "surface-container-low": hsl(h, tintSurf, 97),
    "surface-container": hsl(h, tintSurf, 97),
    "surface-container-high": hsl(h, tintVar, 92),
    "surface-container-highest": hsl(h, tintVar, 92),

    "on-surface": onSurface,
    "on-background": onSurface,
    "on-surface-variant": onSurfaceVariant,

    primary: brand[700],
    "primary-container": brand[800],
    "on-primary": "#ffffff",
    "on-primary-container": "#ffffff",
    "primary-fixed": brand[50],
    // O tom vivo é o que aparece sobre fundo escuro (hover da navbar, olho do
    // podcast, ícone do rodapé): o 300 ali some de tão lavado.
    "primary-fixed-dim": brandLight[200],
    "on-primary-fixed": brand[900],
    "on-primary-fixed-variant": brand[800],
    "inverse-primary": brand[300],

    secondary: onSurfaceVariant,
    "secondary-container": brand[50],
    "on-secondary": "#ffffff",
    "on-secondary-container": brand[800],
    "secondary-fixed": brand[50],
    "secondary-fixed-dim": hsl(h, 10, 79),
    "on-secondary-fixed": brand[900],
    "on-secondary-fixed-variant": onSurface,

    tertiary: brand[500],
    "tertiary-container": brand[600],
    "on-tertiary": "#ffffff",
    "on-tertiary-container": brand[50],
    "tertiary-fixed": brand[300],
    "tertiary-fixed-dim": brand[300],
    "on-tertiary-fixed": brand[900],
    "on-tertiary-fixed-variant": brand[800],

    outline: hsl(h, tintVar, 61),
    "outline-variant": hsl(h, s < 5 ? 0 : 12, 87),

    "inverse-surface": brand[900],
    "inverse-on-surface": hsl(h, tintSurf, 97),

    accent,
    "on-accent": "#ffffff",

    "bloco-escuro": blocoEscuroToken,
    "on-bloco-escuro": "#ffffff",

    signal: "#f59e0b",
    error: "#d93b3b",
    "on-error": "#ffffff",
    "error-container": "#ffdad6",
    "on-error-container": "#93000a",

    // Nome herdado do template: é o hover das superfícies escuras.
    "terracota-hover": brand[700],
  };
}

/* ---------- tipografia ---------- */

const PESOS_TITULO = "500;600;700";
const PESOS_CORPO = "400;500;600";
const PESOS_APOIO = "400;500;600";

export function urlGoogleFonts(
  fonteTitulo,
  fonteCorpo,
  pesosTitulo,
  fonteApoio,
  italicoTitulo
) {
  const familia = (nome, pesos) =>
    `family=${nome.trim().replace(/\s+/g, "+")}:wght@${pesos}`;

  // Quando o título é italic, pede o eixo `ital,wght` só pra família do título.
  // Formato do Google Fonts: `family=Nome:ital,wght@1,300;1,400;1,500`.
  const familiaItalico = (nome, pesos) => {
    const lista = pesos
      .split(";")
      .map((p) => `1,${p.trim()}`)
      .join(";");
    return `family=${nome.trim().replace(/\s+/g, "+")}:ital,wght@${lista}`;
  };

  const doTitulo = pesosTitulo ?? PESOS_TITULO;
  const tituloUrl = italicoTitulo
    ? familiaItalico(fonteTitulo, doTitulo)
    : familia(fonteTitulo, doTitulo);

  const partes =
    fonteTitulo === fonteCorpo && !italicoTitulo
      ? [familia(fonteTitulo, pesosTitulo ?? "400;500;600;700")]
      : [tituloUrl, familia(fonteCorpo, PESOS_CORPO)];

  // A família de apoio só entra na URL se for mesmo uma terceira fonte.
  if (fonteApoio && fonteApoio !== fonteTitulo && fonteApoio !== fonteCorpo) {
    partes.push(familia(fonteApoio, PESOS_APOIO));
  }

  return `https://fonts.googleapis.com/css2?${partes.join("&")}&display=swap`;
}

/**
 * URL do Fontshare (Indian Type Foundry) — pra Satoshi, Clash Display,
 * Cabinet Grotesk e outras que não estão no Google Fonts.
 *
 * O formato é `f[]=nome-lowercase@peso,peso,peso`. Pesos usam a mesma escala
 * (400, 500, 700, etc.) mas sem `;` — separados por vírgula.
 */
export function urlFontshare(fonteTitulo, fonteCorpo, fonteApoio) {
  const slug = (nome) => nome.trim().toLowerCase().replace(/\s+/g, "-");
  const pesos = "400,500,700,900";

  const familias = new Set([slug(fonteTitulo), slug(fonteCorpo)]);
  if (fonteApoio) familias.add(slug(fonteApoio));

  const partes = [...familias].map((s) => `f[]=${s}@${pesos}`);
  return `https://api.fontshare.com/v2/css?${partes.join("&")}&display=swap`;
}

/* ---------- escrita ---------- */

function blocoTema(
  tokens,
  fonteTitulo,
  fonteCorpo,
  fonteApoio,
  fonteTituloFallback,
  fonteDecorativa
) {
  const { brand, ...resto } = tokens;
  const cores = Object.entries(resto)
    .map(([k, v]) => `        ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
    .join("\n");
  const rampa = Object.entries(brand)
    .map(([k, v]) => `          ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
    .join("\n");

  // Cascata da fonte de título: `["Recoleta", "Zodiak", "sans-serif"]` quando
  // há fallback. Serve pra fontes locais com glifos incompletos (Recoleta
  // DEMO só tem ASCII básico): o navegador cai pra fallback nos acentos.
  const tituloCascata = fonteTituloFallback
    ? `${JSON.stringify(fonteTitulo)}, ${JSON.stringify(fonteTituloFallback)}, "sans-serif"`
    : `${JSON.stringify(fonteTitulo)}, "sans-serif"`;
  const t = tituloCascata;
  const c = JSON.stringify(fonteCorpo);
  // Sem fonte de apoio declarada, `font-apoio` é a própria fonte de título —
  // quem já usava a classe não muda de aparência.
  const a = fonteApoio
    ? JSON.stringify(fonteApoio)
    : JSON.stringify(fonteTitulo);
  const d = fonteDecorativa
    ? JSON.stringify(fonteDecorativa)
    : JSON.stringify(fonteTitulo);

  return `${INICIO}
      // Gerado por \`demos/scripts/tema.mjs\` a partir da cor e das fontes do lead.
      // NÃO editar à mão: a próxima montagem sobrescreve tudo entre os marcadores.
      colors: {
        brand: {
${rampa}
        },
${cores}
      },
      backgroundImage: {
        brand: "linear-gradient(180deg,${brand[900]} 0%,${brand[800]} 55%,${brand[500]} 100%)",
      },
      fontFamily: {
        "display-lg": [${t}],
        "display-lg-mobile": [${t}],
        "headline-lg": [${t}],
        "headline-md": [${t}],
        "body-lg": [${c}, "sans-serif"],
        "body-md": [${c}, "sans-serif"],
        "label-caps": [${c}, "sans-serif"],
        display: [${t}],
        body: [${c}, "sans-serif"],
        apoio: [${a}, "sans-serif"],
        decorative: [${d}, "sans-serif"],
      },
      ${FIM}`;
}

/**
 * CSS @font-face pra fontes locais (self-hosted em `public/fonts/`).
 *
 * Existe pro caso do lead ter uma fonte licenciada que não está em Google
 * Fonts nem no Fontshare — os dois provedores públicos que o app suporta.
 * O arquivo (.otf, .ttf, .woff2) fica em `demos/app/public/fonts/`, e este
 * CSS é injetado no `<head>` do shell HTML pra o navegador achar a fonte.
 *
 * A fonte de corpo ainda vem do Google Fonts (URL normal), então este CSS
 * cobre só a família de título. Convenção do arquivo: `{FonteTitulo}.otf`
 * ou variação com peso (`Recoleta-Regular.otf`). O caminho pode ser
 * ajustado por lead com `arquivoTitulo` no tema.
 */
export function cssFonteLocal(fonteTitulo, arquivoTitulo, pesosTitulo, unicodeRange) {
  const nome = fonteTitulo.trim();
  const arquivo = arquivoTitulo || `${nome.replace(/\s+/g, "-")}.otf`;
  const caminho = arquivo.startsWith("/") ? arquivo : `/fonts/${arquivo}`;
  const pesos = (pesosTitulo || "400").split(";").map((p) => p.trim());
  const formato = arquivo.toLowerCase().endsWith(".woff2")
    ? "woff2"
    : arquivo.toLowerCase().endsWith(".woff")
      ? "woff"
      : arquivo.toLowerCase().endsWith(".ttf")
        ? "truetype"
        : "opentype";

  // Faixa Unicode opcional: limita a fonte local a certos caracteres. Serve
  // pra fontes DEMO que renderizam acentos como tofu (□) em vez de faltar de
  // verdade: sem esta faixa, o navegador acha que o glifo existe e não cai
  // pro fallback da cascata `font-family`. Ex: `U+0020-007F` = só ASCII.
  const range = unicodeRange ? `\n  unicode-range: ${unicodeRange};` : "";

  return pesos
    .map(
      (peso) => `
@font-face {
  font-family: ${JSON.stringify(nome)};
  src: url(${JSON.stringify(caminho)}) format("${formato}");
  font-weight: ${peso};
  font-style: normal;
  font-display: swap;${range}
}`
    )
    .join("");
}

export async function aplicarTema({
  corBase,
  corAcento,
  corDetalhe,
  fonteTitulo,
  fonteCorpo,
  fonteApoio,
  fonteProvedor,
  arquivoTitulo,
  pesosTitulo,
  italicoTitulo,
  fonteTituloFallback,
  unicodeRangeTitulo,
  fonteDecorativa,
  arquivoDecorativa,
  pesoDecorativa,
  modo,
  blocoEscuro,
  corBloco,
}) {
  const caminho = join(APP, "tailwind.config.ts");
  const atual = await readFile(caminho, "utf8");

  const i = atual.indexOf(INICIO);
  const f = atual.indexOf(FIM);
  if (i === -1 || f === -1) {
    throw new Error(
      "Marcadores TEMA — INÍCIO/FIM não encontrados em tailwind.config.ts. " +
        "Sem eles não dá pra trocar o tema sem risco de estragar o resto do config."
    );
  }

  const tokens = gerarTokens(
    corBase,
    corAcento,
    modo,
    corDetalhe,
    blocoEscuro,
    corBloco
  );
  const novo =
    atual.slice(0, i) +
    blocoTema(
      tokens,
      fonteTitulo,
      fonteCorpo,
      fonteApoio,
      fonteTituloFallback,
      fonteDecorativa
    ) +
    atual.slice(f + FIM.length);

  await writeFile(caminho, novo, "utf8");

  // No dark, o CTA é branco: mede o contraste do label preto (on-primary) sobre
  // o botão branco. No light, é o inverso — label branco sobre botão preto.
  const razaoCta =
    modo === "dark"
      ? contraste(tokens.primary, tokens["on-primary"])
      : contraste(tokens.primary, "#FFFFFF");
  const razaoTexto = contraste(tokens["on-surface"], tokens.background);

  // `corBloco` entra como hex bruto e não passa pelo escurecimento que a rampa
  // faz sozinha, então é o único fundo grande do site que pode sair claro com
  // texto branco em cima. Serviços, CTA final e rodapé escuro usam esse token —
  // errar aqui deixa três seções ilegíveis de uma vez.
  const razaoBloco = contraste(tokens["bloco-escuro"], tokens["on-bloco-escuro"]);

  // Provedor `local`: fonte de título vem de arquivo hospedado em
  // `public/fonts/` via @font-face; fonte de corpo continua no Google Fonts.
  const fontesUrl =
    fonteProvedor === "local" || fonteProvedor === "system"
      ? urlGoogleFonts(fonteCorpo, fonteCorpo, null, fonteApoio, false)
      : fonteProvedor === "fontshare"
        ? urlFontshare(fonteTitulo, fonteCorpo, fonteApoio)
        : urlGoogleFonts(
            fonteTitulo,
            fonteCorpo,
            pesosTitulo,
            fonteApoio,
            italicoTitulo
          );

  // URL extra pra fonte de fallback do título. Serve quando a fonte local
  // tem glifos incompletos (Recoleta DEMO só tem ASCII básico): o navegador
  // cai na Zodiak/Fraunces nos acentos, mantendo o look serifado coeso.
  const fontesFallbackUrl =
    fonteProvedor === "local" && fonteTituloFallback
      ? urlFontshare(fonteTituloFallback, fonteTituloFallback)
      : "";

  const fontesLocalCss = [
    fonteProvedor === "local"
      ? cssFonteLocal(fonteTitulo, arquivoTitulo, pesosTitulo, unicodeRangeTitulo)
      : "",
    fonteDecorativa && arquivoDecorativa
      ? cssFonteLocal(
          fonteDecorativa,
          arquivoDecorativa,
          pesoDecorativa ?? "400"
        )
      : "",
  ].join("");

  return {
    tokens,
    // Uma fonte de peso único (Poiret One e afins) não pode receber negrito
    // sintético do navegador: quem monta o HTML usa isso pra travar o peso.
    tituloPesoUnico: Boolean(pesosTitulo) && !pesosTitulo.includes(";"),
    italicoTitulo: Boolean(italicoTitulo),
    fontesUrl,
    fontesFallbackUrl,
    fontesLocalCss,
    fonteProvedor: fonteProvedor ?? "google",
    contraste: {
      ctaComTextoBranco: Number(razaoCta.toFixed(2)),
      textoNoFundo: Number(razaoTexto.toFixed(2)),
      textoNoBloco: Number(razaoBloco.toFixed(2)),
    },
  };
}

/* ---------- CLI ---------- */

if (process.argv[1] && process.argv[1].endsWith("tema.mjs")) {
  const [, , cor, titulo = "Poppins", corpo = "Inter"] = process.argv;
  if (!cor) {
    console.error('Uso: node demos/scripts/tema.mjs "#RRGGBB" [FonteTitulo] [FonteCorpo]');
    process.exit(1);
  }
  const r = await aplicarTema({
    corBase: cor,
    fonteTitulo: titulo,
    fonteCorpo: corpo,
  });
  console.log(`Tema aplicado a partir de ${cor}`);
  console.log(`  primary            ${r.tokens.primary}`);
  console.log(`  primary-container  ${r.tokens["primary-container"]}`);
  console.log(`  on-surface         ${r.tokens["on-surface"]}`);
  console.log(
    `  contraste CTA      ${r.contraste.ctaComTextoBranco}:1 ` +
      `${r.contraste.ctaComTextoBranco >= 4.5 ? "(AA ok)" : "(ABAIXO DE AA)"}`
  );
  console.log(
    `  contraste texto    ${r.contraste.textoNoFundo}:1 ` +
      `${r.contraste.textoNoFundo >= 4.5 ? "(AA ok)" : "(ABAIXO DE AA)"}`
  );
}
