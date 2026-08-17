import { Fragment, type ReactNode } from "react";

/**
 * Renderiza `**assim**` como destaque dentro de um parágrafo.
 *
 * O template destaca termos soltos no meio do texto (a faculdade, o registro
 * profissional, o nome da cidade). Sem isso, a copy do lead teria que ser texto
 * chapado — ou cada destaque viraria um campo novo no JSON.
 */
export function comDestaque(texto: string): ReactNode {
  const partes = texto.split(/\*\*(.+?)\*\*/g);

  return partes.map((parte, i) =>
    // Índice ímpar é o que estava entre os asteriscos.
    i % 2 === 1 ? (
      <strong key={i} className="font-medium">
        {parte}
      </strong>
    ) : (
      <Fragment key={i}>{parte}</Fragment>
    )
  );
}
