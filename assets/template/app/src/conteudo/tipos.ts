/**
 * Schema do conteúdo do site.
 *
 * Tudo que muda de um lead pro outro mora aqui. Os componentes não têm texto
 * cravado: leem deste objeto. Trocar de lead é trocar o JSON.
 *
 * O conteúdo ativo é gerado por `demos/scripts/montar.mjs` em `ativo.json`.
 */

/**
 * Título com uma palavra sublinhada. É a assinatura visual do template — quase
 * todo H2 tem um trecho destacado com filete embaixo.
 *
 * `antes` e `depois` podem ser vazios: o realce funciona no começo ou no fim.
 */
export type TituloRealce = {
  antes: string;
  realce: string;
  depois: string;
  /** Usa a fonte decorativa opcional do tema somente neste fragmento. */
  realceDecorativo?: boolean;
  /**
   * Palavra da marca inline. Aparece entre `antes` e `realce`, em bold e sem
   * uppercase — o resto do H2 continua em caixa alta pelo template, mas a
   * marca sai capitalizada (só primeira letra maiúscula) pra respirar dentro
   * do título editorial. Ausente, o título é só `antes` + `realce` + `depois`.
   */
  marca?: string;
};

export type Link = {
  texto: string;
  href: string;
};

export type Pessoa = {
  nome: string;
  cargo: string;
  foco: string;
  /** Caminho servido de `public/`, ex: `/lead/sobre-1.png` */
  foto: string;
  /**
   * `object-position` CSS pra reenquadrar o retrato. Ex: `"30% 35%"` puxa o
   * crop pra esquerda e um pouco pra cima. Sem valor, cai pro padrão `"top"`.
   */
  fotoPosicao?: string;
  /**
   * Como a foto encaixa no container. `cover` (default) preenche cortando o
   * excesso. `contain` mostra a foto inteira centralizada e usa o fundo da
   * seção pra preencher as bordas — útil quando a foto original já vem com
   * o retrato colado nas bordas e qualquer crop derruba o rosto.
   */
  fotoAjuste?: "cover" | "contain";
};

export type Marca = {
  nome: string;
  /** Iniciais da marca d'água gigante da seção Sobre. 2 letras funcionam melhor. */
  monograma: string;
  /** Logo escura (navbar e rodapé, sobre fundo claro). Sem ela, cai pro nome em texto. */
  logoEscura?: string;
  /** Logo clara (hero, sobre a foto). Sem ela, o hero mostra o nome em texto. */
  logoClara?: string;
  /**
   * Quando true, aplica `filter: brightness(0) invert(1)` na `logoClara`: a
   * logo passa a ser renderizada em branco puro. Serve pra leads que só
   * mandaram a versão escura monocromática — a conversão sai no CSS, sem
   * precisar de uma arte extra.
   */
  logoClaraInverter?: boolean;
};

export type Contato = {
  cidade: string;
  uf: string;
  /** Como aparece na navbar e no rodapé, ex: "CAMPO GRANDE · MS" */
  localizacao: string;
  /** Só dígitos, formato 55DDDNÚMERO. Vazio abre o WhatsApp sem destinatário. */
  whatsapp: string;
  /** Como o número aparece escrito na tela. Vazio esconde o bloco. */
  whatsappRotulo: string;
  whatsappMensagem: string;
  instagram?: { url: string; handle: string };
  /** E-mail de contato. No rodapé aparece escrito por extenso, nunca em ícone. */
  email?: string;
};

export type Site = {
  /** URL canônica. Em demo é a da Vercel. */
  url: string;
  /** Demo vai sempre com noindex: não pode brigar no Google com o site real do lead. */
  noindex: boolean;
  ogImage: string;
  /** meta theme-color do navegador mobile. */
  corTema: string;
  idioma: string;
};

export type SeoRota = {
  title: string;
  description: string;
};

export type Seo = {
  /** Chave = rota ("/", "/sobre", …). Consumido pelo app e pelo prerender. */
  rotas: Record<string, SeoRota>;
  /** Texto do ProfessionalService no JSON-LD. */
  descricaoNegocio: string;
  /** Faixa de preço do schema.org, ex: "$$$". */
  faixaPreco: string;
};

