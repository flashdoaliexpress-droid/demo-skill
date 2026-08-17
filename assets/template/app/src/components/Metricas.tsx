import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Metrica } from "../conteudo/tipos";
import { DETALHE_TEXTO } from "../conteudo/estilo";

gsap.registerPlugin(ScrollTrigger);

function formatar(valor: number, decimais: number) {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: decimais,
    maximumFractionDigits: decimais,
  });
}

/**
 * Números da marca contando de zero até o valor quando a linha entra na tela.
 *
 * O HTML já nasce com o número final escrito: se o JS não rodar (ou o visitante
 * pedir menos movimento), a informação continua lá — a contagem é enfeite, não
 * requisito.
 */
export default function Metricas({ itens }: { itens: Metrica[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const numeros = el.querySelectorAll<HTMLElement>("[data-numero]");
    const tweens = [...numeros].map((no) => {
      const alvo = Number(no.dataset.numero);
      const decimais = Number(no.dataset.decimais ?? 0);
      const conta = { valor: 0 };
      no.textContent = formatar(0, decimais);
      return gsap.to(conta, {
        valor: alvo,
        duration: 1.8,
        ease: "power2.out",
        onUpdate: () => {
          no.textContent = formatar(conta.valor, decimais);
        },
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });

    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, [itens]);

  return (
    <div ref={ref} className="grid grid-cols-3 gap-2 sm:gap-4 py-2 mb-8">
      {itens.map((m, i) => (
        <div
          key={m.rotulo}
          className={`flex flex-col ${
            i > 0 ? "pl-3 sm:pl-5 border-l border-outline-variant/60" : ""
          }`}
        >
          <span
            className={`font-display-lg text-[28px] sm:text-[34px] md:text-[38px] leading-none tracking-[0.02em] ${DETALHE_TEXTO}`}
          >
            {m.prefixo}
            <span data-numero={m.numero} data-decimais={m.decimais ?? 0}>
              {formatar(m.numero, m.decimais ?? 0)}
            </span>
            {m.sufixo}
          </span>
          <span className="font-label-caps text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-on-surface-variant mt-3 leading-[1.5]">
            {m.rotulo}
          </span>
        </div>
      ))}
    </div>
  );
}
