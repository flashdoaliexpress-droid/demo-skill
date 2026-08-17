import { useCallback, useEffect, useRef, useState } from "react";
import { DETALHE_FUNDO, DETALHE_TEXTO } from "../conteudo/estilo";

type Props = {
  antes: string;
  depois: string;
  alt: string;
  rotuloAntes?: string;
  rotuloDepois?: string;
};

/**
 * Comparador antes/depois: duas fotos do mesmo enquadramento empilhadas, com
 * a de cima recortada até a divisória que o visitante arrasta.
 *
 * Usa Pointer Events porque cobre mouse, toque e caneta numa API só, e
 * `setPointerCapture` mantém o arraste vivo mesmo quando o dedo sai da área
 * da foto. Também responde ao teclado (setas, Home/End), então não é uma
 * interação exclusiva de quem usa mouse.
 */
export default function ComparacaoAntesDepois({
  antes,
  depois,
  alt,
  rotuloAntes = "ANTES",
  rotuloDepois = "DEPOIS",
}: Props) {
  const caixaRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  // O flag de arraste vive num ref, não no state: `pointermove` pode chegar no
  // mesmo tick do `pointerdown`, e aí o state ainda não teria atualizado e o
  // primeiro movimento seria descartado. O state espelha o ref só pro visual
  // da alça, que pode esperar o render.
  const arrastandoRef = useRef(false);
  const [arrastando, setArrastando] = useState(false);
  // Só anima a volta quando ninguém está arrastando: com transição ligada no
  // meio do arraste a divisória fica correndo atrás do dedo.
  const [anima, setAnima] = useState(true);

  const posicionar = useCallback((clientX: number) => {
    const caixa = caixaRef.current;
    if (!caixa) return;
    const r = caixa.getBoundingClientRect();
    if (!r.width) return;
    const p = ((clientX - r.left) / r.width) * 100;
    setPos(Math.min(100, Math.max(0, p)));
  }, []);

  const aoDescer = (e: React.PointerEvent<HTMLDivElement>) => {
    // `setPointerCapture` estoura NotFoundError se o ponteiro já não estiver
    // ativo. O arraste funciona sem a captura (só perde o rastro quando o dedo
    // sai da foto), então o erro não pode derrubar a interação inteira.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* segue sem captura */
    }
    arrastandoRef.current = true;
    setArrastando(true);
    setAnima(false);
    posicionar(e.clientX);
  };

  const aoMover = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastandoRef.current) return;
    posicionar(e.clientX);
  };

  const aoSubir = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* nada a soltar */
    }
    arrastandoRef.current = false;
    setArrastando(false);
    setAnima(true);
  };

  const aoTeclar = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const passo = e.shiftKey ? 10 : 4;
    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - passo));
    else if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + passo));
    else if (e.key === "Home") setPos(0);
    else if (e.key === "End") setPos(100);
    else return;
    e.preventDefault();
  };

  // Um empurrãozinho na primeira vez que a seção aparece, pra deixar claro que
  // a divisória se move. Quem pediu menos movimento não recebe.
  useEffect(() => {
    const caixa = caixaRef.current;
    if (!caixa) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: number[] = [];
    const obs = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        obs.disconnect();
        timers.push(window.setTimeout(() => setPos(64), 500));
        timers.push(window.setTimeout(() => setPos(50), 1500));
      },
      { threshold: 0.4 }
    );
    obs.observe(caixa);
    return () => {
      obs.disconnect();
      timers.forEach(window.clearTimeout);
    };
  }, []);

  const transicao = anima ? "transition-[clip-path,left] duration-500 ease-out" : "";

  return (
    <div
      ref={caixaRef}
      role="slider"
      tabIndex={0}
      aria-label={`Comparação antes e depois: ${alt}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      aria-valuetext={`${Math.round(pos)}% do resultado à mostra`}
      onPointerDown={aoDescer}
      onPointerMove={aoMover}
      onPointerUp={aoSubir}
      onPointerCancel={aoSubir}
      onKeyDown={aoTeclar}
      className="absolute inset-0 overflow-hidden cursor-ew-resize touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset"
    >
      {/* Depois: fica embaixo e inteira. O que o visitante revela é o antes
          sumindo por cima dela. */}
      <img
        src={depois}
        alt={alt}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
        decoding="async"
      />
      <img
        src={antes}
        alt=""
        aria-hidden
        className={`absolute inset-0 w-full h-full object-cover ${transicao}`}
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        draggable={false}
        decoding="async"
      />

      {/* Rótulos: cada um some quando a divisória passa por cima dele, senão
          ficariam contradizendo a foto que está embaixo. */}
      <span
        className={`absolute top-6 left-6 font-label-caps text-[10px] tracking-[0.3em] text-white/90 bg-black/45 backdrop-blur-sm px-3 py-1.5 transition-opacity duration-300 ${
          pos > 18 ? "opacity-100" : "opacity-0"
        }`}
      >
        {rotuloAntes}
      </span>
      <span
        className={`absolute top-6 right-6 font-label-caps text-[10px] tracking-[0.3em] ${DETALHE_TEXTO} bg-black/45 backdrop-blur-sm px-3 py-1.5 transition-opacity duration-300 ${
          pos < 82 ? "opacity-100" : "opacity-0"
        }`}
      >
        {rotuloDepois}
      </span>

      {/* Divisória + alça */}
      <div
        aria-hidden
        className={`absolute top-0 bottom-0 w-px ${DETALHE_FUNDO} ${transicao}`}
        style={{ left: `${pos}%` }}
      >
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full ${DETALHE_FUNDO} shadow-[0_2px_12px_rgba(0,0,0,0.5)] flex items-center justify-center ${
            arrastando ? "scale-95" : "scale-100"
          } transition-transform duration-200`}
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-black stroke-[1.8]">
            <path d="M9.5 8.5 6 12l3.5 3.5M14.5 8.5 18 12l-3.5 3.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
