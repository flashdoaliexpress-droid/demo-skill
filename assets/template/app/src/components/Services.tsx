import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { conteudo } from "../conteudo";
import type { Link, Servico } from "../conteudo/tipos";
import { DETALHE_TEXTO, DETALHE_FUNDO, DETALHE_BORDA } from "../conteudo/estilo";

gsap.registerPlugin(ScrollTrigger);

/**
 * Colunas do grid pela quantidade de serviços, pra nunca sobrar um card órfão
 * numa linha só. 4 vira 2×2; 3 e 6 viram 3 colunas. Com um card em destaque
 * (que ocupa duas colunas), 5 serviços também fecham certinho.
 */
function gradeServicos(total: number): string {
  if (total === 4) return "md:grid-cols-2";
  return "md:grid-cols-2 lg:grid-cols-3";
}

function IconeServico({ nome, destaque }: { nome: string; destaque: boolean }) {
  const tamanho = destaque ? "w-11 h-11" : "w-8 h-8";
  const comum = `${tamanho} fill-none stroke-current stroke-[1.35]`;

  if (nome === "chair") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M8 15V9.5A3.5 3.5 0 0 1 11.5 6h9A3.5 3.5 0 0 1 24 9.5V15" />
        <path d="M6 14v7h20v-7M9 21v5M23 21v5M10 14h12" />
      </svg>
    );
  }

  if (nome === "autorenew") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M25.5 11A10.5 10.5 0 0 0 7.8 7.8L5 11" />
        <path d="M5 6v5h5M6.5 21A10.5 10.5 0 0 0 24.2 24.2L27 21" />
        <path d="M27 26v-5h-5" />
      </svg>
    );
  }

  if (nome === "engineering") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M7 18v-3a9 9 0 0 1 18 0v3M5 18h22M10 18v7M22 18v7M9 25h14" />
        <path d="M13 7v6M19 7v6" />
      </svg>
    );
  }

  if (nome === "apartment") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M7 27V6h13v21M20 12h5v15M4 27h24" />
        <path d="M11 10h2M16 10h2M11 15h2M16 15h2M11 20h2M16 20h2M23 16h2M23 21h2" />
      </svg>
    );
  }

  // Placa de drywall: montante vertical e travessas, o esqueleto da parede.
  if (nome === "drywall") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M4 5h24v22H4z" />
        <path d="M12 5v22M20 5v22M4 12h24M4 20h24" />
      </svg>
    );
  }

  if (nome === "lightbulb") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M16 4a9 9 0 0 0-5.4 16.2c.9.7 1.4 1.7 1.4 2.8v1h8v-1c0-1.1.5-2.1 1.4-2.8A9 9 0 0 0 16 4Z" />
        <path d="M13 27h6M14 30h4" />
      </svg>
    );
  }

  // Marcenaria: bancada com peça sob medida e as duas gavetas com puxador.
  if (nome === "carpenter") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M5 6h22v20H5z" />
        <path d="M5 13h22M16 13v13" />
        <path d="M9 18h3M20 18h3" />
      </svg>
    );
  }

  // Loja: o toldo do ponto comercial e a vitrine embaixo.
  if (nome === "storefront") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M5 6h22l2 6a3.5 3.5 0 0 1-6 2 3.5 3.5 0 0 1-6 0 3.5 3.5 0 0 1-6 0 3.5 3.5 0 0 1-6-2Z" />
        <path d="M6 15v12h20V15" />
        <path d="M13 27v-7h6v7" />
      </svg>
    );
  }

  // Atendimento online: a câmera da reunião a distância.
  if (nome === "videocam") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M4 9h16v14H4z" />
        <path d="m20 14 8-4v12l-8-4z" />
      </svg>
    );
  }

  // Projeto residencial: a casa. É o mesmo desenho do fallback, mas nomeado,
  // pra a escolha do lead ficar explícita e não virar acidente.
  if (nome === "architecture") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M4 14.5 16 5l12 9.5M7 13v14h18V13M12 27v-8h8v8" />
        <path d="M11 13h10" />
      </svg>
    );
  }

  // Marmorização: os veios da pedra.
  if (nome === "texture") {
    return (
      <svg aria-hidden viewBox="0 0 32 32" className={comum}>
        <path d="M4 5h24v22H4z" />
        <path d="M4 17c3-1 5-4 8-4s4 4 7 3 4-5 9-4" />
        <path d="M4 24c4 0 6-3 9-3s5 3 8 2 4-3 7-3" />
        <path d="M9 5c1 2 0 4-1 6" />
      </svg>
    );
  }

  return (
    <svg aria-hidden viewBox="0 0 32 32" className={comum}>
      <path d="M4 14.5 16 5l12 9.5M7 13v14h18V13M12 27v-8h8v8" />
      <path d="M11 13h10" />
    </svg>
  );
}

