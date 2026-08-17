import { useCallback, useEffect, useRef, useState } from "react";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { conteudo } from "../conteudo";

/**
 * Grade de vídeos verticais (formato 9:16, tipo Reels/TikTok).
 *
 * Desktop: 3 vídeos lado a lado. Mobile: 1 por linha. Só um toca por vez —
 * quando termina, o próximo começa. Tudo muted na grade. Clicar no card abre
 * um lightbox central em formato mobile, com som e sem controles nativos;
 * clicar no vídeo do lightbox alterna play/pause sem mostrar símbolo.
 */
export default function VideosVerticais() {
  const ref = useGsapReveal<HTMLElement>();
  const dados = conteudo.videosVerticais;
  const videos = useRef<Array<HTMLVideoElement | null>>([]);
  const total = dados?.itens.length ?? 0;
  // Começa pelo do meio (índice central). Pra 3 vídeos: começa no 1. A
  // rotação depois avança linear: meio → último → primeiro → meio…
  const inicio = Math.floor(total / 2);
  const [ativo, setAtivo] = useState(inicio);
  const [lightbox, setLightbox] = useState<number | null>(null);

  // Rotação sequencial: só o índice `ativo` toca. Ao terminar, avança pro
  // próximo. Os demais ficam pausados no poster.
  useEffect(() => {
    if (!total) return;
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === ativo) {
        const p = v.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } else {
        v.pause();
        try { v.currentTime = 0; } catch { /* nada */ }
      }
    });
  }, [ativo, total]);

  const proximo = useCallback(() => {
    setAtivo((i) => (i + 1) % Math.max(total, 1));
  }, [total]);

  if (!dados || total === 0) return null;

  // Cabeçalho é opcional: quando o lead vem sem título/olho, a seção entra
  // direto na grade — sem gerar buraco de padding.
  const temTitulo =
    !!dados.olho ||
    !!dados.titulo.antes ||
    !!dados.titulo.realce ||
    !!dados.titulo.depois;

  return (
    <>
      <section
        ref={ref}
        id="videos-verticais"
        aria-labelledby={temTitulo ? "videos-verticais-headline" : undefined}
        className="relative w-full bg-surface overflow-hidden"
        data-reveal-stagger="0.1"
      >
        <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pt-16 pb-20 md:pt-24 md:pb-28">
          {temTitulo && (
            <div className="flex flex-col gap-6 mb-14 md:mb-20 max-w-3xl">
              {dados.olho && (
                <span
                  data-reveal
                  className="font-label-caps text-[11px] tracking-[0.3em] uppercase text-on-surface-variant"
                >
                  {dados.olho}
                </span>
              )}
              <h2
                id="videos-verticais-headline"
                className="font-display-lg text-[36px] md:text-[48px] lg:text-[52px] leading-[1.05] tracking-[0.03em] uppercase text-on-surface"
              >
                {dados.titulo.antes}{" "}
                <span className="pb-1 inline-block border-b-2 border-on-surface">
                  {dados.titulo.realce}
                </span>{" "}
                {dados.titulo.depois}
              </h2>
              {dados.paragrafo && (
                <p
                  data-reveal
                  className="font-body-lg text-body-md md:text-body-lg text-on-surface/75 max-w-[52ch]"
                >
                  {dados.paragrafo}
                </p>
              )}
            </div>
          )}

          {/* Grade: mobile 1 coluna, desktop 3 lado a lado. Cada célula é 9:16. */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
            {dados.itens.map((item, i) => (
              <button
                key={i}
                type="button"
                data-reveal
                onClick={() => setLightbox(i)}
                aria-label={`Abrir vídeo ${i + 1}`}
                className="group relative w-full overflow-hidden rounded-md bg-black cursor-pointer"
                style={{ aspectRatio: "9 / 16" }}
              >
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  src={item.src}
                  poster={item.poster}
                  muted
                  playsInline
                  autoPlay={i === inicio}
                  preload={i === inicio ? "auto" : "metadata"}
                  disablePictureInPicture
                  controls={false}
                  onEnded={i === ativo ? proximo : undefined}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {lightbox !== null && (
        <VideoLightbox
          src={dados.itens[lightbox].src}
          poster={dados.itens[lightbox].poster}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}

function VideoLightbox({
  src,
  poster,
  onClose,
}: {
  src: string;
  poster?: string;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Trava o scroll do body enquanto o lightbox está aberto (mesma classe que a
  // Intro usa, pra não brigar por lock).
  useEffect(() => {
    document.documentElement.classList.add("intro-ativa");
    return () => document.documentElement.classList.remove("intro-ativa");
  }, []);

  // ESC fecha.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Click no vídeo alterna play/pause sem mostrar símbolo de play.
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      v.pause();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/95 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Vídeo em tela cheia"
    >
      <button
        type="button"
        aria-label="Fechar vídeo"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-4 right-4 md:top-6 md:right-6 z-10 flex items-center justify-center w-11 h-11 text-white/80 hover:text-white transition-colors"
      >
        <span className="material-symbols-outlined text-[28px]">close</span>
      </button>

      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        playsInline
        controls={false}
        controlsList="nodownload noplaybackrate noremoteplayback nofullscreen"
        disablePictureInPicture
        disableRemotePlayback
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
        }}
        onContextMenu={(e) => e.preventDefault()}
        onEnded={onClose}
        className="max-h-[90vh] w-auto h-auto rounded-md cursor-pointer"
        style={{ aspectRatio: "9 / 16" }}
      />
    </div>
  );
}
