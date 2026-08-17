# Copy da demo, seção por seção

Guia de execução. **Antes dele, o `posicionamento.md`**: sem o brief fechado, o
que sai daqui é template preenchido.

> Regra que atravessa todas as seções: **nenhum travessão**. Vírgula,
> dois-pontos ou ponto final. O `montar.mjs` barra.

As seções estão na ordem da página. **Todas são obrigatórias**, menos as três
marcadas como opcionais no fim.

---

## Intro

Overlay na cor de acento, a logo revela da esquerda pra direita e o site entra.
Toca em toda visita. Não tem copy, só duas escolhas:

- **`logo`** — a versão que se sustenta no escuro, quase sempre a clara
  (`/lead/logo-branco.png`). Logo escura sobre overlay escuro some
- **`fundo`** — só preencher pra fugir do acento do tema, quando a logo brigar
- **`animacao`** — `revelar` (default) varre a logo na horizontal, gesto pensado
  pra wordmark. `simples` é um fade curto, pra marca de emblema fechado (selo,
  escudo, brasão), que fica estranha sendo varrida

Wordmark fina: conferir no print que ela não sumiu no meio da animação.

## MenuPill

A barra flutuante que assume a navegação depois que o scroll passa o hero.

- **`links`** — 4 a 6 âncoras da home, na ordem da página: `#sobre`,
  `#manifesto`, `#servicos`, `#projetos`, `#contato`. Rótulo de uma palavra
- **`secundarios`** — 2 a 4 links pequenos no painel: Instagram, WhatsApp,
  e-mail, telefone
- **`cta`** — o botão que fecha o painel. Sempre o WhatsApp
- **`marcaTexto`** — a marca em uma palavra, caixa alta, até ~6 letras
  (`LOFT`). A logo cheia não sobrevive a 24px de altura, por isso é texto
- **`trocaEm`** e **`escondeEm`** — `id` da seção onde a navbar vira pill
  (normalmente `sobre` ou `banner`) e onde a pill sai (normalmente `contato`,
  que já tem o botão principal)

## Hero

Duas linhas. `titulo` em cima, `destaque` embaixo (a segunda ganha respiro e
fecha a ideia).

Não é slogan de agência: é o que o trabalho dele entrega, em cinco palavras. Sai
do **posicionamento central** do brief.

O original do template é `DO PROJETO` / `À CHAVE.` porque a template original faz
projeto e obra. Se o lead só faz projeto, essa frase mente.

```
Só interiores, alto padrão     CADA AMBIENTE / NO SEU TEMPO.
Reforma residencial            A CASA QUE JÁ / EXISTE AÍ.
Comercial e clínicas           ESPAÇO QUE / TRABALHA POR VOCÊ.
Acolhimento, casa vivida       VIVEMOS O SEU LAR / COMO SE FOSSE NOSSO.
```

Curto, caixa alta, sem exclamação. Se precisou de vírgula pra caber, está longo.

**Duas imagens de fundo**, em crossfade: uma arquitetônica e uma de interiores.
Quem só faz interiores leva uma só, de interiores. `references/imagens.md` tem a
regra e o formato.

**O verbo que aparece aqui é o que amarra a página inteira** (o `posicionamento.md`
explica a escada). Escolher com isso em mente.

## Sobre

A seção que mais pesa: é onde o lead se reconhece ou não. Fala em **primeira
pessoa** sempre que for solo, e quase sempre também quando for escritório
pequeno: aproxima.

- **`olho`** — "Quem somos" pra escritório, "Quem faz" ou "Sobre" pra solo
- **`titulo`** — uma afirmação sobre o jeito dele trabalhar, com uma palavra
  sublinhada (`realce`). A palavra realçada carrega o sentido, não é qualquer uma
- **`paragrafos`** — 2 a 3. Primeiro quem é e o que faz; segundo pra quem e por
  quê; terceiro, se houver, como é trabalhar com ele. `**negrito**` em no máximo
  um termo por parágrafo (faculdade, registro, especialidade)
