import { useRef } from "react";
import { Link } from "react-router-dom";
import { useInView } from "../hooks/useInView";
import { useAutoScroll } from "../hooks/useAutoScroll";
import { PROJECTS as PROJECT_DATA } from "../projects/data";
import { conteudo } from "../conteudo";

type CardProject = {
  index: string;
  slug: string;
  title: string;
  location: string;
  image: string;
};

// Home: ordem invertida (os últimos projetos aparecem primeiro)
const PROJECTS: CardProject[] = [...PROJECT_DATA]
  .reverse()
  .map((p, i) => ({
    index: String(i + 1).padStart(2, "0"),
    slug: p.slug,
    title: p.title,
    location: p.city.toUpperCase(),
    image: p.cover,
  }));

export default function Projects() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const header = useInView<HTMLDivElement>(0.2);
  // `cinema`: faixa full-bleed com capas coladas e loop infinito, sem setas.
  const cinema = conteudo.projetos.layout === "cinema";
  // `direita`: as capas deslizam pra direita, entrando pela borda esquerda.
  const reverso = conteudo.projetos.direcao === "direita";

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 24 : 320;
    el.scrollBy({ left: step * dir, behavior: "smooth" });
  };

  // Auto-avança devagar quando o carrossel entra em vista. Para se o usuário
  // interagir com o próprio carrossel (não com o resto da página).
  useAutoScroll(scrollerRef, sectionRef, { loop: cinema, reverso });

  if (cinema) {
    // Duas cópias da lista pra emenda invisível do loop.
    const trilha = [...PROJECTS, ...PROJECTS];
    return (
      <section
        ref={sectionRef}
        id="projetos"
        className="relative w-full overflow-hidden bg-background py-20 md:py-28"
      >
        {/* Header dentro da grade normal */}
        <div
          ref={header.ref}
          className={`w-full px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto mb-10 md:mb-14 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 opacity-0 ${
            header.inView ? "animate-fade-up" : ""
          }`}
        >
          <h2 className="font-display-lg text-[32px] md:text-[40px] leading-[1.12] tracking-[0.04em] uppercase text-on-surface">
            {conteudo.projetos.titulo.antes}{" "}
            <span
              className={
                conteudo.projetos.titulo.realceDecorativo
                  ? "font-decorative font-normal tracking-[0.16em] inline-block"
                  : "border-b-2 border-accent/40 pb-1 inline-block"
              }
            >
              {conteudo.projetos.titulo.realce}
            </span>{" "}
            {conteudo.projetos.titulo.depois}
          </h2>
          <div className="flex flex-col items-start md:items-end gap-2 shrink-0 pb-1">
            <span className="font-label-caps text-[11px] tracking-[0.3em] text-on-surface-variant uppercase">
              {String(PROJECTS.length).padStart(2, "0")} PROJETOS
            </span>
            <div className="w-16 h-px bg-outline-variant" />
          </div>
        </div>

        {/* Faixa full-bleed: capas coladas, título por cima, sem setas */}
        <div
          ref={scrollerRef}
          className="flex w-full overflow-x-auto"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          aria-label="Projetos do escritório"
        >
          {trilha.map((p, i) => {
            const duplicata = i >= PROJECTS.length;
            return (
              <Link
                key={`${p.slug}-${i}`}
                to={`/projetos/${p.slug}`}
                data-card
                aria-hidden={duplicata || undefined}
                tabIndex={duplicata ? -1 : undefined}
                className="group relative shrink-0 w-[78vw] sm:w-[44vw] lg:w-[30vw] xl:w-[26vw] aspect-[3/4] overflow-hidden"
              >
                <img
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  src={p.image}
                  alt={duplicata ? "" : `Capa do projeto ${p.title}, em ${p.location}`}
                  loading="lazy"
                  decoding="async"
                />
                {/* Gradiente pra leitura do título */}
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 flex flex-col gap-1">
                  <span className="font-label-caps text-[10px] tracking-[0.3em] text-white/60 uppercase">
                    {p.index} · {p.location}
                  </span>
                  <h3 className="font-headline-md text-[16px] md:text-[18px] uppercase tracking-[0.12em] text-white">
                    {p.title}
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Link discreto pra lista completa */}
        <div className="w-full px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto mt-8 md:mt-10 flex justify-end">
          <Link className="group flex items-center gap-3" to="/projetos">
            <span className="font-label-caps text-label-caps tracking-[0.3em] text-on-surface group-hover:text-primary transition-colors duration-300 uppercase">
              {conteudo.projetos.verTodos}
            </span>
            <span className="text-on-surface group-hover:text-primary transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="projetos"
      className="relative w-full overflow-hidden bg-background py-20 md:py-32"
    >
      {/* Terracotta band crossing the middle */}
      <div
        aria-hidden
        className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-[280px] md:h-[360px] bg-primary-container z-0"
      />

      <div className="relative z-10 w-full px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto flex flex-col gap-10">
        {/* Header */}
        <div
          ref={header.ref}
          className={`flex flex-col md:flex-row justify-between items-end gap-8 mb-4 opacity-0 ${
            header.inView ? "animate-fade-up" : ""
          }`}
        >
          <div className="flex flex-col gap-4 max-w-2xl">
            <h2 className="font-display-lg text-[40px] md:text-[44px] leading-[1.1] tracking-[0.04em] uppercase text-on-surface">
              {conteudo.projetos.titulo.antes}{" "}
              <span
                className={
                  conteudo.projetos.titulo.realceDecorativo
                    ? "font-decorative font-normal tracking-[0.16em] inline-block"
                    : "border-b-2 border-on-surface/30 pb-1 inline-block"
                }
              >
                {conteudo.projetos.titulo.realce}
              </span>{" "}
              {conteudo.projetos.titulo.depois}
            </h2>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0 pb-2">
            <span className="font-label-caps text-[11px] tracking-[0.3em] text-on-surface-variant uppercase">
              {String(PROJECTS.length).padStart(2, "0")} PROJETOS
            </span>
            <div className="w-16 h-px bg-outline-variant" />
          </div>
        </div>

        {/* Carousel */}
        <div className="relative w-[calc(100%+20px)] md:w-[calc(100%+64px)] -ml-margin-mobile md:-ml-margin-desktop pl-margin-mobile md:pl-margin-desktop overflow-hidden">
          <div
            ref={scrollerRef}
            className="flex gap-gutter overflow-x-auto snap-x snap-mandatory pb-4 pr-margin-mobile md:pr-margin-desktop"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {PROJECTS.map((p) => (
              <Link
                key={p.slug}
                to={`/projetos/${p.slug}`}
                data-card
                className="snap-start shrink-0 w-[280px] md:w-[320px] aspect-[3/4] flex flex-col bg-surface-container-lowest border border-outline-variant group cursor-pointer"
              >
                <div className="relative w-full h-[calc(100%-70px)] bg-surface-container overflow-hidden">
                  <img
                    className="w-full h-full object-cover transition-[filter] duration-500 group-hover:[filter:grayscale(0%)]"
                    style={{ filter: "grayscale(20%)" }}
                    src={p.image}
                    alt={`Capa do projeto ${p.title}, em ${p.location}`}
                  />
                  {/* Animated outline frame */}
                  <div
                    aria-hidden
                    className="absolute inset-3 md:inset-4 border border-white/0 group-hover:border-white/95 group-focus-visible:border-white/95 scale-90 group-hover:scale-100 group-focus-visible:scale-100 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-500 ease-out pointer-events-none"
                  />
                </div>
                <div className="h-[70px] flex items-center px-6 border-t border-outline-variant bg-surface-container-lowest">
                  <h3 className="font-headline-md text-[14px] uppercase tracking-[0.1em] text-on-surface">
                    {p.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Controls + footer link */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mt-4 border-t border-outline-variant pt-8">
          <div className="flex items-center gap-6">
            <div className="flex gap-2">
              <button
                aria-label="Projeto anterior"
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
                aria-label="Próximo projeto"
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
              01 - {String(PROJECTS.length).padStart(2, "0")}
            </span>
          </div>
          <Link className="group flex items-center gap-3" to="/projetos">
            <span className="font-label-caps text-label-caps tracking-[0.3em] text-on-surface group-hover:text-primary-container transition-colors duration-300 uppercase">
              {conteudo.projetos.verTodos}
            </span>
            <span className="text-on-surface group-hover:text-primary-container transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