export type Hero = {
  titulo: string;
  destaque: string;
  imagemAlt: string;
  /**
   * Como o <video> some quando termina, revelando a imagem embaixo. `fade`
   * (default) faz um crossfade suave de 1200ms. `corte` troca instantâneo,
   * sem transição — pro lead que pediu pra imagem final aparecer sem
   * animação chamativa. Vale só quando há vídeo + still (`videoDesktop` +
   * `imagemDesktop`); sem vídeo, o still já é o que aparece desde o começo.
   */
  trocaVideoImagem?: "fade" | "corte";
  /**
   * Se presentes, o hero vira <video> muted, playsInline, sem loop. Os dois
   * caminhos são obrigatórios juntos (o <video> escolhe pela media query).
   * Ausentes: cai no <picture> padrão do template.
   */
  videoDesktop?: string;
  videoMobile?: string;
  /**
   * Poster do <video>: imagem estática que aparece antes do vídeo carregar e é
   * o LCP real. Servido de `public/`, ex: `/lead/hero-poster.jpg`.
   */
  poster?: string;
  /**
   * Still do lead que substitui o <video> depois que ele termina (o vídeo toca
   * uma vez, o still assume e fica até o reload). Também vale de poster no
   * primeiro paint quando presente. Ambos são obrigatórios juntos.
   */
  imagemDesktop?: string;
  imagemMobile?: string;
  /**
   * Duas ou mais imagens (par desktop+mobile por item) alternando em crossfade
   * a cada 5s. Quando presente com 2+ itens, vence `imagemDesktop`/
   * `imagemMobile` e o fallback padrão do template. Com `prefers-reduced-
   * motion`, fica só a primeira parada. Vídeo, se presente, continua
   * sobrepondo por cima como sempre.
   */
  imagens?: { desktop: string; mobile: string }[];
};

/**
 * Número forte do lead, daqueles que a pessoa já usa quando se apresenta. Conta
 * de zero até o valor quando entra na tela.
 *
 * Só entra aqui número que o lead publica (bio, Google, portfólio). Métrica
 * inventada é o jeito mais rápido de queimar a demo na frente do cliente.
 */
export type Metrica = {
  /** Valor final da contagem. */
  numero: number;
  /** Casas decimais na exibição, ex: 1 pra "5,0". Default 0. */
  decimais?: number;
  /** Vai colado antes do número, ex: "R$". */
  prefixo?: string;
  /** Vai colado depois, ex: "+" ou "%". */
  sufixo?: string;
  /** Legenda curta embaixo, ex: "Projetos executados". */
  rotulo: string;
};

export type Sobre = {
  olho: string;
  titulo: TituloRealce;
  paragrafos: string[];
  /** Números da marca, logo acima das credenciais. Some se ausente. */
  metricas?: Metrica[];
  /** Linha discreta abaixo do texto: marca + qualificadores. */
  credenciais: { principal: string; complemento: string };
  /** Segunda linha: as frentes de trabalho, separadas por " · ". */
  frentes: string[];
  equipe: {
    titulo: string;
    nota: string;
    pessoas: Pessoa[];
  };
  cta: Link;
};

/**
 * Arranjo da imagem de complemento (a que fica logo abaixo do Sobre).
 *
 * Existe porque a foto disponível muda muito de lead pra lead: retrato em pé
 * pede `lado`, paisagem larga fica melhor em `faixa`. É variante de layout, não
 * ajuste solto no componente — o app continua igual pra todo mundo.
 */
export type LayoutImagem = "lado" | "abaixo" | "faixa";

export type Manifesto = {
  titulo: TituloRealce;
  paragrafo: string;
  /**
   * Pilares — 3 é o número mágico. `icone` (opcional) é nome do Material
   * Symbols Outlined; quando presente, os pilares viram um bloco visual com
   * ícone grande e legenda curta, em vez do texto corrido.
   */
  pilares: { icone?: string; titulo: string; descricao: string }[];
  cta: Link;
  imagemAlt: string;
  layoutImagem: LayoutImagem;
  /** Sobrescreve a imagem padrão do template. Caminho servido de `public/`. */
  imagem?: string;
  /**
   * Como a imagem encaixa no container. `cover` (default) preenche cortando o
   * excesso — comportamento clássico. `contain` mantém a proporção original,
   * mostra a imagem inteira e usa o fundo da seção pra completar as bordas.
   * Útil pra leads com peças editoriais que perdem intenção quando croppadas.
   */
  imagemAjuste?: "cover" | "contain";
};

