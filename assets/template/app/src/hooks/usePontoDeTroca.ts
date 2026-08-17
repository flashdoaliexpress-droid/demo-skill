import { useEffect, useState } from "react";

/**
 * Ponto em que a navbar do topo dá lugar ao menu pill.
 *
 * Navbar e pill leem o mesmo valor, então saem e entram no mesmo frame — é isso
 * que faz a troca parecer um movimento só (uma sobe, a outra vem de baixo) em
 * vez de dois componentes decidindo cada um por si.
 *
 * `trocaEm` é o id da seção onde a troca acontece; sem ele, a troca é logo que
 * o scroll passa o hero. Se a seção de referência não existe na página (rotas
 * internas, que não montam a pill), devolve `false` e a navbar fica onde está.
 */
export function usePontoDeTroca(trocaEm?: string) {
  const [passou, setPassou] = useState(false);

  useEffect(() => {
    const aoRolar = () => {
      const alvo = trocaEm ? document.getElementById(trocaEm) : null;
      if (alvo) {
        // Troca quando a seção encosta na altura do cabeçalho.
        setPassou(alvo.getBoundingClientRect().top <= 120);
        return;
      }
      const hero = document.getElementById("hero");
      if (!hero) {
        setPassou(false);
        return;
      }
      setPassou(window.scrollY > hero.offsetHeight * 0.75);
    };

    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, [trocaEm]);

  return passou;
}
