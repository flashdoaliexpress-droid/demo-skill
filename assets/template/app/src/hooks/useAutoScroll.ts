import { useEffect, type RefObject } from "react";

type Opcoes = {
  /**
   * `true` quando a trilha está duplicada (a mesma lista renderizada duas
   * vezes seguidas): aí o retorno acontece na metade do `scrollWidth` e a
   * emenda fica invisível, virando loop infinito. `false` volta pro começo
   * ao chegar no fim, com o salto aparecendo.
   */
  loop: boolean;
  /** Desliza pra direita, entrando pela borda esquerda. */
  reverso?: boolean;
  /** Velocidade em pixels por segundo. */
  pxPorSeg?: number;
};

/**
 * Faz um scroller horizontal andar sozinho devagar enquanto a seção está na
 * tela. Para de vez se o visitante interagir com o próprio carrossel — rolar
 * a página por cima não conta.
 *
 * Mora aqui, e não dentro de um componente, porque tanto os Projetos quanto
 * a variante `carrossel` dos Serviços precisam exatamente do mesmo motor.
 */
export function useAutoScroll(
  scrollerRef: RefObject<HTMLElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
  { loop, reverso = false, pxPorSeg = 28 }: Opcoes
) {
  useEffect(() => {
    const scroller = scrollerRef.current;
    const section = sectionRef.current;
    if (!scroller || !section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let cancelado = false;
    let ultimoTs = 0;
    let frame = 0;
    // scrollLeft do DOM é arredondado a int, então incrementos sub-pixel
    // (~0.4px por frame no ritmo devagar) somem no arredondamento e o carrossel
    // fica parado. Manter o acumulador em float à parte e só flush pro DOM.
    let posicaoAcum = 0;

    // `scroll-snap-type: mandatory` do CSS trava `scrollLeft` no snap point mais
    // próximo — qualquer valor no meio volta pra 0. Desligar o snap enquanto o
    // rAF está no comando; volta pro padrão assim que o usuário interage.
    const desligarSnap = () => {
      scroller.style.scrollSnapType = "none";
    };
    const ligarSnap = () => {
      scroller.style.scrollSnapType = "";
    };

    const step = (ts: number) => {
      if (cancelado) return;
      if (!ultimoTs) {
        ultimoTs = ts;
        posicaoAcum = scroller.scrollLeft;
        // Andando pra trás a partir do zero, o primeiro frame já pediria um
        // scrollLeft negativo — o navegador prende em 0 e o carrossel fica
        // parado. Arrancar do fim: na trilha duplicada aquele pixel é idêntico
        // ao do zero, então ninguém vê salto nenhum.
        if (reverso && posicaoAcum <= 0) {
          posicaoAcum = loop
            ? scroller.scrollWidth / 2
            : scroller.scrollWidth - scroller.clientWidth;
        }
      }
      const dt = (ts - ultimoTs) / 1000;
      ultimoTs = ts;
      posicaoAcum += pxPorSeg * dt * (reverso ? -1 : 1);
      if (loop) {
        // Conteúdo duplicado: passou da metade, volta o equivalente e o olho
        // não percebe a emenda — loop infinito de verdade.
        const metade = scroller.scrollWidth / 2;
        if (reverso) {
          if (posicaoAcum <= 0) posicaoAcum += metade;
        } else if (posicaoAcum >= metade) {
          posicaoAcum -= metade;
        }
      } else if (reverso) {
        if (posicaoAcum <= 0) {
          posicaoAcum = scroller.scrollWidth - scroller.clientWidth;
        }
      } else if (posicaoAcum + scroller.clientWidth >= scroller.scrollWidth - 2) {
        posicaoAcum = 0;
      }
      scroller.scrollLeft = posicaoAcum;
      frame = requestAnimationFrame(step);
    };

    const parar = () => {
      cancelado = true;
      cancelAnimationFrame(frame);
      ligarSnap();
    };

    // Só o clique/touch/teclado NO scroller para. Wheel de página passando
    // por cima não deve matar o auto-play (comportamento anterior matava).
    scroller.addEventListener("pointerdown", parar, { passive: true });
    scroller.addEventListener("touchstart", parar, { passive: true });
    scroller.addEventListener("keydown", parar);

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !cancelado) {
          ultimoTs = 0;
          desligarSnap();
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(step);
        } else if (!cancelado) {
          // Fora da tela: pausa (economiza bateria) mas mantém habilitado.
          cancelAnimationFrame(frame);
          frame = 0;
          ligarSnap();
        }
      },
      { threshold: 0 }
    );
    obs.observe(section);

    return () => {
      cancelado = true;
      cancelAnimationFrame(frame);
      obs.disconnect();
      ligarSnap();
      scroller.removeEventListener("pointerdown", parar);
      scroller.removeEventListener("touchstart", parar);
      scroller.removeEventListener("keydown", parar);
    };
  }, [scrollerRef, sectionRef, loop, reverso, pxPorSeg]);
}
