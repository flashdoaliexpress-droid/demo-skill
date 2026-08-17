/**
 * Builda e publica a demo do lead na Vercel.
 *
 *   node demos/scripts/publicar.mjs <slug>
 *
 * Roda depois do `montar.mjs`. Um projeto na Vercel por lead, nomeado com o
 * slug — rodar de novo faz redeploy no mesmo projeto, na mesma URL, em vez de
 * criar um `<slug>-2`.
 */

import { readFile, writeFile, mkdir, rm, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEMOS = join(__dirname, "..");
const APP = join(DEMOS, "app");
const LEADS = join(DEMOS, "leads");

function rodar(comando, args, opcoes = {}) {
  const r = spawnSync(comando, args, {
    stdio: opcoes.capturar ? "pipe" : "inherit",
    shell: true,
    encoding: "utf8",
    ...opcoes,
  });
  if (r.status !== 0) {
    if (opcoes.capturar) {
      process.stderr.write(r.stdout ?? "");
      process.stderr.write(r.stderr ?? "");
    }
    throw new Error(`falhou: ${comando} ${args.join(" ")}`);
  }
  return `${r.stdout ?? ""}${r.stderr ?? ""}`;
}

async function main() {
  const slug = process.argv[2];
  if (!slug) {
    console.error("Uso: node demos/scripts/publicar.mjs <slug>");
    process.exit(1);
  }

  const ativo = JSON.parse(
    await readFile(join(APP, "src", "conteudo", "ativo.json"), "utf8")
  );
  if (ativo.slug !== slug) {
    console.error(
      `O app está montado com "${ativo.slug}", não com "${slug}".\n` +
        `Rode antes: node demos/scripts/montar.mjs ${slug}`
    );
    process.exit(1);
  }

  if (!existsSync(join(APP, "node_modules"))) {
    console.log("Instalando dependências do app…\n");
    rodar("npm", ["install"], { cwd: APP });
  }

  console.log(`\nBuildando ${slug}…\n`);
  rodar("npm", ["run", "build"], { cwd: APP });

  // Cada lead publica da própria pasta: assim o estado de link da Vercel de um
  // não vaza pro outro.
  const destino = join(LEADS, slug, "dist");
  await rm(destino, { recursive: true, force: true });
  await mkdir(destino, { recursive: true });
  await cp(join(APP, "dist"), destino, { recursive: true });
  // Sem o vercel.json junto, as rotas internas (/sobre, /projetos/x) dão 404.
  await cp(join(APP, "vercel.json"), join(destino, "vercel.json"));

  console.log(`\nPublicando na Vercel como projeto "${slug}"…\n`);
  const saida = rodar(
    "npx",
    ["vercel", "deploy", ".", "--prod", "--yes", "--project", slug],
    { cwd: destino, capturar: true }
  );

  const url = saida.match(/https:\/\/[^\s]+\.vercel\.app/g)?.pop();

  if (!url) {
    process.stdout.write(saida);
    console.error("\nDeploy terminou mas não consegui achar a URL na saída.");
    process.exit(1);
  }

  await writeFile(
    join(LEADS, slug, "url.txt"),
    `${url}\npublicado em ${new Date().toISOString()}\n`,
    "utf8"
  );

  console.log(`\n  ${url}\n`);
  if (ativo.site.url !== url) {
    console.log(
      `  Atenção: lead.json aponta site.url = ${ativo.site.url}\n` +
        `  Se for a URL final, ajuste e rode montar + publicar de novo pra o\n` +
        `  canonical e o JSON-LD baterem com o endereço real.\n`
    );
  }
}

main().catch((err) => {
  console.error(`\n${err.message}\n`);
  process.exit(1);
});
