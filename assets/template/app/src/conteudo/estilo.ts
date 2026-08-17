import { conteudo } from ".";

/**
 * Classes dos detalhes da marca (ícone, filete, seta, número, contorno).
 *
 * O tema escolhe entre dois tons: o `primary`, escurecido até passar em AA
 * sobre branco, e o tom vivo da rampa, que é o mesmo em fundo claro e escuro.
 * As duas classes aparecem escritas aqui de propósito — o Tailwind só gera o
 * que consegue ler no código, então string montada em runtime não funcionaria.
 */
const vivo = conteudo.tema.detalhes === "vivo";

export const DETALHE_TEXTO = vivo ? "text-primary-fixed-dim" : "text-primary";
export const DETALHE_BORDA = vivo ? "border-primary-fixed-dim" : "border-primary";
export const DETALHE_FUNDO = vivo ? "bg-primary-fixed-dim" : "bg-primary";
