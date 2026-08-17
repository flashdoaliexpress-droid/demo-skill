import { useGsapReveal } from "../hooks/useGsapReveal";
import { conteudo } from "../conteudo";
import { DETALHE_BORDA, DETALHE_TEXTO } from "../conteudo/estilo";

const imagemComplemento = "/lead/manifesto.svg";

export default function Manifesto() {
  const ref = useGsapReveal<HTMLElement>();

  const { manifesto } = conteudo;
  const MANIFESTO_IMAGE = manifesto.imagem ?? imagemComplemento;
  const empilhado = manifesto.layoutImagem !== "lado";
  const proporcao =
    manifesto.layoutImagem === "faixa" ? "aspect-[21/9]" : "aspect-[16/10]";

  const bloco = (
    <div className="flex flex-col">
      {/* Headline */}
      <h2 className="font-display-lg text-[32px] md:text-[44px] leading-[1.12] tracking-[0.03em] uppercase text-on-background mb-8 max-w-[620px]">
        {manifesto.titulo.antes}{" "}
        <span
          className={
            manifesto.titulo.realceDecorativo
              ? "font-decorative font-normal tracking-[0.16em] inline-block"
              : "border-b-2 border-primary-fixed-dim pb-1 inline-block"
          }
        >
          {manifesto.titulo.realce}
        </span>{" "}
        {manifesto.titulo.depois}
      </h2>

      {/* Paragraph */}
      <p data-reveal className="font-body-lg text-body-lg text-on-background/85 mb-12 max-w-[560px]">
        {manifesto.paragrafo}
      </p>

      {/* Pillars — quando têm ícone, viram bloco visual com filete acima; senão,
          voltam pro layout de filete + título + parágrafo. */}
      {manifesto.pilares.some((p) => p.icone) ? (
        <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-[640px] border-t border-b border-outline-variant/60">
          {manifesto.pilares.map((pilar) => (
            <div
              key={pilar.titulo}
              data-reveal
              className="group relative flex flex-col items-center text-center py-8 md:py-10 first:border-r-0 [&:not(:last-child)]:border-r border-outline-variant/60"
            >
              <span
                aria-hidden
                className="material-symbols-outlined text-accent mb-4 transition-transform duration-500 group-hover:scale-110"
                style={{ fontSize: "40px", fontVariationSettings: "'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 40" }}
              >
                {pilar.icone}
              </span>
              <span
                aria-hidden
                className="w-6 h-[1px] bg-accent mb-3 transition-[width] duration-500 group-hover:w-10"
              />
              <h3 className="font-headline-md text-[12px] md:text-[13px] uppercase tracking-[0.22em] text-on-background mb-2">
                {pilar.titulo}
              </h3>
              <p className="font-body-md text-[12px] md:text-[13px] text-on-background/60 leading-[1.5] max-w-[140px]">
                {pilar.descricao}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-8 max-w-[640px]">
          {manifesto.pilares.map((pilar) => (
            <div key={pilar.titulo} data-reveal className="flex flex-col">
              <span aria-hidden className="w-8 h-[2px] bg-accent mb-4" />
              <h3 className="font-headline-md text-[13px] uppercase tracking-[0.14em] text-on-background mb-2">
                {pilar.titulo}
              </h3>
              <p className="font-body-md text-[13px] text-on-background/70 leading-[1.6]">
                {pilar.descricao}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      <a
        data-reveal
        href={manifesto.cta.href}
        className="group inline-flex items-center self-start mt-12"
      >
        <span
          className={`font-label-caps text-[12px] uppercase tracking-[0.3em] text-on-background border-b border-transparent group-hover:${DETALHE_BORDA} transition-colors duration-300 pb-1`}
        >
          {manifesto.cta.texto}
        </span>
        <span className={`${DETALHE_TEXTO} ml-2 transform group-hover:translate-x-2 transition-transform duration-300`}>
          →
        </span>
      </a>
    </div>
  );

  // Layouts empilhados: texto no container, imagem larga encostada nas bordas.
  if (empilhado) {
    return (
      <section
        ref={ref}
        id="manifesto"
        className="relative w-full overflow-hidden bg-background pt-20 md:pt-32"
      >
        <div className="w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          {bloco}
        </div>
        <div className="mt-16 md:mt-24 w-full">
          <div className={`relative ${proporcao} w-full overflow-hidden`}>
            <img
              src={MANIFESTO_IMAGE}
              alt={manifesto.imagemAlt}
              loading="lazy"
              decoding="async"
              className={`w-full h-full ${manifesto.imagemAjuste === "contain" ? "object-contain" : "object-cover"}`}
            />
          </div>
        </div>
      </section>
    );
  }

  // Layout "lado": texto à esquerda, imagem à direita encostada na parede,
  // sem margem e sem borda.
  return (
    <section
      ref={ref}
      id="manifesto"
      className="relative w-full overflow-hidden bg-background"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch">
        {/* Texto — esquerda no desktop, embaixo no mobile (imagem quebra o texto). */}
        <div
          data-entra="esquerda"
          className="order-2 lg:order-1 flex flex-col justify-center py-20 md:py-28 lg:py-32 px-margin-mobile md:px-margin-desktop lg:pr-16 xl:pr-24"
        >
          <div className="w-full max-w-[600px]">{bloco}</div>
        </div>

        {/* Imagem — direita no desktop, em cima no mobile. */}
        <div
          data-entra="direita"
          className="order-1 lg:order-2 relative min-h-[60vh] sm:min-h-[70vh] lg:min-h-full overflow-hidden"
        >
          <img
            src={MANIFESTO_IMAGE}
            alt={manifesto.imagemAlt}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 w-full h-full ${manifesto.imagemAjuste === "contain" ? "object-contain" : "object-cover"}`}
          />
        </div>
      </div>
    </section>
  );
}
