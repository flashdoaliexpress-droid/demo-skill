import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DIST = join(ROOT, "dist");

// Mesma fonte que o app: o conteúdo do lead montado.
const conteudo = JSON.parse(
  await readFile(join(ROOT, "src", "conteudo", "ativo.json"), "utf8")
);

const SITE_URL = conteudo.site.url;
const MARCA = conteudo.marca.nome;
const DEFAULT_OG = conteudo.site.ogImage.startsWith("http")
  ? conteudo.site.ogImage
  : `${SITE_URL}${conteudo.site.ogImage}`;

// Todas as rotas do SEO menos a home, que já está pronta no index.html do build.
const STATIC_ROUTES = Object.entries(conteudo.seo.rotas)
  .filter(([path]) => path !== "/")
  .map(([path, { title, description }]) => ({ path, title, description }));

function extractProjects(src) {
  // Naive but effective: extract each project object as a substring
  const projects = [];
  const start = src.indexOf("export const PROJECTS");
  if (start === -1) return projects;

  const objRegex = /\{\s*slug:\s*"([^"]+)",\s*title:\s*"([^"]+)",[\s\S]*?city:\s*"([^"]+)",[\s\S]*?description:\s*\[\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = objRegex.exec(src)) !== null) {
    if (m.index < start) continue;
    projects.push({
      slug: m[1],
      title: m[2],
      city: m[3],
      description: m[4].replace(/\\"/g, '"').replace(/\\n/g, " "),
    });
  }
  return projects;
}

function truncate(str, max = 155) {
  if (str.length <= max) return str;
  return str.slice(0, max - 3).trimEnd() + "...";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildMetaBlock({
  title,
  description,
  canonical,
  ogImage,
  type = "website",
  jsonLd,
}) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const c = escapeHtml(canonical);
  const img = escapeHtml(ogImage);
  const jsonLdStr = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : "";
  return `
    <link rel="canonical" href="${c}" data-prerender />
    <meta property="og:url" content="${c}" data-prerender />
    <meta property="og:title" content="${t}" data-prerender />
    <meta property="og:description" content="${d}" data-prerender />
    <meta property="og:type" content="${type}" data-prerender />
    <meta property="og:image" content="${img}" data-prerender />
    <meta name="twitter:title" content="${t}" data-prerender />
    <meta name="twitter:description" content="${d}" data-prerender />
    <meta name="twitter:image" content="${img}" data-prerender />
    ${jsonLdStr}
  `;
}

function rewriteHtml(shell, { title, description, canonical, ogImage, type, jsonLd }) {
  let html = shell;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);

  // Replace description
  html = html.replace(
    /<meta\s+name="description"[^>]*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );

  // Remove default canonical + og/twitter tags that will be overridden
  html = html.replace(/<link rel="canonical"[^>]*\/>\s*/g, "");
  html = html.replace(/<meta property="og:url"[^>]*\/>\s*/g, "");
  html = html.replace(/<meta property="og:title"[^>]*\/>\s*/g, "");
  html = html.replace(/<meta property="og:description"[^>]*\/>\s*/g, "");
  html = html.replace(/<meta property="og:type"[^>]*\/>\s*/g, "");
  html = html.replace(/<meta property="og:image" content="[^"]*"\s*\/>\s*/g, "");
  html = html.replace(/<meta name="twitter:title"[^>]*\/>\s*/g, "");
  html = html.replace(/<meta name="twitter:description"[^>]*\/>\s*/g, "");
  html = html.replace(/<meta name="twitter:image"[^>]*\/>\s*/g, "");

  // Inject new tags just before </head>
  const block = buildMetaBlock({ title, description, canonical, ogImage, type, jsonLd });
  html = html.replace("</head>", `${block}</head>`);

  return html;
}

async function writeRoute(shell, route) {
  const canonical = `${SITE_URL}${route.path}`;
  const html = rewriteHtml(shell, {
    title: route.title,
    description: route.description,
    canonical,
    ogImage: route.ogImage ?? DEFAULT_OG,
    type: route.type ?? "website",
    jsonLd: route.jsonLd,
  });
  const outDir = join(DIST, route.path.replace(/^\//, ""));
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, "index.html"), html, "utf8");
}

async function main() {
  const shellPath = join(DIST, "index.html");
  const shell = await readFile(shellPath, "utf8");

  // Lead com portfólio real (`projetos.itens`) manda: os projetos vêm do JSON
  // montado, que é dado estruturado. Só quando ele não existe é que vale o
  // garimpo no texto do `data.ts`, que é o caminho dos 9 ilustrativos.
  const projects = conteudo.projetos.itens?.length
    ? conteudo.projetos.itens.map((p) => ({
        slug: p.slug,
        title: p.titulo,
        city: p.cidade,
        description: p.descricao[0] ?? p.subtitulo ?? "",
      }))
    : extractProjects(
        await readFile(join(ROOT, "src", "projects", "data.ts"), "utf8")
      );

  let count = 0;

  for (const route of STATIC_ROUTES) {
    await writeRoute(shell, route);
    count++;
  }

  for (const p of projects) {
    const description = truncate(p.description);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: p.title,
      description: p.description,
      author: { "@id": `${SITE_URL}/#business` },
      locationCreated: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressLocality: p.city,
          addressCountry: "BR",
        },
      },
      url: `${SITE_URL}/projetos/${p.slug}`,
    };
    await writeRoute(shell, {
      path: `/projetos/${p.slug}`,
      title: `${p.title} · ${p.city} · ${MARCA}`,
      description,
      type: "article",
      jsonLd,
    });
    count++;
  }

  console.log(
    `Prerendered ${count} routes (${STATIC_ROUTES.length} static + ${projects.length} projects)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