- **`credenciais`** e **`frentes`** — as duas linhas discretas embaixo. Só o
  confirmado
- **`equipe.pessoas`** — solo leva 1 item, com o retrato dele, e o template troca
  sozinho pro layout de retrato grande. `cargo` é a formação ou especialidade
  real; `foco` é o que essa pessoa faz no projeto, em uma frase

Nada de "apaixonado por transformar espaços". Todo mundo é, e o `montar.mjs`
barra. O que diferencia é concreto: atende obra em outra cidade, entrega render
antes de fechar, resolve aprovação em prefeitura.

Um exemplo do tom certo no título:

> Um arquiteto, e mais de 100 projetos vividos.

Note que ele não elogia ninguém: apresenta uma pessoa e um número.

### Métricas

**Três números, e são sempre estes três.** Decisão do usuário em 14/08/2026, e vale
pra toda demo: escolher métrica lead a lead fazia cada demo ter uma régua
diferente, e a terceira sempre saía fraca ("2 · presencial e remoto").

| Ordem | Campo | Rótulo | De onde sai o número |
|---|---|---|---|
| 1 | `numero`, `prefixo: "+"` | Projetos realizados | Bio do Instagram, site do lead, ou resposta do usuário |
| 2 | `numero`, `prefixo: "+"` | Anos de experiência | Resposta do usuário, "desde 20xx" na bio, data do primeiro post |
| 3 | `numero: 100`, `sufixo: "%"` | Satisfação dos clientes | Fixo |

```json
"metricas": [
  { "numero": 60,  "prefixo": "+", "rotulo": "Projetos realizados" },
  { "numero": 8,   "prefixo": "+", "rotulo": "Anos de experiência" },
  { "numero": 100, "sufixo": "%",  "rotulo": "Satisfação dos clientes" }
]
```

Os dois primeiros números são do lead e **têm que ser apuráveis**, com a fonte na
`pesquisa.json`. **Nunca arredondar pra cima nem chutar:** "+150 obras" num
arquiteto que fez 30 é o tipo de coisa que ele corrige na call, e aí a demo
inteira perde a credibilidade junto. Não achou nem no briefing nem na pesquisa,
perguntar no lote da Fase 1: são duas das cinco perguntas justamente por isso.

Ficam acima das credenciais e contam na tela quando a seção entra.

## Manifesto

O ponto de vista dele sobre o próprio ofício.

- **`titulo`** — uma opinião, não uma descrição. Tem que dar pra discordar
- **`paragrafo`** — nomear o medo real do cliente (o item 2 do brief) e dizer
  como ele resolve. Nomear o medo é o que faz o texto soar honesto
- **`pilares`** — exatamente 3, uma palavra cada, caixa alta, mais uma frase.
  São os três jeitos dele trabalhar, não três adjetivos bonitos

## Serviços

De 4 a 6 itens. **Só o que ele faz de verdade**, apurado nas legendas, no site e
no briefing. Um serviço a mais que ele não presta vira constrangimento na call.

Cada item: `index` (01, 02…), `icone`, `titulo` em caixa alta e `descricao` de
uma a duas frases dizendo **o que o cliente recebe**, não o que o arquiteto faz.

### Os ícones que existem

**Não são Material Symbols.** São onze SVGs desenhados à mão dentro do
`Services.tsx`, e **qualquer nome fora desta lista cai na casinha do fallback**,
sem erro nenhum no console. Foi assim que quatro dos seis cards da Studio Exemplo
saíram com o mesmo ícone.

