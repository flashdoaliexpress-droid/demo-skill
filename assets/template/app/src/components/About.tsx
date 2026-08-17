import { useGsapReveal } from "../hooks/useGsapReveal";
import { conteudo } from "../conteudo";
import { comDestaque } from "../conteudo/texto";
import { DETALHE_BORDA, DETALHE_TEXTO } from "../conteudo/estilo";
import Metricas from "./Metricas";

/**
 * A grade da equipe encolhe junto com o time. Um arquiteto solo num
 * `lg:grid-cols-3` viraria um card gigante e desalinhado — aqui a largura máxima
 * acompanha a quantidade de pessoas.
 */
function gradeEquipe(total: number): string {
  if (total === 2) return "grid-cols-1 sm:grid-cols-2 max-w-[720px]";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
}

/**
 * Bloco de texto do Sobre — compartilhado pelos dois layouts.
 */
function TextoSobre() {
  const { sobre } = conteudo;
  return (
    <>
      <span data-reveal className="font-label-caps text-[11px] tracking-[0.3em] uppercase text-on-surface-variant">
        {sobre.olho}
      </span>

      <h2 className="font-display-lg text-[32px] md:text-[44px] leading-[1.15] tracking-[0.03em] text-on-surface mt-6 mb-8 uppercase">
        {sobre.titulo.antes}{" "}
        <span className="border-b-2 border-primary-fixed-dim pb-1 inline-block">
          {sobre.titulo.realce}
        </span>{" "}
        {sobre.titulo.depois}
      </h2>

      <div data-reveal className="space-y-5 font-body-md text-on-surface/85 border-l border-outline-variant pl-6 mb-8">
        {sobre.paragrafos.map((paragrafo, i) => (
          <p key={i} className="leading-[1.8]">
            {comDestaque(paragrafo)}
          </p>
        ))}
      </div>

      {sobre.metricas && sobre.metricas.length > 0 && (
        <Metricas itens={sobre.metricas} />
      )}

      <div data-reveal className="border-t border-outline-variant/60 pt-5 space-y-2">
        <p className="font-label-caps text-[10px] tracking-[0.25em] text-on-surface/80 uppercase">
          {sobre.credenciais.principal}
          <span className="text-on-surface-variant/70">
            {" · "}
            {sobre.credenciais.complemento}
          </span>
        </p>
        <p className="font-label-caps text-[10px] tracking-[0.25em] text-on-surface-variant/80 uppercase">
          {sobre.frentes.join(" · ")}
        </p>
      </div>
    </>
  );
}

/**
 * Layout solo: retrato grande à esquerda, encostado na borda (sem margem) no
 * desktop, com o texto à direita. No mobile empilha e ganha um respiro no topo
 * pra não encostar no hero.
 */
