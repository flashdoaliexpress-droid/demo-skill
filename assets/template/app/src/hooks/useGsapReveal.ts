import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Anima o conteúdo de uma seção quando ela entra na tela.
 *
 * Dois movimentos, que convivem no mesmo container:
 *
 * - `data-reveal` sobe de baixo pra cima, em cascata. É o detalhe: parágrafo,
 *   lista, botão. Os títulos (H2) ficam parados de propósito, pra a hierarquia
 *   não pulsar toda de uma vez.
 * - `data-entra="esquerda|direita"` desliza o bloco inteiro pela lateral até
 *   encaixar no lugar. É o movimento grande — as duas metades de uma seção
 *   vindo de lados opostos e se encontrando.
 *
 * Uso:
 *   const ref = useGsapReveal<HTMLElement>();
 *   <section ref={ref}>
 *     <div data-entra="esquerda">foto</div>
 *     <div data-entra="direita"><p data-reveal>texto</p></div>
 *   </section>
 *
 * `data-reveal-stagger="0.2"` no elemento pai muda o intervalo entre filhos.
 * `prefers-reduced-motion` desliga tudo e deixa o conteúdo no lugar final.
 */
export function useGsapReveal<T extends HTMLElement = HTMLElement>(
  seletor: string = "[data-reveal]"
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const alvos = el.querySelectorAll<HTMLElement>(seletor);
    const laterais = el.querySelectorAll<HTMLElement>("[data-entra]");
    if (!alvos.length && !laterais.length) return;

    // Respeita usuário com preferência por menos movimento.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      gsap.set(alvos, { autoAlpha: 1, y: 0 });
      gsap.set(laterais, { autoAlpha: 1, x: 0 });
      return;
    }

    const staggerAttr = el.getAttribute("data-reveal-stagger");
    const stagger = staggerAttr ? Number(staggerAttr) : 0.12;
    const tweens: gsap.core.Tween[] = [];

    if (alvos.length) {
      tweens.push(
        gsap.fromTo(
          alvos,
          { autoAlpha: 0, y: 60 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.0,
            ease: "power3.out",
            stagger,
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          }
        )
      );
    }

    laterais.forEach((bloco) => {
      const lado = bloco.getAttribute("data-entra") === "direita" ? 1 : -1;
      // O bloco começa deslocado pra fora e encaixa; `clearProps` devolve o
      // transform pro CSS no fim, pra não travar sticky/hover depois.
      tweens.push(
        gsap.fromTo(
          bloco,
          { autoAlpha: 0, x: 90 * lado },
          {
            autoAlpha: 1,
            x: 0,
            duration: 1.25,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: bloco, start: "top 88%", once: true },
          }
        )
      );
    });

    // Se o elemento já está no viewport ao mount (raro em landing pages, mas
    // acontece em telas grandes), garante que o ScrollTrigger recalcule.
    ScrollTrigger.refresh();

    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, [seletor]);

  return ref;
}
