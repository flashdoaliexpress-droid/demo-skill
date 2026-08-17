import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { conteudo } from "../conteudo";

/**
 * Intro de abertura em tela cheia. Dois formatos, escolhidos em
 * `intro.animacao`: `revelar` (default) varre a logo da esquerda pra direita e
 * sobe o overlay levando o olho pro hero; `simples` é só um fade curto da logo,
 * como tela de carregamento.
 *
 * Quem depende do fim dela (o vídeo do hero) escuta o evento `intro:fim` —
 * disparado também quando a intro nem roda (reduced-motion), pra ninguém ficar
 * esperando pra sempre.
 */
export default function Intro() {
  const dados = conteudo.intro;
  const overlayRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const [terminou, setTerminou] = useState(false);

  useEffect(() => {
    if (!dados) return;
    const overlay = overlayRef.current;
    const logo = logoRef.current;
    if (!overlay || !logo) return;

    const encerrar = () => {
      (window as unknown as { __introTerminou?: boolean }).__introTerminou = true;
      window.dispatchEvent(new CustomEvent("intro:fim"));
      setTerminou(true);
      document.documentElement.classList.remove("intro-ativa");
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      encerrar();
      return;
    }

    document.documentElement.classList.add("intro-ativa");

    const hero = document.getElementById("hero");
    const tl = gsap.timeline({ onComplete: encerrar });

    if (dados.animacao === "simples") {
      // Tela de carregamento: fade curto, um respiro e sai. Sem varredura
      // horizontal e sem overlay subindo, que são gestos de abertura longa.
      tl.fromTo(
        logo,
        { autoAlpha: 0, scale: 0.97 },
        { autoAlpha: 1, scale: 1, duration: 0.85, ease: "power2.out" }
      )
        .to(logo, { autoAlpha: 1, duration: 1.1 }) // respiro com a marca na tela
        .to(overlay, { autoAlpha: 0, duration: 0.6, ease: "power2.inOut" });
    } else {
      tl.fromTo(
        logo,
        { clipPath: "inset(0 100% 0 0)", autoAlpha: 1 },
        { clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "power2.inOut" }
      )
        .to(logo, { autoAlpha: 1, duration: 0.45 }) // respiro com a logo inteira
        .to(logo, { autoAlpha: 0, y: -24, duration: 0.5, ease: "power2.in" })
        .to(
          overlay,
          { yPercent: -100, duration: 0.9, ease: "power3.inOut" },
          "-=0.15"
        );

      if (hero) {
        tl.fromTo(
          hero,
          { scale: 1.045 },
          { scale: 1, duration: 1.4, ease: "power2.out", clearProps: "transform" },
          "-=0.7"
        );
      }
    }

    // Rede de segurança: se o rAF não rodar (aba em segundo plano, GPU
    // travada), a intro não pode deixar o site coberto — pula pro fim.
    const guarda = window.setTimeout(() => {
      if (!tl.progress() || tl.progress() < 1) tl.progress(1);
    }, 6000);

    return () => {
      window.clearTimeout(guarda);
      tl.kill();
      document.documentElement.classList.remove("intro-ativa");
    };
  }, [dados]);

  if (!dados || terminou) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden
      className="fixed inset-0 z-[100] flex items-center justify-center bg-accent"
      style={dados.fundo ? { backgroundColor: dados.fundo } : undefined}
    >
      <div ref={logoRef} style={{ visibility: "hidden" }}>
        <img
          src={dados.logo}
          alt=""
          className="w-[200px] md:w-[280px] h-auto select-none"
          draggable={false}
        />
      </div>
    </div>
  );
}
