import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useScrolled } from "../hooks/useScrolled";
import { usePontoDeTroca } from "../hooks/usePontoDeTroca";
import { conteudo } from "../conteudo";
import Marca from "./Marca";

const NAV_LINKS = [
  { label: "SOBRE", to: "/sobre" },
  { label: "PROJETOS", to: "/projetos" },
  { label: "SERVIÇOS", to: "/servicos" },
  { label: "CONTATO", to: "/contato" },
];

export default function Navbar() {
  const scrolled = useScrolled(80);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const passouOPonto = usePontoDeTroca(conteudo.menuPill?.trocaEm);

  // Rotas internas não têm hero por baixo: a navbar entra sólida já no topo,
  // senão a logo (única saída de volta pro site) fica invisível sobre o branco.
  const semHero = location.pathname.startsWith("/projetos");
  const solida = scrolled || semHero;
  const isLight = !solida;

  // Cabeçalho compacto e escuro: barra na cor de acento, links brancos e a logo
  // bem menor que a do hero, pra a barra não roubar a cena do conteúdo.
  const escuro = conteudo.tema.cabecalho === "acento";
  // Cabeçalho custom: fundo e texto em hex direto do lead. Vence a cascata
  // claro/acento. Serve pra paletas travadas (ex: JParanhos, 2 cores só).
  const corCabecalho = conteudo.tema.corCabecalho;
  const corCabecalhoTexto = conteudo.tema.corCabecalhoTexto;
  const custom = Boolean(corCabecalho);

  // Com o menu pill ativo, a navbar acompanha o scroll até o ponto de troca.
  // Ali ela sobe pra fora da tela no mesmo movimento em que a pill entra.
  const pillAssumiu =
    Boolean(conteudo.menuPill) && passouOPonto && !semHero && !mobileOpen;

  const textColor = custom && solida
    ? ""
    : isLight || escuro ? "text-white" : "text-on-surface";
  const hoverColor =
    isLight || escuro ? "hover:text-primary-fixed-dim" : "hover:text-primary-container";
  const activeColor = escuro ? "text-primary-fixed-dim" : "text-primary";
  const estiloTexto = custom && solida ? { color: corCabecalhoTexto } : undefined;
  const estiloTextoMobile = custom ? { color: corCabecalhoTexto } : undefined;

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-[600ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${
        pillAssumiu
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      } ${
        solida
          ? custom
            ? "border-b border-black/5"
            : escuro
              ? "bg-accent border-b border-white/10"
              : "bg-background border-b border-outline-variant/40"
          : "bg-transparent"
      }`}
      style={custom && solida ? { backgroundColor: corCabecalho } : undefined}
    >
      <div
        className={`flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto ${
          escuro ? "py-3" : "py-2"
        }`}
      >
        {/* Logo */}
        <Link
          to="/"
          className={`flex items-center group flex-shrink-0 transition-opacity ${
            solida ? "opacity-100" : "opacity-0"
          }`}
        >
          <Marca
            // Barra na cor de acento pede a logo clara: a escura é tingida com
            // a cor da marca e some quando o acento é claro. Mesmo critério que
            // o rodapé já usa.
            variante={escuro ? "clara" : "escura"}
            className={`w-auto object-contain ${
              escuro ? "h-9 md:h-11" : "h-12 md:h-14"
            }`}
            classNameTexto={`font-display-lg tracking-[0.14em] uppercase text-primary ${
              escuro ? "text-[18px] md:text-[20px]" : "text-[24px] md:text-[28px]"
            }`}
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-10 lg:gap-14 flex-shrink-0 ml-auto">
          {NAV_LINKS.map((link) => {
            const active =
              location.pathname === link.to ||
              (link.to !== "/" && location.pathname.startsWith(link.to + "/"));
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? "page" : undefined}
                style={estiloTexto}
                className={`font-label-caps text-label-caps tracking-[0.32em] uppercase transition-colors ${
                  active ? activeColor : textColor
                } ${hoverColor}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile hamburger */}
        <button
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={mobileOpen}
          style={estiloTexto}
          className={`md:hidden ${textColor}`}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span className="relative block w-6 h-5" aria-hidden>
            <span
              className={`absolute left-0 top-[5px] block h-px w-6 bg-current transition-transform duration-300 ${
                mobileOpen ? "translate-y-[5px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 bottom-[4px] block h-px w-6 bg-current transition-transform duration-300 ${
                mobileOpen ? "-translate-y-[5px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          style={custom ? { backgroundColor: corCabecalho } : undefined}
          className={`md:hidden px-margin-mobile py-8 border-t ${
            custom
              ? "border-white/10"
              : escuro
              ? "bg-accent border-white/10"
              : "bg-background border-outline-variant/40"
          }`}
        >
          <nav className="flex flex-col gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                style={estiloTextoMobile}
                className={`font-label-caps text-label-caps tracking-[0.32em] uppercase transition-colors ${
                  custom
                    ? "hover:opacity-75"
                    : escuro
                    ? "text-white hover:text-primary-fixed-dim"
                    : "text-on-surface hover:text-primary-container"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
