import { useInView } from "../hooks/useInView";
import { conteudo } from "../conteudo";

const bannerPadrao = "/lead/banner-desktop.svg";

export default function Banner() {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);

  const dados = conteudo.banner;
  const bannerDesktop = dados.imagem ?? bannerPadrao;
  const bannerMobile = dados.imagemMobile ?? bannerDesktop;

  return (
    <section
      id="banner"
      aria-labelledby="banner-headline"
      className="relative w-full overflow-hidden border-y border-outline-variant/50"
    >
      {/* Full image — no crop, original proportion. Troca versão em 768px
          quando o lead entrega uma arte específica pro mobile. */}
      <picture>
        <source media="(min-width: 768px)" srcSet={bannerDesktop} />
        <img
          src={bannerMobile}
          alt={dados.imagemAlt}
          loading="lazy"
          decoding="async"
          className="block w-full h-auto"
        />
      </picture>

      {/* Left scrim for legibility (does not crop the image) */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-brand-900/75 via-brand-900/40 to-transparent md:from-brand-900/70 md:via-brand-900/25"
      />

      {/* Overlay content */}
      <div className="absolute inset-0 flex items-center">
        <div className="w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          <div
            ref={ref}
            className={`max-w-[300px] sm:max-w-[460px] lg:max-w-[620px] opacity-0 ${
              inView ? "animate-fade-up" : ""
            }`}
          >
            {/* Headline */}
            <h2
              id="banner-headline"
              className="font-display-lg text-[22px] sm:text-[32px] md:text-[42px] lg:text-[52px] leading-[1.1] tracking-[0.03em] uppercase text-white"
            >
              {dados.titulo.antes}{" "}
              <span className="text-white border-b border-white/80 pb-1 inline-block">
                {dados.titulo.realce}
              </span>{" "}
              {dados.titulo.depois}
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
