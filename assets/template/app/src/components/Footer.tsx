import { conteudo } from "../conteudo";
import type { RedeSocial } from "../conteudo/tipos";
import Marca from "./Marca";

/** SVG monocromático do Instagram, currentColor pra herdar do link. */
function IconInstagram(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** SVG monocromático do WhatsApp. */
function IconWhatsapp(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20.52 3.48A11.9 11.9 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.31-1.66a11.9 11.9 0 0 0 5.75 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.43zM12.06 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.65-.24-.38a9.85 9.85 0 0 1-1.52-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.88-9.89 9.88zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.97-.94 1.17c-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48a9.03 9.03 0 0 1-1.66-2.07c-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52s-.67-1.62-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37s-1.04 1.02-1.04 2.48c0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.09 4.49.71.3 1.26.49 1.7.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z"/>
    </svg>
  );
}

/** SVG monocromático do TikTok. */
function IconTiktok(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48A4.28 4.28 0 0 1 15.54 3z" />
    </svg>
  );
}

/** SVG monocromático do YouTube. */
function IconYoutube(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9.5l5 2.5-5 2.5v-5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** SVG monocromático de pin de mapa (Google Maps). */
function IconMaps(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M12 21s-7-5.75-7-11a7 7 0 1 1 14 0c0 5.25-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

const ICONES_REDE: Record<
  RedeSocial["tipo"],
  (props: React.SVGProps<SVGSVGElement>) => JSX.Element
> = {
  instagram: IconInstagram,
  whatsapp: IconWhatsapp,
  tiktok: IconTiktok,
  youtube: IconYoutube,
  maps: IconMaps,
};

export default function Footer() {
  const { rodape, contato, site } = conteudo;
  const depoimentosIlustrativos = Boolean(
    conteudo.depoimentos?.itens.length &&
      conteudo.depoimentos.itens.every((item) => !item.nome && !item.contexto)
  );
  // Lead com portfólio real (`projetos.itens`) mostra os projetos dele, não os
  // do template — aí chamar de ilustrativos seria mentira ao contrário.
  const projetosIlustrativos = !conteudo.projetos.itens?.length;

  const whatsappHref = contato.whatsapp
    ? `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(contato.whatsappMensagem)}`
    : null;

  // Rodapé escuro: bloco na cor de acento, logo clara e textos em branco.
  const escuro = rodape.fundo === "escuro";

  const ROTULO = `font-label-caps text-[10px] tracking-[0.3em] uppercase ${
    escuro ? "text-white/45" : "text-on-surface-variant"
  }`;
  const LINHA = `font-body-md text-[14px] transition-colors tracking-[0.02em] ${
    escuro
      ? "text-white/75 hover:text-white"
      : "text-on-surface/80 hover:text-on-surface"
  }`;
  const ICONE = escuro
    ? "text-white/80 hover:text-primary-fixed-dim transition-colors"
    : "text-accent hover:text-primary transition-colors";

  return (
    <footer
      id="rodape"
      // Se a pill flutuante chega até aqui embaixo, o rodapé precisa de folga
      // extra: senão ela fica sentada em cima da última linha.
      className={`w-full border-t relative z-10 ${
        escuro ? "bg-bloco-escuro border-white/10" : "bg-surface border-outline-variant"
      } ${
        conteudo.menuPill && !conteudo.menuPill.escondeEm ? "pb-16 md:pb-12" : ""
      }`}
    >
      <div className="w-full px-margin-mobile md:px-margin-desktop pt-14 pb-8 md:pt-20 md:pb-10 max-w-container-max mx-auto">
        {/* Três blocos: quem é, como falar, onde acompanhar. */}
        <div className="grid gap-10 md:gap-8 md:grid-cols-3 md:items-start">
          <div className="flex flex-col gap-5">
            <Marca
              variante={escuro ? "clara" : "escura"}
              className="h-16 md:h-20 w-auto max-w-[220px] object-contain object-left"
              classNameTexto={`font-display-lg text-[18px] md:text-[20px] tracking-[0.14em] uppercase ${
                escuro ? "text-white" : "text-on-surface"
              }`}
            />
            <span
              className={`font-label-caps text-[10px] tracking-[0.28em] uppercase ${
                escuro ? "text-white/45" : "text-on-surface/50"
              }`}
            >
              {contato.localizacao}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <span className={ROTULO}>Contato</span>
            {whatsappHref && contato.whatsappRotulo && (
              <a
                className={LINHA}
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {contato.whatsappRotulo}
              </a>
            )}
            {contato.email && (
              <a className={LINHA} href={`mailto:${contato.email}`}>
                {contato.email}
              </a>
            )}
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <span className={ROTULO}>{rodape.rotuloRedes ?? "Onde a gente está"}</span>
            <nav className="flex items-center gap-5 md:gap-6">
              {rodape.redes ? (
                rodape.redes.map((rede) => {
                  const Icone = ICONES_REDE[rede.tipo];
                  return (
                    <a
                      key={rede.url}
                      className={ICONE}
                      href={rede.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={rede.rotulo}
                    >
                      <Icone className="w-5 h-5" />
                    </a>
                  );
                })
              ) : (
                <>
                  {contato.instagram && (
                    <a
                      className={ICONE}
                      href={contato.instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Instagram · ${contato.instagram.handle}`}
                    >
                      <IconInstagram className="w-5 h-5" />
                    </a>
                  )}
                  {whatsappHref && (
                    <a
                      className={ICONE}
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp · ${contato.whatsappRotulo}`}
                    >
                      <IconWhatsapp className="w-5 h-5" />
                    </a>
                  )}
                </>
              )}
            </nav>
          </div>
        </div>

        {/* Linha de base */}
        <div
          className={`mt-12 md:mt-16 pt-6 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            escuro ? "border-white/10" : "border-outline-variant/60"
          }`}
        >
          <span
            className={`font-label-caps text-[10px] tracking-[0.25em] uppercase ${
              escuro ? "text-white/40" : "text-on-surface/45"
            }`}
          >
            © {new Date().getFullYear()} {rodape.copyright}
          </span>
          {rodape.links.length > 0 && (
            <nav className="flex items-center gap-6">
              {rodape.links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className={`font-label-caps text-[10px] tracking-[0.25em] uppercase transition-colors ${
                    escuro
                      ? "text-white/40 hover:text-white"
                      : "text-on-surface/45 hover:text-on-surface"
                  }`}
                >
                  {l.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </div>

      {/*
        Aviso de demonstração. Os projetos exibidos são do portfólio do template,
        não do lead — e o link circula sem ninguém junto pra explicar isso.
        Cobre só os projetos: depoimentos, quando existem, são reais (vêm das
        avaliações do Google do lead), então não entram no aviso.
        Aparece só quando o site está em modo demo (noindex).
      */}
      {site.noindex && (
        <div className={`border-t ${escuro ? "border-white/10" : "border-outline-variant/60"}`}>
          <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-3">
            <p
              className={`font-label-caps text-[9px] tracking-[0.25em] uppercase text-center ${
                escuro ? "text-white/35" : "text-accent/70"
              }`}
            >
              Demonstração
              {(() => {
                const ilustrativos = [
                  projetosIlustrativos ? "projetos" : null,
                  depoimentosIlustrativos ? "depoimentos" : null,
                ].filter(Boolean);
                return ilustrativos.length
                  ? ` · ${ilustrativos.join(" e ")} ilustrativos`
                  : "";
              })()}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}