| Nome | Desenho | Serve pra |
|---|---|---|
| `chair` | poltrona | Interiores, decoração, mobiliário |
| `architecture` | casa | Projeto residencial, arquitetônico |
| `carpenter` | armário com puxadores | Marcenaria e móveis sob medida |
| `storefront` | loja com toldo | Comercial, ponto de venda, clínica |
| `engineering` | capacete de obra | Acompanhamento e execução |
| `videocam` | câmera | Atendimento online, projeto a distância |
| `apartment` | prédio | Multifamiliar, incorporadora, condomínio |
| `autorenew` | setas em ciclo | Reforma, retrofit |
| `drywall` | montante e travessas | Gesso, forro, divisória |
| `lightbulb` | lâmpada | Luminotécnico, consultoria |
| `texture` | veios de pedra | Acabamento, revestimento, marmoraria |

Precisa de um que não existe? Ele entra no `Services.tsx` e passa a valer pra
todos os leads. **Nunca deixar cair no fallback em silêncio**: conferir o print
da seção de serviços card a card antes de mostrar a demo.

> Ruim: "Elaboramos projetos arquitetônicos completos."
> Bom: "Planta, cortes e detalhamento prontos pra obra começar sem dúvida no canteiro."

O título da seção fala com o cliente, não sobre a empresa:

> O QUE A GENTE FAZ POR VOCÊ.

- **`variante`** — sempre `"contorno"`. Card branco com conteúdo e bordas na cor
  da marca, e um brilho atravessando cada card quando a seção entra
- **`destaque`** — o `index` de um serviço vira card duplo. Serve pra hierarquia
  e pra fechar a última linha quando o total é ímpar

Ícone repetido entrega template. Escolher ícone a ícone, e conferir no print.

## Banner

A faixa sobre a foto larga. É o argumento mais forte dele, escrito grande.

- **`olho`** — "O que você ganha com [nome]"
- **`titulo`** — a virada de chave, com a última parte realçada. Responde "por
  que ele e não o outro?"
- **`paragrafo`** — o que está incluso e o cliente não vê de fora

## Projetos

- **`layout`** — sempre `"cinema"`. Faixa full-bleed, capas coladas borda a
  borda, título branco sobreposto, deslizando sozinha em loop. É o que faz o
  portfólio parecer portfólio, e não um carrossel de template
- **`titulo`** e **`verTodos`** — o rótulo do link, na voz dele
- **`direcao`** — `esquerda` (padrão). `direita` só quando as capas mais fortes
  estão no fim da lista
- **`itens`** — só quando o lead **tem portfólio publicado**. Substitui os 9
  projetos ilustrativos do template pelos reais dele, com capa, galeria, ficha
  técnica e a descrição que ele mesmo escreveu. É a seção que ele mais olha, e
  ver o próprio projeto ali muda a conversa. O rodapé tira "projetos" do aviso
  de demonstração sozinho. Sem portfólio publicado, deixar ausente

## Depoimentos

**Obrigatória.** Prova social é o que separa um site bonito de um site que
convence, e é a seção que o lead mais olha quando abre o link.

**Sempre sem nome.** Sem `nome`, sem `contexto`, sem `resumoNota`. A citação sai
sem assinatura nenhuma, e o layout já é feito pra isso. Vale mesmo quando existe
avaliação real: uma regra só, sem bifurcação no meio do fluxo, e zero chance de
forjar pessoa. O `montar.mjs` barra qualquer assinatura.

> A exceção existe e é explícita: `depoimentos.fonteReal: true` destrava nome,
> contexto e nota agregada, e **só pode ser ligada com avaliação pública
> verificável registrada na `pesquisa.json`**. Não é o caminho de uma demo nova.

De **3 a 5 itens**, curtos, sobre coisa concreta: prazo cumprido, obra
acompanhada, projeto entendido de primeira, dúvida respondida no domingo. Escritos
na voz de quem contratou, não na voz do arquiteto. Nada de "superou todas as
expectativas".

Achou avaliação real na pesquisa? Ela continua servindo: é a melhor matéria-prima
pro que você vai escrever, porque traz o vocabulário de quem contratou de verdade.

- **`layout`** — sempre `"minimal"`. Uma citação por vez, tipografia grande, sem
  caixa nem seta