export type Servico = {
  index: string;
  /** Nome do ícone no Material Symbols Outlined. */
  icone: string;
  titulo: string;
  descricao: string;
  /**
   * Caminho `/lead/...` da foto da frente de trabalho. Só é lida na variante
   * `carrossel`; nas outras o card é tipográfico e a imagem é ignorada.
   * Retrato (4:5) é o formato que o carrossel espera.
   */
  imagem?: string;
  /** Alt da `imagem`. Obrigatório sempre que `imagem` existir. */
  imagemAlt?: string;
};

export type Servicos = {
  titulo: TituloRealce;
  paragrafo: string;
  itens: Servico[];
  /**
   * `claro` (default) são os cards brancos do template. `contorno` mantém o card
   * branco mas pinta conteúdo e bordas com a cor da marca e passa um brilho
   * atravessando cada card uma vez, quando a seção entra na tela.
   *
   * `fotos` troca os cards tipográficos por uma grade de fotos coladas, onde
   * cada card mostra só o título e revela a descrição num painel preto que
   * desce no hover, no toque ou no foco. É pra quem vende pelo resultado
   * visual: a foto convence antes do texto. Exige `imagem` em todos os itens,
   * senão cai pra `contorno`.
   */
  variante?: "claro" | "contorno" | "fotos";
  /**
   * Botão que aparece no painel de cada card, na variante `fotos`. Leva pro
   * WhatsApp com a frente de trabalho já em mente. Ausente, o painel mostra só
   * a descrição.
   */
  cta?: Link;
  /**
   * `index` do serviço que vira card em destaque (ocupa duas colunas do grid).
   * Serve tanto pra hierarquia quanto pra fechar a última linha quando o total
   * é ímpar. Sem valor, todos os cards têm o mesmo peso.
   */
  destaque?: string;
  /**
   * Sobrescreve a cor do **título e da descrição** dos cards na variante
   * `contorno`, em hex. Índice e ícone continuam na cor de detalhe da marca.
   *
   * Existe porque marca de tom claro deixa o texto do card com pouco contraste
   * sobre branco, e nem toda paleta resolve isso escurecendo o detalhe: às
   * vezes o certo é só o texto virar neutro. Sem valor, tudo segue a cor de
   * detalhe, que é o comportamento padrão do template.
   */
  corTexto?: string;
  /**
   * Sobrescreve a cor do **título** dos cards (`<h3>`) na variante `contorno`,
   * em hex. Existe pra pintar só o título com uma cor viva (ex.: o vermelho
   * de acento do lead) e deixar a descrição no cinza padrão. Se `corTexto`
   * estiver setado, `corTitulo` vence no título e `corTexto` continua valendo
   * na descrição. Ausente: título segue `corTexto` ou a cor de detalhe.
   */
  corTitulo?: string;
  /**
   * Fundo do card na variante `contorno`. Hex direto. Ausente, card fica no
   * `background` (branco) do template.
   */
  corCard?: string;
  /**
   * Peso da fonte do título do card. Default `medium` (500). `semibold` (600)
   * quando a fonte de corpo é fina (Light 300) e o título precisa de presença
   * sem virar bold cheio.
   */
  pesoTituloCard?: "medium" | "semibold" | "bold";
};

export type Banner = {
  olho: string;
  titulo: TituloRealce;
  paragrafo: string;
  imagemAlt: string;
  /** Sobrescreve a imagem padrão do template. Caminho servido de `public/`. */
  imagem?: string;
  /**
   * Versão mobile da imagem, exibida abaixo de 768px. Só faz sentido quando
   * `imagem` está setada — o padrão desktop pega essa quando ausente.
   */
  imagemMobile?: string;
};

