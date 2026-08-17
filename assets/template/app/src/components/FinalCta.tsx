import { useEffect, useState } from "react";
import { useGsapReveal } from "../hooks/useGsapReveal";
import ComparacaoAntesDepois from "./ComparacaoAntesDepois";
import { conteudo } from "../conteudo";

const imagemCTAFinal = "/lead/cta-final.svg";

export default function FinalCTA() {
  const ref = useGsapReveal<HTMLElement>();

  const { ctaFinal, contato } = conteudo;
  // `claro` deixa o bloco no fundo do site: o CTA vira uma área clara e quem
  // fecha a página em cor é o rodapé.
  const claro = ctaFinal.fundo === "claro";
  const fundoBloco = claro ? "bg-background" : "bg-bloco-escuro";
  const corTitulo = claro ? "text-on-surface" : "text-on-primary-container";
  const corTexto = claro ? "text-on-surface/80" : "text-on-primary-container/90";
  const corRotulo = claro ? "text-on-surface/50" : "text-on-primary-container/60";
  const corValor = claro ? "text-on-surface" : "text-on-primary-container";
  // Comparador antes/depois vence as duas formas de imagem estática.
  const comparacao = ctaFinal.comparacao;
  // `imagens` (2+) alterna em crossfade a cada 5s; senão fica na imagem única.
  const imagens =
    ctaFinal.imagens && ctaFinal.imagens.length > 0
      ? ctaFinal.imagens
      : [ctaFinal.imagem ?? imagemCTAFinal];
  const [ativa, setAtiva] = useState(0);

  useEffect(() => {
    if (imagens.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(
      () => setAtiva((i) => (i + 1) % imagens.length),
      5000
    );
    return () => window.clearInterval(timer);
  }, [imagens.length]);

  const openContato = () => {
    if (ctaFinal.href) {
      window.open(ctaFinal.href, "_blank", "noopener,noreferrer");
      return;
    }
    const msg = encodeURIComponent(contato.whatsappMensagem);
    const base = contato.whatsapp
      ? `https://wa.me/${contato.whatsapp}`
      : "https://wa.me/";
    window.open(`${base}?text=${msg}`, "_blank");
  };

  return (
    <section
      ref={ref}
      id="contato"
      // A divisória de ponta a ponta entre o CTA e o rodapé é fixa: é ela que
      // marca a passagem entre os dois blocos de fecho da página, que quase
      // sempre são da mesma cor e sem ela emendam num bloco só. A cor segue o
      // fundo do CTA, senão a linha some no claro ou berra no escuro.
      className={`w-full overflow-hidden border-b ${
        claro ? "border-on-surface/25" : "border-white"
      }`}
    >
      <div className="flex flex-col md:flex-row w-full min-h-[640px] md:min-h-[760px]">
        {/* LEFT - Image (50%) */}
        <div
          data-entra="esquerda"
          className="w-full md:w-1/2 relative h-[420px] md:h-auto border-b md:border-b-0 md:border-r border-outline-variant"
        >
          {/* A imagem que sai fica opaca por baixo e a que entra aparece por
              cima: sem os dois meio transparentes, o fundo branco não vaza no
              meio da troca. */}
          <div className="absolute inset-0 bg-surface overflow-hidden">
            {comparacao ? (
              <ComparacaoAntesDepois
                antes={comparacao.antes}
                depois={comparacao.depois}
                alt={comparacao.alt}
                rotuloAntes={comparacao.rotuloAntes}
                rotuloDepois={comparacao.rotuloDepois}
              />
            ) : (
              <>
            {imagens.length > 1 && (
              <img
                className="absolute inset-0 w-full h-full object-cover"
                src={imagens[(ativa - 1 + imagens.length) % imagens.length]}
                alt=""
                aria-hidden
                decoding="async"
              />
            )}
            <img
              key={ativa}
              className={`absolute inset-0 w-full h-full object-cover ${
                imagens.length > 1
                  ? "motion-safe:opacity-0 motion-safe:animate-fade-in"
                  : ""
              }`}
              src={imagens[ativa]}
              alt={ctaFinal.imagemAlt}
              loading="lazy"
              decoding="async"
            />
              </>
            )}
          </div>
        </div>

        {/* RIGHT - bloco (50%) */}
        <div
          data-entra="direita"
          className={`w-full md:w-1/2 ${fundoBloco} relative flex flex-col justify-between p-8 md:p-16 lg:p-24`}
        >
          <div className="flex-1 flex flex-col justify-center max-w-xl pt-12 md:pt-0">
            {/* Headline */}
            <h2
              className={`font-display-lg text-[36px] md:text-[44px] leading-[1.1] tracking-[0.03em] ${corTitulo} mb-8 uppercase`}
            >
              {ctaFinal.titulo.antes}{" "}
              <span
                className={`pb-1 inline-block border-b ${
                  claro ? "text-on-surface border-on-surface" : "text-white border-white"
                }`}
              >
                {ctaFinal.titulo.realce}
              </span>{" "}
              {ctaFinal.titulo.depois}
            </h2>

            {/* Supporting text */}
            <p className={`font-body-lg text-body-lg ${corTexto} mb-12 max-w-md`}>
              {ctaFinal.paragrafo}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8">
              <button
                onClick={openContato}
                style={
                  ctaFinal.corBotao
                    ? {
                        backgroundColor: ctaFinal.corBotao,
                        color: ctaFinal.corBotaoTexto ?? "#ffffff",
                      }
                    : undefined
                }
                className={`group inline-flex items-center px-8 py-4 transition-colors duration-300 ${
                  ctaFinal.corBotao
                    ? ""
                    : claro
                      ? "bg-accent text-white hover:bg-primary"
                      : "bg-white text-black hover:bg-white/90"
                }`}
              >
                <span className="font-label-caps text-label-caps tracking-[0.3em] mr-4 uppercase">
                  {ctaFinal.botao}
                </span>
                <span className="text-sm group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>
          </div>

          {/* Contact meta footer — some quando o rodapé principal já mostra
              esses dados (evita eco de contato dentro do mesmo scroll). */}
          {!ctaFinal.esconderContato && (
            <div
              className={`mt-16 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-12 border-t pt-8 ${
                claro ? "border-outline-variant" : "border-on-primary-container/30"
              }`}
            >
              {contato.whatsappRotulo && (
                <div className="flex flex-col">
                  <span
                    className={`font-label-caps text-[10px] ${corRotulo} tracking-[0.3em] mb-1 uppercase`}
                  >
                    WHATSAPP
                  </span>
                  <span className={`font-label-caps text-[11px] ${corValor} tracking-[0.1em]`}>
                    {contato.whatsappRotulo}
                  </span>
                </div>
              )}
              <div className="flex flex-col">
                <span
                  className={`font-label-caps text-[10px] ${corRotulo} tracking-[0.3em] mb-1 uppercase`}
                >
                  LOCALIZAÇÃO
                </span>
                <span
                  className={`font-label-caps text-[11px] ${corValor} tracking-[0.1em] uppercase`}
                >
                  {contato.localizacao} · BRASIL
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
