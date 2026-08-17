import type { Conteudo } from "./tipos";
import dados from "./ativo.json";

/**
 * Conteúdo do lead da vez.
 *
 * `ativo.json` é gerado por `demos/scripts/montar.mjs` a partir de
 * `demos/leads/<slug>/lead.json`. Nunca editar na mão: a próxima montagem
 * sobrescreve. O conteúdo fictício de `leads/exemplo` existe apenas para
 * validar a instalação em um workspace limpo.
 *
 * Os mesmos dados são lidos pelos scripts de build (prerender e sitemap), por
 * isso o formato é JSON e não TS.
 */
export const conteudo = dados as Conteudo;

export type { Conteudo } from "./tipos";