- **`olho`** — livre, na voz do lead
- **`titulo`** — **fixo**: `QUEM JÁ VIVEU ESSA ENTREGA.`, ou uma variação muito
  próxima disso. Decisão do usuário, e vale pra toda demo

  Este é o único título da página que **não** sai do vocabulário do lead. A
  frase funciona porque a seção inteira é de prova social: "viveu" fala do
  cliente que já passou pelo processo, não do arquiteto, e serve igual pra quem
  faz reforma, interiores ou comercial. Variações que valem: `QUEM JÁ VIVEU
  ESSA ENTREGA.`, `QUEM JÁ VIVEU O PROCESSO.`, `QUEM JÁ PASSOU POR ISSO.` O
  realce fica na última parte.

  > **A escada do `posicionamento.md` continua valendo nas outras seções.** O
  > verbo do lead amarra Hero, Sobre e Manifesto. Os Depoimentos são a âncora
  > fixa no fim, e não precisam fechar o fio.

> Quando a demo virar site de cliente de verdade, os depoimentos escritos **têm
> que ser trocados por reais** antes de tirar o `noindex`. Na demo eles são
> vitrine com aviso no rodapé; num site publicado seriam review falsa.

## CTA final

- **`titulo`** — o convite, com a última palavra realçada
- **`paragrafo`** — tirar o peso do primeiro contato. Dizer o que acontece
  quando a pessoa chama
- **`botao`** — verbo direto. "Falar com [primeiro nome]", "Chamar no WhatsApp"
- **`fundo`** — `marca`, `acento` ou `claro`. É uma das três seções de contraste

A divisória de ponta a ponta entre esta seção e o rodapé é fixa no template. Não
tem campo e não sai.

## Rodapé

- **`links`**, **`copyright`** (sem o ano, o componente carimba), **`redes`**
- **`fundo`** — `escuro` fecha a página em bloco de cor. É a terceira seção de
  contraste

## SEO

Uma entrada por rota (`/`, `/sobre`, `/manifesto`, `/servicos`, `/contato`,
`/projetos`).

- `title` até ~60 caracteres, sempre com nome + especialidade + cidade
- `description` até ~155, frase corrida, sem lista de palavra-chave

Mesmo com `noindex`, escrever direito: é o que aparece no card quando o lead
manda o link pro sócio no WhatsApp. Esse card é parte da demo.

---

## As três opcionais

Só entram com material real. Nenhuma delas faz falta quando não há.

- **`podcast`** — só se o lead tiver podcast, canal ou série de vídeos de
  verdade. `youtubeId` é só o ID (`65LMaqXUbh4`), não a URL
- **`videosVerticais`** — carrossel de Reels. 3 a 6 vídeos
- **`complementar`** — imagem larga com uma frase de fechamento, depois do rodapé

---

## Antes de fechar

- [ ] O brief do `posicionamento.md` está no topo do `copy.md`
- [ ] O verbo do Hero volta no Sobre e fecha nos Depoimentos
- [ ] Nenhum travessão em lugar nenhum
- [ ] Nenhum dado sobre o negócio dele que não veio da pesquisa ou do usuário
- [ ] As 3 métricas do Sobre saem de número apurável, com a fonte registrada
- [ ] Depoimentos: 3 a 5, todos sem nome, sem contexto e sem nota
- [ ] Título dos Depoimentos é "QUEM JÁ VIVEU ESSA ENTREGA." ou variação próxima
- [ ] Os seis ícones de serviço são todos diferentes no print, nenhum caiu no fallback
- [ ] `corBotao` e `corBotaoTexto`, se existirem, passam em AA (o `montar` mede)
- [ ] Nenhuma promessa de resultado
- [ ] Todo serviço listado é serviço que ele presta
- [ ] Projetos em `cinema`, serviços em `contorno`, depoimentos em `minimal`
- [ ] Podcast, vídeos verticais e complementar só existem com material real
- [ ] Nome, cidade e contato conferidos com a pesquisa
- [ ] Nenhuma frase que caberia no site de outro arquiteto
