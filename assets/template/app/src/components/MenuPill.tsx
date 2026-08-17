import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { conteudo } from "../conteudo";
import { usePontoDeTroca } from "../hooks/usePontoDeTroca";
import Marca from "./Marca";

/**
 * Menu pill inferior, estilo fluid.glass: uma barra fixa e centralizada
 * no pé da viewport que assume a navegação no ponto de troca (a mesma medida
 * que faz a navbar subir) e fica até o fim da página. Aberta, um painel
 * translúcido sobe da pill com os links da home; a pill vira um X sem moldura.
 *
 * A pill mostra a seção ativa (scroll-spy pelos ids das âncoras), o que dá a
 * sensação de "onde estou" sem poluir a tela.
 *
 * Paleta padrão: fundo #F2F2F2, tipografia preta — pill discreta pensada pra
 * conviver com fotos de projeto sem virar bloco escuro no rodapé.
 */
export default function MenuPill() {
  const dados = conteudo.menuPill;
  const passouOPonto = usePontoDeTroca(dados?.trocaEm);
  const [noFim, setNoFim] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [secaoAtiva, setSecaoAtiva] = useState("Início");
  const painelRef = useRef<HTMLDivElement>(null);
  const visivel = passouOPonto && !noFim;

  // Some quando a seção de fechamento aparece (o CTA final já tem o botão
  // grande; a pill ali em cima só atrapalharia).
  useEffect(() => {
    const id = dados?.escondeEm;
    if (!id) return;
    const alvo = document.getElementById(id);
    if (!alvo) return;
    const obs = new IntersectionObserver(
      ([entrada]) => setNoFim(entrada.isIntersecting),
      { rootMargin: "0px 0px -35% 0px" }
    );
    obs.observe(alvo);
    return () => obs.disconnect();
  }, [dados?.escondeEm]);

  // Scroll-spy: destaca na pill o nome da seção visível.
  useEffect(() => {
    if (!dados) return;
    const ancoras = dados.links
      .filter((l) => l.href.startsWith("#"))
      .map((l) => ({ id: l.href.slice(1), label: l.texto }));
    if (!ancoras.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const alvo = ancoras.find((a) => a.id === entry.target.id);
            if (alvo) setSecaoAtiva(alvo.label);
          }
        }
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    ancoras.forEach((a) => {
      const el = document.getElementById(a.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [dados]);

  // Fecha sozinha se o scroll voltar pro topo com o painel aberto.
  useEffect(() => {
    if (!visivel) setAberto(false);
  }, [visivel]);

  // Painel abre com GSAP; fecha com Escape e clique fora.
  useEffect(() => {
    if (!aberto) return;
    const painel = painelRef.current;
    if (painel) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduce) {
        gsap.fromTo(
          painel,
          { autoAlpha: 0, y: 24, scale: 0.97 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }
        );
        gsap.fromTo(
          painel.querySelectorAll("[data-item]"),
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out", stagger: 0.045, delay: 0.1 }
        );
      }
    }
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  const irPara = useCallback((href: string) => {
    setAberto(false);
    if (href.startsWith("#")) {
      const el = document.getElementById(href.slice(1));
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.location.href = href;
    }
  }, []);

  if (!dados) return null;

  const colunas = dados.secundarios ?? [];
  const metade = Math.ceil(colunas.length / 2);
  const corFundo = dados.corFundo ?? "#F2F2F2";
  const corTexto = dados.corTexto ?? "#000000";

  return (
    <div
      className={`fixed inset-x-0 bottom-5 md:bottom-7 z-[70] flex justify-center pointer-events-none transition-all duration-[600ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${
        visivel ? "opacity-100 translate-y-0" : "opacity-0 translate-y-24"
      }`}
      aria-hidden={!visivel}
    >
      {/* Backdrop transparente pra fechar clicando fora, sem escurecer a tela. */}
      {aberto && (
        <div
          className="fixed inset-0 pointer-events-auto"
          onClick={() => setAberto(false)}
          aria-hidden
        />
      )}

      <div className="relative pointer-events-auto flex flex-col items-center">
        {/* Painel aberto */}
        {aberto && (
          <div
            ref={painelRef}
            className="absolute bottom-[calc(100%+14px)] left-1/2 -translate-x-1/2 w-[min(84vw,320px)] backdrop-blur-md p-7 shadow-2xl rounded-md"
            style={{ backgroundColor: corFundo, color: corTexto }}
            role="dialog"
            aria-label="Menu"
          >
            <span
              data-item
              className="block font-label-caps text-[9px] tracking-[0.35em] uppercase opacity-40 mb-5"
            >
              Menu
            </span>

            <nav className="flex flex-col gap-0.5 mb-6">
              {dados.links.map((link) => (
                <button
                  key={link.href}
                  data-item
                  onClick={() => irPara(link.href)}
                  className="group text-left font-display-lg text-[21px] md:text-[23px] leading-[1.4] hover:opacity-60 transition-opacity duration-300"
                >
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">
                    {link.texto}
                  </span>
                </button>
              ))}
            </nav>

            {colunas.length > 0 && (
              <div
                data-item
                className="grid grid-cols-2 gap-x-5 gap-y-2 mb-6 border-t border-current/10 pt-5"
              >
                {[colunas.slice(0, metade), colunas.slice(metade)].map((col, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    {col.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target={l.href.startsWith("http") ? "_blank" : undefined}
                        rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                        className="font-body-md text-[12px] opacity-[0.55] hover:opacity-100 transition-opacity duration-300"
                      >
                        {l.texto}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {dados.cta && (
              <a
                data-item
                href={dados.cta.href}
                target={dados.cta.href.startsWith("http") ? "_blank" : undefined}
                rel={dados.cta.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="flex items-center justify-center gap-2.5 px-5 py-3.5 font-label-caps text-[10px] tracking-[0.26em] uppercase hover:opacity-80 transition-opacity duration-300"
                style={{ backgroundColor: corTexto, color: corFundo }}
              >
                {dados.cta.texto}
                <span className="text-[15px]">→</span>
              </a>
            )}
          </div>
        )}

        {/* Pill fechada / botão fechar (sem moldura quando aberta) */}
        {aberto ? (
          <button
            aria-label="Fechar menu"
            onClick={() => setAberto(false)}
            className="flex items-center justify-center w-12 h-12 opacity-80 hover:opacity-100 transition-opacity duration-300"
            style={{ color: corTexto }}
          >
            <span className="relative block w-5 h-5" aria-hidden>
              <span className="absolute left-0 top-1/2 block h-px w-5 bg-current rotate-45" />
              <span className="absolute left-0 top-1/2 block h-px w-5 bg-current -rotate-45" />
            </span>
          </button>
        ) : (
          <button
            aria-label="Abrir menu"
            onClick={() => setAberto(true)}
            className="group flex items-center backdrop-blur-md shadow-xl h-14 pl-6 pr-5 gap-4 hover:shadow-2xl transition-shadow duration-300 rounded-md"
            style={{ backgroundColor: corFundo, color: corTexto }}
          >
            <Marca
              variante="escura"
              preta={dados.logoPreta}
              cor={dados.corLogo}
              className="h-8 w-auto object-contain"
              classNameTexto="font-label-caps text-[13px] tracking-[0.14em] uppercase"
            />
            <span aria-hidden className="w-px h-5 bg-current opacity-20" />
            <span className="font-label-caps text-[11px] tracking-[0.26em] uppercase min-w-[84px] text-center">
              {secaoAtiva}
            </span>
            <span className="flex flex-col justify-center gap-[5px] w-6" aria-hidden>
              <span className="block h-[1.5px] bg-current transition-all duration-300 group-hover:w-4 w-6 self-end" />
              <span className="block h-[1.5px] w-6 bg-current" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
