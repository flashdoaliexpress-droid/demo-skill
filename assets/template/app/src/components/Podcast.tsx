import { useState } from "react";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { conteudo } from "../conteudo";

/**
 * Seção do podcast do lead, em fundo escuro pra quebrar o ritmo das seções
 * claras. O player é leve: só a thumbnail do YouTube no primeiro paint; o
 * iframe (e todo o peso dele) entra apenas quando alguém dá o play.
 */
export default function Podcast() {
  const ref = useGsapReveal<HTMLElement>();
  const [tocando, setTocando] = useState(false);

  const dados = conteudo.podcast;
  if (!dados) return null;

  const thumb = `https://i.ytimg.com/vi/${dados.youtubeId}/maxresdefault.jpg`;
  const thumbFallback = `https://i.ytimg.com/vi/${dados.youtubeId}/hqdefault.jpg`;

  return (
    <section
      ref={ref}
      id="podcast"
      aria-labelledby="podcast-headline"
      className="relative w-full bg-accent overflow-hidden"
      data-reveal-stagger="0.15"
    >
      {/* Marca d'água discreta no fundo */}
      <span
        aria-hidden
        className="absolute -right-10 top-1/2 -translate-y-1/2 font-display-lg text-[220px] md:text-[320px] leading-none text-white/[0.03] select-none pointer-events-none uppercase"
      >
        {conteudo.marca.monograma}
      </span>

      <div className="relative px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Texto */}
          <div data-entra="esquerda" className="lg:col-span-5 flex flex-col">
            <span
              data-reveal
              className="font-label-caps text-[11px] tracking-[0.3em] uppercase text-primary-fixed-dim mb-6"
            >
              {dados.olho}
            </span>
            <h2
              id="podcast-headline"
              className="font-display-lg text-[30px] md:text-[38px] leading-[1.15] tracking-[0.03em] uppercase text-white mb-6"
            >
              {dados.titulo.antes}{" "}
              <span className="border-b-2 border-primary-fixed-dim/70 pb-1 inline-block">
                {dados.titulo.realce}
              </span>{" "}
              {dados.titulo.depois}
            </h2>
            <p data-reveal className="font-body-lg text-body-lg text-white/70 max-w-[440px] mb-8">
              {dados.paragrafo}
            </p>
            {dados.canalUrl && (
              <a
                data-reveal
                href={dados.canalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 self-start"
              >
                <span className="font-label-caps text-[11px] tracking-[0.3em] uppercase text-white border-b border-transparent group-hover:border-primary-fixed-dim transition-colors duration-300 pb-1">
                  Ver o canal {dados.canalNome ?? "no YouTube"}
                </span>
                <span
                  className="material-symbols-outlined text-primary-fixed-dim text-[18px] transition-transform duration-300 group-hover:translate-x-1"
                  style={{ fontVariationSettings: "'FILL' 0" }}
                >
                  arrow_outward
                </span>
              </a>
            )}
          </div>

          {/* Player */}
          <div data-entra="direita" className="lg:col-span-7">
            <div className="relative aspect-video w-full overflow-hidden bg-black/40 shadow-2xl">
              {tocando ? (
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${dados.youtubeId}?autoplay=1&rel=0`}
                  title={`${dados.olho} · vídeo do podcast`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  aria-label="Assistir ao episódio"
                  onClick={() => setTocando(true)}
                  className="group absolute inset-0 w-full h-full"
                >
                  <img
                    src={thumb}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== thumbFallback) img.src = thumbFallback;
                    }}
                  />
                  <span aria-hidden className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-colors duration-500" />
                  <span
                    aria-hidden
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/95 group-hover:scale-110 transition-transform duration-500 shadow-2xl"
                  >
                    <span
                      className="material-symbols-outlined text-accent text-[36px] md:text-[42px] ml-1"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      play_arrow
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
