import { cp, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const origem = resolve(__dirname, "..", "assets", "template");
const workspace = resolve(process.argv[2] ?? process.cwd());
const destino = join(workspace, "demos");

if (existsSync(destino)) {
  console.error(`A pasta já existe: ${destino}`);
  console.error("Escolha um workspace limpo ou preserve a estrutura existente.");
  process.exit(1);
}

await mkdir(workspace, { recursive: true });
await cp(origem, destino, { recursive: true, errorOnExist: true });

console.log(`Template instalado em: ${destino}`);
console.log("Próximo passo: npm --prefix demos/app install");
console.log("Lead de referência: demos/leads/exemplo/lead.json");