/**
 * Projeto real do portfólio do lead, quando ele tem um portfólio publicado que
 * vale mais que os 9 ilustrativos do template.
 *
 * Existe porque o portfólio é a seção que o arquiteto mais olha quando abre a
 * demo: ver o próprio projeto ali é diferente de ver uma casa genérica. Quando
 * `Projetos.itens` está presente, ele **substitui** a lista do template inteira,
 * e o aviso de "projetos ilustrativos" do rodapé sai sozinho.
 *
 * Os campos espelham o `Project` de `src/projects/data.ts`, que é o que as
 * páginas de listagem e de detalhe já consomem.
 */
export type ProjetoLead = {
  /** Vira a rota `/projetos/<slug>`. Minúsculo, sem acento, sem espaço. */
  slug: string;
  /** Caixa alta, como aparece sobre a capa. */
  titulo: string;
  /** Linha fina abaixo do título na página de detalhe. */
  subtitulo?: string;
  /** Escrito por extenso, ex: "Santos Dumont · Minas Gerais". */
  local: string;
  /** Curto, aparece sobre a capa, ex: "Santos Dumont, MG". */
  cidade: string;
  ano: string;
  categoria: "residencial" | "interiores" | "comercial";
  area?: string;
  cliente?: string;
  status?: string;
  /** Parágrafos da página de detalhe. Saem do texto do próprio lead. */
  descricao: string[];
  /** Capa servida de `public/`, ex: `/lead/projeto-casa-coronel-capa.jpg`. Retrato 3:4. */
  capa: string;
  /** Demais fotos da página de detalhe, no mesmo formato de caminho. */
  galeria: string[];
};

export type Projetos = {
  titulo: TituloRealce;
  verTodos: string;
  /**
   * Portfólio real do lead. Presente, substitui os 9 projetos ilustrativos do
   * template em todas as telas (home, listagem e detalhe) e tira a palavra
   * "projetos" do aviso de demonstração no rodapé. Ausente, tudo segue como
   * antes do campo existir.
   */
  itens?: ProjetoLead[];
  /**
   * `cards` (default) é o carrossel com moldura e setas do template. `cinema`
   * vira uma faixa full-bleed: capas coladas borda a borda, título branco
   * sobreposto, sem setas, avançando sozinha em loop enquanto está na tela.
   */
  layout?: "cards" | "cinema";
  /**
   * Sentido do auto-scroll: pra que lado as capas deslizam na tela. `esquerda`
   * (default) avança no portfólio. `direita` inverte, o olho acompanha as capas
   * entrando pela borda esquerda.
   */
  direcao?: "esquerda" | "direita";
};

export type Depoimento = {
  /**
   * Nome de quem falou. **Só existe com `Depoimentos.fonteReal`** — ou seja,
   * quando há avaliação pública verificável registrada na `pesquisa.json`.
   * O padrão da demo é a citação sair sem assinatura nenhuma: inventar nome
   * seria forjar uma pessoa, e o `montar.mjs` barra.
   */
  nome?: string;
  texto: string;
  /**
   * Linha discreta abaixo do nome, ex: "Reforma residencial · Damha II". Como o
   * nome, só entra com fonte real — dizer "Avaliação no Google" sem avaliação é
   * afirmar algo verificável e falso.
   */
  contexto?: string;
};

export type Depoimentos = {
  olho: string;
  titulo: TituloRealce;
  /**
   * Destrava `nome`, `contexto` e `resumoNota`. Só pode ser `true` quando as
   * avaliações são públicas e verificáveis (Google Meu Negócio, comentário no
   * post) e a fonte está registrada na `pesquisa.json` do lead.
   *
   * Ausente, que é o padrão de toda demo nova: as citações saem anônimas e o
   * `montar.mjs` recusa qualquer assinatura.
   */
  fonteReal?: boolean;
  /** Nota agregada (ex: {valor:"5,0", base:"11 avaliações no Google"}). Só com `fonteReal`. */
  resumoNota?: { valor: string; base: string };
  itens: Depoimento[];
  /**
   * `cards` (default) é o carrossel com moldura e setas do template. `minimal`
   * tira caixa, borda e setas: uma citação por vez, tipografia grande, troca
   * sozinha e os índices do lado servem de controle.
   */
  layout?: "cards" | "minimal";
};

