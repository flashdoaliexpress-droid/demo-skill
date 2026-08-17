import { useEffect, useRef, useState } from "react";
import { conteudo } from "../conteudo";
import Marca from "./Marca";

const heroDesktop = "/lead/hero-desktop.svg";
const heroMobile = "/lead/hero-mobile.svg";

export default function Hero() {
  const { hero } = conteudo;
  const temVideo = Boolean(hero.videoDesktop && hero.videoMobile);
  const temStill = Boolean(hero.imagemDesktop && hero.imagemMobile);
  const rotacao = hero.imagens && hero.imagens.length >= 2 ? hero.imagens : null;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoTerminou, setVideoTerminou] = useState(false);
  const [imgAtiva, setImgAtiva] = useState(0);

  // Rotação de imagens: crossfade a cada 5s. Reduced-motion trava na primeira.
  useEffect(() => {
    if (!rotacao) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(
      () => setImgAtiva((i) => (i + 1) % rotacao.length),
      5000
    );
    return () => window.clearInterval(timer);
  }, [rotacao]);

  // Com intro configurada, o vídeo segura o play até ela acabar — senão o
  // lead perde os primeiros segundos atrás do overlay.
  const [introLiberou, setIntroLiberou] = useState(
    () =>
      !conteudo.intro ||
      (typeof window !== "undefined" &&
        Boolean((window as unknown as { __introTerminou?: boolean }).__introTerminou))
  );
  useEffect(() => {
    if (introLiberou) return;
    const liberar = () => setIntroLiberou(true);
    window.addEventListener("intro:fim", liberar);
    return () => window.removeEventListener("intro:fim", liberar);
  }, [introLiberou]);

  // Autoplay pode ser bloqueado (iOS low power, aba oculta). Tenta retomar
  // enquanto o vídeo ainda não terminou. Depois de terminar, deixa quieto.
  useEffect(() => {
    if (!temVideo || videoTerminou || !introLiberou) return;
    const v = videoRef.current;
    if (!v) return;
    const play = () => {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };
    play();
    const onEnded = () => setVideoTerminou(true);
    v.addEventListener("pause", play);
    v.addEventListener("ended", onEnded);
    document.addEventListener("visibilitychange", play);
    return () => {
      v.removeEventListener("pause", play);
      v.removeEventListener("ended", onEnded);
      document.removeEventListener("visibilitychange", play);
    };
  }, [temVideo, videoTerminou, introLiberou]);

  return (
    <section
      id="hero"
      className="relative w-full h-screen min-h-[600px] flex flex-col overflow-hidden bg-background"
    >
      {/* Background — imagem por baixo (aparece depois do vídeo), vídeo por
          cima com crossfade quando termina. Sem poster no <video> pra evitar
          o flash da imagem antes do vídeo tocar. */}
      <div className="absolute inset-0 w-full h-full z-0 bg-black">
        {/* Camada da imagem (still): sempre presente por baixo, esperando o
            vídeo terminar pra aparecer. Se não tem vídeo, ela aparece direto.
            Prioridade: rotação > still único > fallback do template. */}
        {rotacao ? (
          <>
            {/* Imagem anterior fica opaca por baixo pra o fundo preto não
                vazar no meio do crossfade. */}
            <picture className="absolute inset-0 w-full h-full">
              <source
                media="(max-width: 767px)"
                srcSet={rotacao[(imgAtiva - 1 + rotacao.length) % rotacao.length].mobile}
              />
              <img
                src={rotacao[(imgAtiva - 1 + rotacao.length) % rotacao.length].desktop}
                alt=""
                aria-hidden
                decoding="async"
                className="w-full h-full object-cover"
              />
            </picture>
            <picture key={imgAtiva} className="absolute inset-0 w-full h-full motion-safe:opacity-0 motion-safe:animate-fade-in">
              <source media="(max-width: 767px)" srcSet={rotacao[imgAtiva].mobile} />
              <img
                src={rotacao[imgAtiva].desktop}
                alt={hero.imagemAlt}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </picture>
          </>
        ) : temStill ? (
          <picture className="absolute inset-0 w-full h-full">
            <source media="(max-width: 767px)" srcSet={hero.imagemMobile} />
            <img
              src={hero.imagemDesktop}
              alt={hero.imagemAlt}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </picture>
        ) : (
          <picture className="absolute inset-0 w-full h-full">
            <source media="(max-width: 767px)" srcSet={heroMobile} />
            <img
              src={heroDesktop}
              alt={hero.imagemAlt}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </picture>
        )}
        {/* Camada do vídeo por cima. Sem poster (que causava a imagem antes
            do vídeo). Some quando termina — crossfade suave (`fade`, default)
            ou corte instantâneo (`corte`), conforme `hero.trocaVideoImagem`. */}
        {temVideo && (
          <video
            ref={videoRef}
            className={`absolute inset-0 w-full h-full object-cover ${
              hero.trocaVideoImagem === "corte"
                ? videoTerminou
                  ? "hidden"
                  : ""
                : `transition-opacity duration-[1200ms] ease-in-out ${
                    videoTerminou ? "opacity-0" : "opacity-100"
                  }`
            }`}
            autoPlay={introLiberou}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            controls={false}
            aria-label={hero.imagemAlt}
            style={{ transform: "translateZ(0)", willChange: "transform, opacity" }}
          >
            <source media="(max-width: 767px)" src={hero.videoMobile} type="video/mp4" />
            <source src={hero.videoDesktop} type="video/mp4" />
          </video>
        )}
      </div>

      {/* Top gradient for navbar legibility */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-brand-900/45 to-transparent z-10" />

      {/* Overlay desktop-only pra o título ganhar contraste. Um scrim leve
          diagonal (mais forte na base-esquerda, quase invisível no topo-direita)
          escurece o vídeo sem perder a cena. No mobile o gradient nativo do
          layout já dá contraste suficiente e um scrim extra abafaria a foto. */}
      <div
        aria-hidden
        className="hidden md:block absolute inset-0 bg-gradient-to-tr from-black/45 via-black/15 to-transparent z-10 pointer-events-none"
      />

      {/* Logo — mais à esquerda no desktop, encostada na margem do site */}
      <div className="absolute top-0 left-0 w-full z-30">
        <div className="flex items-center px-margin-mobile md:pl-4 py-2">
          <Marca
            variante="clara"
            className="h-12 md:h-14 w-auto object-contain"
            classNameTexto="font-display-lg text-[24px] md:text-[28px] tracking-[0.14em] uppercase text-white"
          />
        </div>
      </div>

      {/* Content */}
      <main className="relative z-20 flex-grow flex flex-col justify-end px-margin-mobile md:px-margin-desktop pb-margin-desktop max-w-container-max mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-end w-full">
          {/* Headline */}
          <div className="flex flex-col items-start w-full">
            <h1
              className="font-display-lg text-[32px] sm:text-[40px] md:text-[52px] lg:text-[64px] text-white leading-[1.1] tracking-[0.03em] uppercase whitespace-normal md:whitespace-nowrap"
            >
              {hero.titulo}
              <br />
              <span className="text-white tracking-[0.04em]">
                {hero.destaque}
              </span>
            </h1>
          </div>
        </div>
      </main>
    </section>
  );
}
