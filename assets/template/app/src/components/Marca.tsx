import { conteudo } from "../conteudo";

type Props = {
  /** `clara` vai sobre foto (hero); `escura` vai sobre fundo claro (navbar, rodapé). */
  variante: "clara" | "escura";
  /** Classes da imagem — normalmente a altura, ex: "h-20 md:h-24 w-auto". */
  className?: string;
  /** Classes do fallback em texto, quando não existe logo naquela variante. */
  classNameTexto?: string;
  /** Forca a imagem para preto puro sem alterar suas dimensoes. */
  preta?: boolean;
  /** Recolore a silhueta da imagem para um hex exato, preservando o alpha. */
  cor?: string;
};

/**
 * Logo do lead, com o nome em texto como alternativa.
 *
 * Nem todo arquiteto tem logo nas duas versões — a maioria só tem a escura, que
 * some sobre a foto do hero. Nesses casos o nome em texto na fonte de título fica
 * melhor do que uma logo ilegível, e o demo nunca sai com um buraco no lugar da marca.
 */
export default function Marca({ variante, className, classNameTexto, preta = false, cor }: Props) {
  const { marca } = conteudo;
  const src = variante === "clara" ? marca.logoClara : marca.logoEscura;

  if (!src) {
    return (
      <span
        className={
          classNameTexto ??
          `font-display-lg tracking-[0.06em] uppercase ${
            variante === "clara" ? "text-white" : "text-on-surface"
          }`
        }
      >
        {marca.nome}
      </span>
    );
  }

  const inverter = variante === "clara" && marca.logoClaraInverter;

  if (cor) {
    return (
      <span className="relative inline-flex flex-none" role="img" aria-label={marca.nome}>
        <img src={src} alt="" className={`${className ?? ""} opacity-0`} aria-hidden decoding="async" />
        <span
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundColor: cor,
            WebkitMaskImage: `url(${src})`,
            maskImage: `url(${src})`,
            WebkitMaskPosition: "center",
            maskPosition: "center",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskSize: "contain",
            maskSize: "contain",
          }}
        />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={marca.nome}
      className={className}
      decoding="async"
      style={
        preta
          ? { filter: "brightness(0)" }
          : inverter
            ? { filter: "brightness(0) invert(1)" }
            : undefined
      }
    />
  );
}