export type CtaFinal = {
  titulo: TituloRealce;
  paragrafo: string;
  botao: string;
  /**
   * Destino direto do botao principal, ex.: Instagram ou formulario externo.
   * Ausente, preserva o comportamento historico de abrir o WhatsApp do lead.
   */
  href?: string;
  imagemAlt: string;
  /** Sobrescreve a imagem padrão do template. Caminho servido de `public/`. */
  imagem?: string;
  /**
   * Duas ou mais imagens alternando em crossfade a cada 5s. Quando presente,
   * vence `imagem`. Com `prefers-reduced-motion`, fica só a primeira.
   */
  imagens?: string[];
  /**
   * Troca a foto do CTA por um comparador antes/depois que o visitante arrasta.
   * Quando presente, vence `imagens` e `imagem`.
   *
   * As duas fotos precisam ser do mesmo enquadramento, senão o arraste vira
   * troca de imagem em vez de revelação. Existe porque quem vende reforma
   * vende a diferença, e a diferença só convence lado a lado.
   */
  comparacao?: {
    /** Caminho da foto do estado original. Fica embaixo, à esquerda da divisória. */
    antes: string;
    /** Caminho da foto do resultado. Fica por cima, revelada da direita. */
    depois: string;
    /** Alt que descreve o ambiente e a transformação. */
    alt: string;
    /** Rótulo sobre a foto original. Default `ANTES`. */
    rotuloAntes?: string;
    /** Rótulo sobre a foto do resultado. Default `DEPOIS`. */
    rotuloDepois?: string;
  };
  /**
   * Cor do bloco ao lado da foto. `marca` (default) usa o tom escuro da rampa,
   * `acento` a cor de acento e `claro` deixa o bloco no fundo do site, com
   * texto escuro e botão cheio.
   */
  fundo?: "marca" | "acento" | "claro";
  /**
   * Hex do fundo do botão principal. Ausente, segue a cascata claro/escuro
   * (accent no `claro`, white no bloco escuro). Presente, trava a cor exata
   * — pra leads com paleta minimalista onde o accent processado (que passa
   * por AA) não bate com o hex que o lead pediu.
   */
  corBotao?: string;
  /**
   * Cor do texto e da seta do botão principal. Ausente, cai pro branco no
   * `claro` (contraste com `corBotao` escuro) ou pro preto no bloco escuro.
   */
  corBotaoTexto?: string;
  /**
   * Quando true, esconde o rodapé de contato do bloco (WhatsApp + Localização).
   * Usado quando o rodapé principal do site já traz esses dados e repetir aqui
   * vira ruído.
   */
  esconderContato?: boolean;
};

/**
 * Item do carrossel de vídeos verticais (formato 9:16 tipo Reels/TikTok).
 */
export type VideoVertical = {
  /** Caminho do .mp4 servido de `public/`, ex: `/lead/vertical-1.mp4`. */
  src: string;
  /** Poster estático (primeiro frame ou uma foto). Aparece antes do vídeo carregar. */
  poster?: string;
  /** Legenda curta abaixo do vídeo (opcional). */
  legenda?: string;
};

/**
 * Carrossel de vídeos verticais. Aparece como um "celular" centralizado no
 * meio da tela, com auto-avanço a cada 7s e filetes clicáveis embaixo
 * (mesmo padrão dos Depoimentos minimal). Autoplay muted, playsInline, loop.
 */
export type VideosVerticais = {
  olho: string;
  titulo: TituloRealce;
  paragrafo?: string;
  /** 3 a 6 vídeos costumam funcionar. Mais que isso vira lista. */
  itens: VideoVertical[];
};

/**
 * Seção "complementar" que aparece depois do rodapé. Fica com uma imagem
 * grande de um lado e um texto curto de fechamento do outro — funciona como
 * um pós-footer, tipo assinatura visual da marca. A `MenuPill`, se
 * configurada com `trocaEm: "complementar"`, aparece quando o scroll chega
 * aqui.
 */
export type Complementar = {
  /** Caminho da imagem servida de `public/lead/`. */
  imagem: string;
  alt: string;
  /** Texto opcional que fica ao lado da imagem. Uma frase de fechamento. */
  texto?: string;
  /** `lado` (default): imagem à direita, texto à esquerda. `abaixo`: texto em cima, imagem larga embaixo. */
  layout?: "lado" | "abaixo";
};