function Card({
  s,
  contorno,
  destaque,
  corTexto,
  corTitulo,
  corCard,
  pesoTituloCard,
}: {
  s: Servico;
  contorno: boolean;
  destaque: boolean;
  /** Hex do `servicos.corTexto`, só no contorno. Ausente, segue a cor de detalhe. */
  corTexto?: string;
  /** Hex do `servicos.corTitulo`, só no contorno. Vence `corTexto` no <h3>. */
  corTitulo?: string;
  /** Hex do `servicos.corCard`, só no contorno. Ausente, card fica no background. */
  corCard?: string;
  /** Peso da fonte do <h3> do card. Default medium (500). */
  pesoTituloCard?: "medium" | "semibold" | "bold";
}) {
  // Só vale no contorno: fora dele o card vive sobre o bloco escuro e o texto
  // já é claro por contraste, não pela cor da marca.
  const textoProprio = contorno && corTexto ? { color: corTexto } : undefined;
  // Título separado da descrição: se o lead passou `corTitulo`, ele vence no
  // <h3>; a descrição continua no `corTexto` (ou no cinza padrão).
  const tituloProprio =
    contorno && (corTitulo || corTexto)
      ? { color: corTitulo ?? corTexto }
      : undefined;
  // No contorno, cada card é um bloco solto no celular (com fio dourado
  // inteiro) e cola nos vizinhos no desktop — aí o fio de cima e o da esquerda
  // vêm do container, pra a grade fechar em linha simples e não dupla.
  // Fora do contorno o card mora em cima do bloco escuro da seção: célula
  // transparente separada por filete, texto claro, e o verde entra no hover.
  // O card em destaque já nasce pintado.
  const pintura = contorno
    ? `border ${DETALHE_BORDA} md:border-t-0 md:border-l-0 transition-shadow duration-500 hover:shadow-soft ${corCard ? "" : "bg-background"}`
    : `border-r border-b border-on-primary-container/25 transition-colors duration-300 ${
        destaque ? "bg-terracota-hover" : "hover:bg-terracota-hover"
      }`;
  const fundoProprio = contorno && corCard ? { backgroundColor: corCard } : undefined;

  return (
    <div
      data-reveal
      style={fundoProprio}
      className={`group relative flex flex-col overflow-hidden ${pintura} ${
        destaque ? "md:col-span-2 p-9 md:p-12 justify-between" : "p-8 md:p-10"
      }`}
    >
      {/* Brilho dourado correndo pela borda: dá uma volta no card, uma vez só,
          quando a seção entra na tela. `pathLength=1` deixa o traço em fração
          do perímetro, então o mesmo código serve pra card grande e pequeno. */}
      {contorno && (
        <svg
          aria-hidden
          className={`pointer-events-none absolute inset-0 w-full h-full z-10 ${DETALHE_TEXTO}`}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <rect
            data-brilho
            x="0"
            y="0"
            width="100"
            height="100"
            pathLength="1"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            vectorEffect="non-scaling-stroke"
            strokeDasharray="0.16 0.84"
            strokeDashoffset="0"
            style={{
              opacity: 0,
              filter:
                "drop-shadow(0 0 4px currentColor) drop-shadow(0 0 14px currentColor)",
            }}
          />
        </svg>
      )}

      {/* Filete que acende no hover */}
      <div
        aria-hidden
        className={`absolute left-0 top-0 bottom-0 w-[2px] transition-opacity ${
          contorno ? DETALHE_FUNDO : "bg-white"
        } ${destaque && !contorno ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
      />

      <div className="relative flex justify-between items-start mb-8 md:mb-10">
        <span
          className={`font-label-caps text-label-caps tracking-[0.1em] transition-colors ${
            contorno
              ? `${DETALHE_TEXTO} font-medium`
              : destaque
                ? "text-white/60"
                : "text-on-primary-container/50 group-hover:text-white/60"
          }`}
        >
          {s.index}
        </span>
        <span
          className={`transition-colors ${
            contorno
              ? DETALHE_TEXTO
              : destaque
                ? "text-white"
                : "text-on-primary-container group-hover:text-white"
          }`}
          aria-hidden
        >
          <IconeServico nome={s.icone} destaque={destaque} />
        </span>
      </div>

      <div className="relative">
        {/* Título do card na família de apoio: em 16px uma fonte de display
            fina desaparece, então aqui entra a que aguenta corpo pequeno. */}
        <h3
          style={tituloProprio}
          className={`font-apoio ${
            pesoTituloCard === "bold"
              ? "font-bold"
              : pesoTituloCard === "semibold"
                ? "font-semibold"
                : "font-medium"
          } tracking-[0.08em] uppercase mb-4 ${
            destaque ? "text-[19px] md:text-[24px]" : "text-[16px]"
          } transition-colors ${
            contorno
              ? tituloProprio
                ? ""
                : DETALHE_TEXTO
              : destaque
                ? "text-white"
                : "text-on-primary-container group-hover:text-white"
          }`}
        >
          {s.titulo}
        </h3>
        <p
          style={textoProprio}
          className={`font-body-md leading-relaxed ${
            destaque ? "text-[14px] md:text-[15px] max-w-[52ch]" : "text-[13px]"
          } ${
            contorno
              ? // Descrição em cinza de corpo, não na cor de detalhe: dourado
                // brilhante é ilegível em texto corrido sobre branco. `corTexto`
                // vindo do lead ainda substitui, pra quem quiser marca no card.
                textoProprio
                ? ""
                : "text-on-surface-variant"
              : destaque
                ? "text-white/80"
                : "text-on-primary-container/75 group-hover:text-white/80"
          } transition-colors`}
        >
          {s.descricao}
        </p>
      </div>
    </div>
  );
}

/**
 * Colunas da grade de fotos. 3 por linha a partir do desktop: com retrato 4:5,
 * 2 colunas deixam o card grande demais e a seção vira um paredão.
 */
function gradeFotos(): string {
  return "sm:grid-cols-2 lg:grid-cols-3";
}

/**
 * Card da variante `fotos`: a foto é o card e, parado, aparecem só o ícone e o
 * título no rodapé, pra imagem ficar visível. A descrição e o botão moram num
 * painel preto que desce de cima quando o visitante passa o mouse, toca no
 * card ou chega no botão pelo teclado.
 *
 * Item sem `imagem` continua valendo: vira um card sólido no tom do bloco, com
 * o mesmo ícone e o mesmo painel. Serve pra frente de trabalho que não tem foto
 * própria e pra fechar a última linha da grade sem buraco.
 */
function CardFoto({ s, cta }: { s: Servico; cta?: Link }) {
  const [aberto, setAberto] = useState(false);
  const temFoto = Boolean(s.imagem);

  return (
    <article
      onClick={() => setAberto((v) => !v)}
      className={`group relative aspect-[4/5] overflow-hidden cursor-pointer ${
        temFoto ? "" : "bg-surface-container-high"
      }`}
    >
      {temFoto && (
        <img
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          src={s.imagem}
          alt={s.imagemAlt ?? ""}
          loading="lazy"
          decoding="async"
        />
      )}

      {/* Parado: só um véu no pé, o suficiente pra ler o título sem apagar a
          foto. Some junto com a chegada do painel. No card sem foto não há o
          que velar. */}
      {temFoto && (
        <div
          aria-hidden
          className={`absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent transition-opacity duration-300 group-hover:opacity-0 group-focus-within:opacity-0 ${
            aberto ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
      <div
        className={`absolute inset-x-0 bottom-0 p-6 md:p-7 flex items-center gap-3 transition-opacity duration-300 group-hover:opacity-0 group-focus-within:opacity-0 ${
          aberto ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className={`shrink-0 ${DETALHE_TEXTO}`} aria-hidden>
          <IconeServico nome={s.icone} destaque={false} />
        </span>
        <h3 className="font-display-lg text-[16px] md:text-[18px] leading-[1.15] tracking-[0.09em] uppercase text-white">
          {s.titulo}
        </h3>
      </div>

      {/* Card sem foto: o ícone grande ao centro segura o card sozinho, senão
          fica um retângulo vazio ao lado das fotos. */}
      {!temFoto && (
        <span
          aria-hidden
          className={`absolute inset-0 flex items-center justify-center ${DETALHE_TEXTO} opacity-25 transition-opacity duration-300 group-hover:opacity-0`}
        >
          <span className="scale-[3.2]">
            <IconeServico nome={s.icone} destaque />
          </span>
        </span>
      )}

      {/* Painel que desce de cima. Fica sempre no DOM pra o link do WhatsApp
          continuar alcançável pelo teclado, que é o que dispara o
          `group-focus-within` e abre o painel junto. */}
      <div
        className={`absolute inset-0 bg-black/95 flex flex-col justify-center gap-5 p-7 md:p-9 transition-transform duration-500 ease-out -translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 ${
          aberto ? "translate-y-0" : ""
        }`}
      >
        <span className={`font-label-caps text-[10px] tracking-[0.3em] ${DETALHE_TEXTO}`}>
          {s.index}
        </span>
        <div className="flex items-center gap-3">
          <span className={`shrink-0 ${DETALHE_TEXTO}`} aria-hidden>
            <IconeServico nome={s.icone} destaque={false} />
          </span>
          <h3 className="font-display-lg text-[17px] md:text-[19px] leading-[1.15] tracking-[0.09em] uppercase text-white">
            {s.titulo}
          </h3>
        </div>
        <div aria-hidden className={`w-10 h-px ${DETALHE_FUNDO}`} />
        <p className="font-body-md text-[13px] md:text-[14px] leading-relaxed text-white/80">
          {s.descricao}
        </p>
        {cta && (
          <a
            href={cta.href}
            target="_blank"
            rel="noopener noreferrer"
            // O clique no botão não pode fechar o painel que o próprio card
            // abriu no toque.
            onClick={(e) => e.stopPropagation()}
            // `tertiary-fixed` e não o token de detalhe: no modo dark o detalhe
            // vira cinza neutro de propósito, e um botão precisa da cor da
            // marca. Esse par é o mesmo do botão do CTA final.
            className="mt-1 self-start font-label-caps text-[10px] tracking-[0.22em] uppercase px-5 py-3 bg-tertiary-fixed text-on-tertiary-fixed hover:opacity-85 transition-opacity duration-300"
          >
            {cta.texto}
          </a>
        )}
      </div>
    </article>
  );
}

export default function Services() {
  const ref = useGsapReveal<HTMLElement>();
  const gradeRef = useRef<HTMLDivElement>(null);

  const { servicos } = conteudo;
  // Basta um item com foto pra grade valer: quem não tem imagem vira card
  // sólido com o ícone. Sem nenhuma foto não faz sentido, e aí cai pro
  // `contorno`, que é a grade tipográfica.
  const pediuFotos = servicos.variante === "fotos";
  const fotos = pediuFotos && servicos.itens.some((s) => s.imagem);
  const contorno = servicos.variante === "contorno" || (pediuFotos && !fotos);
  // Cor do bloco vem do token gerado pelo tema (`bg-bloco-escuro`): já resolve
  // a cascata `corBloco` → `blocoEscuro: "acento"` → dark da rampa da marca.
  const fundoSecao = "bg-bloco-escuro";

  // O brilho dá uma volta na borda de cada card, um card de cada vez, quando a
  // seção entra na tela. Acende pra correr e apaga no fim da volta: fora disso
  // não existe traço aceso parado em lugar nenhum.
  useEffect(() => {
    // Studio Lumma: animação de brilho nos cards desativada a pedido do lead.
  }, [contorno]);

  const cabecalho = (
    <div data-entra="esquerda" className={fotos ? "mb-12 md:mb-16" : "mb-16 md:mb-24"}>
      <h2 className="font-display-lg text-display-lg-mobile md:text-[44px] leading-[1.1] tracking-[0.03em] text-white max-w-[800px] uppercase">
        {servicos.titulo.antes}{" "}
        {servicos.titulo.marca && (
          <>
            <span className="font-bold normal-case">
              {servicos.titulo.marca}
            </span>{" "}
          </>
        )}
        <span className="pb-1 inline-block border-b-2 text-white border-white">
          {servicos.titulo.realce}
        </span>{" "}
        {servicos.titulo.depois}
      </h2>
      <p className="font-body-lg text-body-lg text-white/80 mt-8 max-w-[640px]">
        {servicos.paragrafo}
      </p>
    </div>
  );

  if (fotos) {
    return (
      <section
        ref={ref}
        id="servicos"
        className={`relative w-full ${fundoSecao} text-white py-24 md:py-32 overflow-hidden`}
      >
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          {cabecalho}

          {/* Cards colados entre si (gap zero) mas dentro da margem do site.
              No celular a grade sangra até a borda: com uma coluna só, foto
              de ponta a ponta rende mais que foto com tarja dos dois lados. */}
          <div
            className={`grid grid-cols-1 gap-0 ${gradeFotos()} -mx-margin-mobile sm:mx-0`}
          >
            {servicos.itens.map((s) => (
              <CardFoto key={s.index} s={s} cta={servicos.cta} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      id="servicos"
      className={`relative w-full ${fundoSecao} text-white py-24 md:py-32 overflow-hidden`}
      data-reveal-stagger="0.08"
    >
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        {cabecalho}

        {/* Grid — no contorno os cards são blocos brancos soltos, com fio
            dourado; no padrão seguem colados com a linha divisória. */}
        <div
          ref={gradeRef}
          className={`grid grid-cols-1 ${gradeServicos(servicos.itens.length)} ${
            contorno
              ? `gap-5 md:gap-0 md:border-t md:border-l ${DETALHE_BORDA}`
              : "gap-0 border-t border-l border-on-primary-container/25"
          }`}
        >
          {servicos.itens.map((s) => (
            <Card
              key={s.index}
              s={s}
              contorno={contorno}
              destaque={servicos.destaque === s.index}
              corTexto={servicos.corTexto}
              corTitulo={servicos.corTitulo}
              corCard={servicos.corCard}
              pesoTituloCard={servicos.pesoTituloCard}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
