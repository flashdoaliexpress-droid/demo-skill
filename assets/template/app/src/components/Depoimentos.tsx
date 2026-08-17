import { useEffect, useRef, useState } from "react";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { conteudo } from "../conteudo";

/**
 * Prova social. Dois arranjos:
 *
 * `cards` (default) — carrossel horizontal com moldura e setas do template.
 * `minimal` — uma citação por vez, sem caixa e sem seta: tipografia grande
 * trocando sozinha, com filetes numerados fazendo as vezes de controle. É o
 * arranjo pra quem tem depoimentos curtos, onde o card vira caixa vazia.
 */
export default function Depoimentos() {
  const ref = useGsapReveal<HTMLElement>();
  const scrollerRef = useRef<HTMLDivElement>(null);

  const dados = conteudo.depoimentos;
  const total = dados?.itens.length ?? 0;
  const minimal = dados?.layout === "minimal";
  // Assinatura (nome, contexto, nota agregada) só aparece com fonte pública
  // verificável. Sem `fonteReal`, a seção é toda anônima mesmo que alguém tenha
  // deixado um nome no JSON: o `montar.mjs` barra antes, isso aqui é o segundo
  // fecho — a regra tem que ser verdade também na renderização.
  const assinado = dados?.fonteReal === true;
  const [ativo, setAtivo] = useState(0);
  // Zera o relógio quando o visitante escolhe um depoimento na mão.
  const [ciclo, setCiclo] = useState(0);

  useEffect(() => {
    if (!minimal || total < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => setAtivo((i) => (i + 1) % total), 7000);
    return () => window.clearInterval(timer);
  }, [minimal, total, ciclo]);

  if (!dados || total === 0) return null;

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 24 : 320;
    el.scrollBy({ left: step * dir, behavior: "smooth" });
  };

  const cabecalho = (
    <div className="flex flex-col gap-6 mb-14 md:mb-20 max-w-3xl mx-auto text-center items-center">
      <span
        data-reveal
        className="font-label-caps text-[11px] tracking-[0.3em] uppercase text-on-surface-variant"
      >
        {dados.olho}
      </span>
      {/* Título numa cor só: o realce continua marcado no lead.json, mas aqui
          não vira segundo tom — a linha inteira sai na cor da marca. */}
      <h2
        id="depoimentos-headline"
        className="font-display-lg text-[40px] md:text-[52px] lg:text-[56px] leading-[1.05] tracking-[0.03em] uppercase text-on-surface"
      >
        {dados.titulo.antes} {dados.titulo.realce} {dados.titulo.depois}
      </h2>
      {assinado && dados.resumoNota && (
        <div data-reveal className="flex items-baseline gap-3">
          <span aria-hidden className="w-8 h-[2px] bg-accent" />
          <span className="font-display-lg text-[28px] md:text-[32px] leading-none text-on-surface">
            {dados.resumoNota.valor}
          </span>
          <span className="font-body-md text-body-md text-on-surface/70">
            {dados.resumoNota.base}
          </span>
        </div>
      )}
    </div>
  );

  if (minimal) {
    return (
      <section
        ref={ref}
        id="depoimentos"
        aria-labelledby="depoimentos-headline"
        className="relative w-full bg-surface overflow-hidden"
        data-reveal-stagger="0.15"
      >
        <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pt-10 pb-20 md:pt-16 md:pb-28">
          {cabecalho}

          {/* As citações dividem a mesma célula do grid: a seção não pula de
              altura quando troca de um depoimento curto pra um longo. */}
          <div data-entra="direita" className="grid max-w-[900px] mx-auto text-center justify-items-center">
            {dados.itens.map((item, i) => (
              <figure
                key={i}
                style={{ gridArea: "1 / 1" }}
                aria-hidden={i !== ativo || undefined}
                className={`transition-opacity duration-700 ease-in-out ${
                  i === ativo ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <blockquote className="font-body-lg text-[16px] md:text-[18px] leading-[1.7] tracking-[0.01em] text-on-surface/85 max-w-[62ch]">
                  <span aria-hidden className="text-accent">&ldquo;</span>
                  {item.texto}
                  <span aria-hidden className="text-accent">&rdquo;</span>
                </blockquote>
                {/* Sem nome nem contexto (depoimento escrito pra demo), a
                    assinatura inteira sai — inclusive o filete, que sozinho
                    ficaria pendurado embaixo da citação. */}
                {assinado && (item.nome || item.contexto) && (
                  <figcaption className="mt-8 flex items-center gap-3">
                    <span aria-hidden className="w-8 h-px bg-accent" />
                    {item.nome && (
                      <span className="font-label-caps text-[11px] md:text-[12px] tracking-[0.22em] uppercase text-on-surface">
                        {item.nome}
                      </span>
                    )}
                    {item.contexto && (
                      <span className="font-body-md text-[12px] text-on-surface/45">
                        {item.contexto}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>

          {/* Controles: filetes numerados, sem seta */}
          {total > 1 && (
            <div data-reveal className="flex items-center justify-center gap-3 mt-6 md:mt-10">
              {dados.itens.map((item, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setAtivo(i);
                    setCiclo((c) => c + 1);
                  }}
                  aria-label={
                    assinado && item.nome
                      ? `Ver o depoimento de ${item.nome}`
                      : `Ver o depoimento ${i + 1} de ${total}`
                  }
                  aria-current={i === ativo || undefined}
                  className="group py-3"
                >
                  <span
                    className={`block h-px transition-all duration-500 ${
                      i === ativo
                        ? "w-14 bg-accent"
                        : "w-7 bg-on-surface/25 group-hover:bg-on-surface/60"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      id="depoimentos"
      aria-labelledby="depoimentos-headline"
      className="relative w-full bg-surface"
      data-reveal-stagger="0.15"
    >
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-20 md:py-32">
        {cabecalho}

        {/* Carrossel */}
        <div
          data-reveal
          className="relative w-[calc(100%+20px)] md:w-[calc(100%+64px)] -ml-margin-mobile md:-ml-margin-desktop pl-margin-mobile md:pl-margin-desktop overflow-hidden"
        >
          <div
            ref={scrollerRef}
            className="flex gap-6 lg:gap-8 overflow-x-auto snap-x snap-mandatory pb-4 pr-margin-mobile md:pr-margin-desktop"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {dados.itens.map((item, i) => (
              <figure
                key={i}
                data-card
                className="group relative snap-start shrink-0 w-[85vw] sm:w-[420px] md:w-[460px] bg-surface-variant border border-outline-variant rounded-lg p-8 md:p-10 lg:p-12 transition-shadow duration-500 hover:shadow-soft overflow-hidden"
              >
                <span
                  aria-hidden
                  className="absolute -top-8 right-6 md:right-10 font-display-lg text-[160px] md:text-[200px] leading-none text-on-surface/[0.05] select-none pointer-events-none"
                >
                  &ldquo;
                </span>

                <blockquote
                  className={`relative z-10 font-body-lg text-body-lg text-on-surface leading-[1.6] ${
                    assinado && (item.nome || item.contexto) ? "mb-8" : ""
                  }`}
                >
                  {item.texto}
                </blockquote>

                {assinado && (item.nome || item.contexto) && (
                  <figcaption className="relative z-10 flex items-center gap-3">
                    <span aria-hidden className="w-8 h-[2px] bg-accent" />
                    <div className="flex flex-col">
                      {item.nome && (
                        <span className="font-headline-md text-[14px] md:text-[15px] tracking-[0.12em] uppercase text-on-surface">
                          {item.nome}
                        </span>
                      )}
                      {item.contexto && (
                        <span className="font-body-md text-body-md text-on-surface/60 leading-[1.4] mt-1">
                          {item.contexto}
                        </span>
                      )}
                    </div>
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>

        {/* Controles */}
        {total > 1 && (
          <div data-reveal className="flex items-center gap-6 mt-8 md:mt-10">
            <div className="flex gap-2">
              <button
                aria-label="Depoimento anterior"
                onClick={() => scrollBy(-1)}
                className="w-12 h-12 flex items-center justify-center border border-outline-variant bg-surface hover:bg-primary hover:text-on-primary hover:border-primary transition-colors duration-300 text-on-surface"
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 0" }}
                >
                  chevron_left
                </span>
              </button>
              <button
                aria-label="Próximo depoimento"
                onClick={() => scrollBy(1)}
                className="w-12 h-12 flex items-center justify-center border border-outline-variant bg-surface hover:bg-primary hover:text-on-primary hover:border-primary transition-colors duration-300 text-on-surface"
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 0" }}
                >
                  chevron_right
                </span>
              </button>
            </div>
            <span className="font-label-caps text-label-caps tracking-[0.25em] text-on-surface-variant uppercase">
              01 - {String(total).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