export type RedeSocial = {
  tipo: "instagram" | "tiktok" | "youtube" | "whatsapp" | "maps";
  url: string;
  /** aria-label do ícone, ex: "TikTok · @studioloft". */
  rotulo: string;
};

export type Rodape = {
  links: { label: string; href: string }[];
  /** Sem o ano — o componente carimba o ano corrente. */
  copyright: string;
  /**
   * Linha de ícones de redes no rodapé. Quando presente, substitui o par
   * Instagram/WhatsApp derivado de `contato`. O e-mail nunca vira ícone:
   * entra escrito via `contato.email`.
   */
  redes?: RedeSocial[];
  /**
   * Rótulo acima dos ícones de rede. Default `"Onde a gente está"`, que é a voz
   * de escritório. Lead solo fala "eu" no site inteiro e precisa de outra frase
   * aqui, senão o rodapé é o único lugar da página que muda de pessoa.
   */
  rotuloRedes?: string;
  /**
   * `claro` (default) é o rodapé no fundo do site. `escuro` vira um bloco na cor
   * de acento, com a logo clara e os textos em branco — fecha a página quando o
   * CTA acima dele é claro.
   */
  fundo?: "claro" | "escuro";
};

/**
 * Seção própria pro podcast do lead, logo após os depoimentos. O vídeo abre
 * dentro do site: thumbnail leve do YouTube e o iframe só monta no clique.
 */
export type Podcast = {
  olho: string;
  titulo: TituloRealce;
  paragrafo: string;
  /** ID do vídeo no YouTube, ex: "65LMaqXUbh4". */
  youtubeId: string;
  canalNome?: string;
  canalUrl?: string;
};

/**
 * Intro de abertura: overlay escuro, a logo revela da esquerda pra direita e o
 * site aparece com um leve efeito. Toca em toda visita; com
 * `prefers-reduced-motion` é pulada. O vídeo do hero espera a intro acabar.
 */
export type Intro = {
  /** Logo servida de `public/`, normalmente a versão colorida da marca. */
  logo: string;
  /** Cor do overlay. Default: o token `accent` do tema. */
  fundo?: string;
  /**
   * `revelar` (default) é a abertura longa do template: a logo aparece da
   * esquerda pra direita, segura, e o overlay sobe levando o olho pro hero.
   *
   * `simples` é uma tela de carregamento curta: a logo dá um fade, segura um
   * instante e o overlay some. Existe porque marca com emblema fechado (selo,
   * escudo, brasão) fica estranha sendo varrida na horizontal, que é um gesto
   * pensado pra wordmark.
   */
  animacao?: "revelar" | "simples";
};

/**
 * Menu pill inferior (estilo fluid.glass): barra fixa centralizada embaixo que
 * assume a navegação depois que o scroll passa o hero e fica até o fim.
 * Aberta, vira um painel escuro com os links da home.
 */
export type MenuPill = {
  /** Âncoras da home (href começando com "#", ex: "#sobre") ou rotas. */
  links: Link[];
  /** Links pequenos em duas colunas no painel (redes, contatos). */
  secundarios?: Link[];
  /** Botão de fechamento do painel, normalmente o WhatsApp. */
  cta?: Link;
  /**
   * `id` da seção onde a navbar sai e a pill entra, no mesmo movimento. Sem
   * valor, a troca acontece assim que o scroll passa o hero.
   */
  trocaEm?: string;
  /**
   * `id` da seção onde a pill sai de cena de novo (normalmente o CTA final, que
   * já tem o botão principal). Sem valor, a pill fica até o fim da página.
   */
  escondeEm?: string;
  /**
   * Palavra da marca escrita na pill, no lugar da logo em imagem (a logo cheia
   * não sobrevive a 24px de altura). Ex: "LOFT".
   */
  marcaTexto?: string;
  /**
   * Converte a logo exibida na pill para preto puro, preservando arquivo,
   * proporcao e dimensoes. Util quando a versao original tem pouco contraste
   * sobre o fundo claro fixo da pill.
   */
  logoPreta?: boolean;
  /** Cor de fundo da pill e do painel aberto. Ausente: usa o cinza padrão. */
  corFundo?: string;
  /** Cor dos textos, divisórias e controles da pill. Ausente: usa preto. */
  corTexto?: string;
  /**
   * Recolore apenas a logo da pill, preservando a transparência do arquivo.
   * Útil quando a versão disponível da marca não contrasta com `corFundo`.
   */
  corLogo?: string;
};