function AboutSolo() {
  const ref = useGsapReveal<HTMLElement>();
  const { sobre, tema } = conteudo;
  const pessoa = sobre.equipe.pessoas[0];
  const dark = tema.modo === "dark";

  return (
    <section ref={ref} id="sobre" className="relative w-full bg-background overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch">
        {/* Retrato — esquerda, sem borda, encosta na lateral no desktop.
            Com `fotoAjuste: "contain"` no mobile a imagem usa `cover` mesmo
            assim: o container é estreito e o `contain` gera faixa branca nas
            laterais. No desktop o `contain` volta a valer, porque a coluna é
            metade da tela e o letterbox fica coerente com o layout editorial. */}
        <div
          data-entra="esquerda"
          className="relative order-1 min-h-[70vh] sm:min-h-[82vh] lg:min-h-[720px] mt-10 lg:mt-0"
        >
          <img
            src={pessoa.foto}
            alt={`${pessoa.nome}, ${pessoa.cargo}.`}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover ${
              pessoa.fotoAjuste === "contain" ? "lg:object-contain" : ""
            } ${dark ? "ring-1 ring-white/20 ring-inset" : ""}`}
            style={{ objectPosition: pessoa.fotoPosicao ?? "top" }}
          />
        </div>

        {/* Texto — direita */}
        <div
          data-entra="direita"
          className="order-2 flex flex-col justify-center py-16 md:py-24 lg:py-28 px-margin-mobile md:px-margin-desktop lg:pl-16 xl:pl-24"
        >
          <div className="max-w-[600px]">
            <TextoSobre />
            <a
              data-reveal
              href={sobre.cta.href}
              className={`group inline-flex items-center gap-3 font-label-caps text-label-caps tracking-[0.3em] text-on-surface border-b ${DETALHE_BORDA} pb-1 transition-colors uppercase self-start mt-10`}
            >
              {sobre.cta.texto}
              <span className={`${DETALHE_TEXTO} transform group-hover:translate-x-1 transition-transform text-[18px]`}>
                →
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Layout de escritório (2+ arquitetos): intro larga e a grade de retratos.
 */
function AboutEquipe() {
  const ref = useGsapReveal<HTMLElement>();

  const { sobre, marca } = conteudo;
  const pessoas = sobre.equipe.pessoas;

  return (
    <section
      ref={ref}
      id="sobre"
      className="relative w-full bg-background py-24 md:py-32 overflow-hidden"
    >
      {/* Giant watermark com o monograma da marca */}
      <div
        aria-hidden
        className="absolute inset-0 flex justify-center items-center pointer-events-none overflow-hidden z-0 opacity-[0.04]"
      >
        <span className="font-display-lg text-[280px] md:text-[440px] leading-none text-on-surface select-none -translate-y-8 tracking-tighter">
          {marca.monograma}
        </span>
      </div>

      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop relative z-10">
        {/* Intro */}
        <div className="max-w-[900px]">
          <TextoSobre />
        </div>

        {/* Team grid */}
        <div className="mt-16 md:mt-24">
          <div className="flex items-end justify-between border-b border-outline-variant pb-5 mb-10 md:mb-14">
            <h3 className="font-headline-md text-[16px] md:text-[18px] tracking-[0.1em] uppercase text-on-surface">
              {sobre.equipe.titulo}
            </h3>
            <span className="font-label-caps text-[11px] tracking-[0.3em] uppercase text-on-surface-variant hidden sm:block">
              {sobre.equipe.nota}
            </span>
          </div>

          <div className={`grid gap-8 md:gap-10 ${gradeEquipe(pessoas.length)}`}>
            {pessoas.map((p) => (
              <article key={p.nome} data-reveal className="group flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-surface-variant transition-shadow duration-500 group-hover:shadow-soft">
                  <img
                    src={p.foto}
                    alt={`${p.nome}, ${p.cargo}.`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover grayscale-[0.3] transition-[filter,transform] duration-700 group-hover:grayscale-0 group-hover:scale-[1.02]"
                    style={{ objectPosition: p.fotoPosicao ?? "top" }}
                  />
                </div>
                <div className="pt-5">
                  <h4 className="font-display text-[19px] md:text-[20px] tracking-[0.01em] text-on-surface">
                    {p.nome}
                  </h4>
                  <p className="font-label-caps text-[10px] tracking-[0.22em] uppercase text-accent mt-2">
                    {p.cargo}
                  </p>
                  <p className="font-body-md text-[13px] leading-[1.6] text-on-surface/75 mt-3">
                    {p.foco}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-12 md:mt-16">
            <a
              href={sobre.cta.href}
              className={`group inline-flex items-center gap-3 font-label-caps text-label-caps tracking-[0.3em] text-on-surface border-b ${DETALHE_BORDA} pb-1 transition-colors uppercase`}
            >
              {sobre.cta.texto}
              <span className={`${DETALHE_TEXTO} transform group-hover:translate-x-1 transition-transform text-[18px]`}>
                →
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function About() {
  const solo = conteudo.sobre.equipe.pessoas.length === 1;
  return solo ? <AboutSolo /> : <AboutEquipe />;
}
