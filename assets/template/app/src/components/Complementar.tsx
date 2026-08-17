import { useGsapReveal } from "../hooks/useGsapReveal";
import { conteudo } from "../conteudo";

/**
 * Seção pós-rodapé com imagem larga + texto curto de fechamento. Funciona
 * como uma assinatura visual da marca depois do footer.
 *
 * Layout `lado` (default): imagem à direita, texto à esquerda no desktop;
 * imagem em cima, texto embaixo no mobile.
 * Layout `abaixo`: texto em cima, imagem larga panorâmica embaixo.
 */
export default function Complementar() {
  const ref = useGsapReveal<HTMLElement>();
  const dados = conteudo.complementar;

  if (!dados) return null;

  const empilhado = dados.layout === "abaixo";
  const texto = dados.texto ? (
    <p
      data-reveal
      className="font-body-lg text-body-lg text-on-background/85 leading-[1.6] max-w-[42ch] whitespace-pre-line"
    >
      {dados.texto}
    </p>
  ) : null;

  if (empilhado) {
    return (
      <section
        ref={ref}
        id="complementar"
        className="relative w-full overflow-hidden bg-background pt-20 md:pt-28"
      >
        {texto && (
          <div className="w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop mb-16 md:mb-20">
            {texto}
          </div>
        )}
        <div className="w-full">
          <div className="relative aspect-[21/9] w-full overflow-hidden">
            <img
              src={dados.imagem}
              alt={dados.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    );
  }

  // Layout "lado": texto à esquerda, imagem à direita encostada na parede.
  return (
    <section
      ref={ref}
      id="complementar"
      className="relative w-full overflow-hidden bg-background"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch">
        {/* Texto — esquerda no desktop, embaixo no mobile. */}
        <div
          data-entra="esquerda"
          className="order-2 lg:order-1 flex flex-col justify-center py-16 md:py-24 lg:py-28 px-margin-mobile md:px-margin-desktop lg:pr-16 xl:pr-24"
        >
          {texto}
        </div>

        {/* Imagem — direita no desktop, em cima no mobile. */}
        <div
          data-entra="direita"
          className="order-1 lg:order-2 relative min-h-[50vh] sm:min-h-[60vh] lg:min-h-full overflow-hidden"
        >
          <img
            src={dados.imagem}
            alt={dados.alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