export type Tema = {
  /** Cor da marca do lead, normalmente amostrada da logo. Gera a rampa inteira. */
  corBase: string;
  /**
   * Cor de acento secundária (opcional). Usada nos toques pequenos: filete dos
   * pilares, dot das listas de atuação, cargo do time. Quando a marca do lead
   * tem duas cores (ex: safira + magenta da Zaffira), entra a segunda aqui.
   * Ausente: cai pra primary — visual idêntico ao antes do campo existir.
   */
  corAcento?: string;
  /**
   * Cor exata dos detalhes finos (filete, ícone, borda de card), sem passar
   * pelo escurecimento de AA. Só entra em jogo com `detalhes: "vivo"`, onde
   * substitui o `primary-fixed-dim`. É o caminho quando a marca do lead tem
   * um tom vivo (dourado brilhante, verde limão) que o algoritmo escureceria
   * demais e viraria mostarda/musgo. Ausente: `primary-fixed-dim` continua
   * sendo derivado da rampa como antes.
   */
  corDetalhe?: string;
  /** Nome exato da família no Google Fonts, ex: "Poppins". */
  fonteTitulo: string;
  fonteCorpo: string;
  /**
   * Provedor das fontes. `google` (default) usa o Google Fonts com pesos
   * PESOS_TITULO/PESOS_CORPO. `fontshare` usa a Fontshare (Indian Type
   * Foundry) — necessário pra Satoshi, Clash Display, Cabinet Grotesk e
   * outras que não estão no Google Fonts. O `tema.mjs` monta a URL certa
   * pelo provedor.
   */
  fonteProvedor?: "google" | "fontshare" | "local" | "system";
  /** Arquivo web da fonte de título quando o provedor é `local`. */
  arquivoTitulo?: string;
  /** Fonte display usada apenas em raros fragmentos marcados no conteúdo. */
  fonteDecorativa?: string;
  /** Arquivo local da fonte decorativa, em `/lead/` ou `/fonts/`. */
  arquivoDecorativa?: string;
  /** Peso declarado no @font-face da fonte decorativa. Default `400`. */
  pesoDecorativa?: string;
  /** Segunda família da cascata quando a fonte principal não estiver disponível. */
  fonteTituloFallback?: string;
  /**
   * Pesos pedidos ao Google Fonts pra fonte de título. Só precisa preencher
   * quando a família não tem os pesos padrão (500;600;700) — pedir um peso
   * inexistente derruba a folha inteira, e aí o site cai pra fonte de sistema.
   * Ex: `"400"` pra Poiret One, que só existe num peso.
   */
  pesosTitulo?: string;
  /**
   * Família de apoio pros títulos pequenos (card de serviço, por exemplo).
   * Existe porque fonte de display fina é linda em 40px e some em 16px: aqui
   * entra a família que aguenta corpo pequeno. Ausente, cai pra fonteTitulo.
   */
  fonteApoio?: string;
  /**
   * Modo do tema. `light` (default) usa fundo branco, texto/CTA escuros. `dark`
   * inverte: fundo preto editorial, texto branco, CTA branco com texto preto.
   * Usar quando a identidade do lead pede papel preto (revista de arquitetura,
   * boutique, alto padrão sóbrio).
   */
  modo?: "light" | "dark";
  /**
   * De onde sai a cor dos blocos grandes (fundo dos serviços e do CTA final).
   * `marca` (default) usa o tom escuro da rampa da marca. `acento` usa a cor de
   * acento — o caminho quando a marca é dourada/quente e o escuro dela fica
   * barrento no tamanho de uma seção inteira.
   */
  blocoEscuro?: "marca" | "acento";
  /**
   * Cor exata do fundo dos blocos escuros (Serviços, CTA final quando não é
   * `claro`, Rodapé quando é `escuro`), em hex. Existe pra o lead pintar esses
   * blocos com um cinza ou preto específico da identidade em vez de deixar o
   * gerador derivar da rampa da marca (que sempre puxa pra cor da marca) ou de
   * cair no acento (que às vezes é uma cor de detalhe, não de superfície).
   * Sobrescreve `blocoEscuro`. Ausente: cascata antiga (acento → dark da rampa).
   */
  corBloco?: string;
  /**
   * Cabeçalho depois do scroll. `claro` (default) é a barra branca do template.
   * `acento` deixa a barra na cor de acento, com links brancos e a logo bem
   * menor — cabeçalho compacto, pra marca escura não brigar com o conteúdo.
   */
  cabecalho?: "claro" | "acento";
  /**
   * Tom dos detalhes da marca (ícone, filete, seta, número, contorno de card).
   * `marca` (default) usa o primary, que é escurecido até passar em AA sobre
   * branco. `vivo` usa o tom claro da rampa — o mesmo em fundo claro e escuro,
   * pra a marca ter uma cor só no site inteiro.
   */
  detalhes?: "marca" | "vivo";
  /**
   * Fundo do cabeçalho quando ele fica sólido (depois do scroll). Hex direto.
   * Ausente, segue o comportamento antigo (`cabecalho: "claro" | "acento"`).
   */
  corCabecalho?: string;
  /**
   * Cor dos links e da logo-texto no cabeçalho. Só é aplicada com `corCabecalho`
   * presente — caso contrário, o Navbar segue a rampa da marca.
   */
  corCabecalhoTexto?: string;
  /**
   * Quando true, remove o filete (border-b) dos realces em H1/H2/H3. Serve pra
   * leads com paleta minimalista onde qualquer traço extra pesa demais.
   */
  tituloSemSublinhado?: boolean;
  /**
   * Arredondamento das caixas do site (cards de serviço, de depoimento e o
   * painel da MenuPill). `suave` (default) mantém os 8px do template; `reto`
   * zera tudo, pra identidade de traço duro e editorial.
   *
   * São os dois únicos valores de propósito: o template não tem caixa em
   * formato pílula, e nenhuma identidade de arquitetura pede uma. Os controles
   * circulares (play do podcast, alça do comparador) não entram na regra.
   */
  arredondamento?: "reto" | "suave";
  /**
   * Densidade visual do Sobre + Manifesto. `normal` (default) mantém o layout
   * do template. `compacto` encolhe font-sizes, paddings e margins dessas duas
   * seções — via classe global `.densidade-compacto` — pra o texto lateral
   * caber em bloco menor quando a imagem lateral está em `contain` e não pode
   * gerar letterbox exagerado.
   */
  densidade?: "normal" | "compacto";
};

export type Conteudo = {
  slug: string;
  tema: Tema;
  marca: Marca;
  contato: Contato;
  site: Site;
  seo: Seo;
  hero: Hero;
  sobre: Sobre;
  manifesto: Manifesto;
  servicos: Servicos;
  banner: Banner;
  projetos: Projetos;
  /**
   * Prova social. **Obrigatória**: é a seção que o lead mais olha quando abre o
   * link, e um site sem ela parece portfólio, não oferta. Sem avaliação real,
   * as citações são escritas e vão anônimas (ver `Depoimentos.fonteReal`).
   */
  depoimentos: Depoimentos;
  /** Seção do podcast do lead. Some se ausente. */
  podcast?: Podcast;
  /**
   * Carrossel de vídeos verticais (Reels/TikTok) — vitrina do dia a dia do
   * lead. Renderiza entre Depoimentos e Áreas de Atuação. Some se ausente.
   */
  videosVerticais?: VideosVerticais;
  ctaFinal: CtaFinal;
  rodape: Rodape;
  /** Seção pós-rodapé com imagem larga + texto curto de fechamento. Some se ausente. */
  complementar?: Complementar;
  /** Intro de abertura com a logo. Some se ausente. */
  intro?: Intro;
  /** Menu pill inferior. Some se ausente (navbar segue como sempre). */
  menuPill?: MenuPill;
};
