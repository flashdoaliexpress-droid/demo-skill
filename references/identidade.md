# Identidade visual: extrair, nunca inventar

O usuário manda uma imagem da identidade do lead (manual de marca, print do
Instagram, arte do perfil). Dela sai **tudo** que vira o `tema` do `lead.json`.

A regra que atravessa este arquivo:

> **Nenhuma cor entra no `lead.json` sem origem.** Ou foi lida da imagem, ou o
> usuário falou, ou é o default do template. "Combinou com o trabalho dele" não é
> origem.

O registro de cada decisão vai em `demos/leads/<slug>/identidade.md`, com o valor
e de onde veio. Quando a call acontecer e o lead perguntar por que o site é
daquela cor, a resposta existe.

---

## Sem imagem de identidade

Perguntar as cores no lote da Fase 1, junto com o resto do briefing. Duas
perguntas resolvem:

1. **Cor principal da marca** (a do logo, do feed, do material)
2. **Cor dos blocos escuros** — Serviços, CTA final e rodapé. Quase sempre é um
   preto ou grafite específico, não o preto puro

Sem resposta, o caminho é a logo: amostrar a cor dominante e **declarar isso como
suposição no plano**, pra o usuário corrigir antes de virar site.

---

## O que extrair, em ordem

### 1. Cores

Ler os hex exatos da imagem e atribuir papel a cada um. São quatro papéis, e
nem toda identidade preenche os quatro.

| Papel | Campo | O que é |
|---|---|---|
| Marca | `tema.corBase` | A cor da marca. Gera a rampa inteira (~50 tokens) |
| Acento | `tema.corAcento` | Segunda cor, quando existe. Filete, dot, cargo do time |
| Detalhe | `tema.corDetalhe` | Hex cru do detalhe fino, sem passar pelo escurecimento de AA |
| Bloco | `tema.corBloco` | Fundo de Serviços, CTA final e rodapé escuro |

**`corDetalhe` é o campo do tom vivo.** Dourado brilhante, verde-limão, rosa
claro: o gerador escureceria até virar mostarda ou musgo pra passar em AA. Com
`corDetalhe` + `detalhes: "vivo"`, o hex vale como está e a marca tem uma cor só
no site inteiro.

**`corBloco` é o único fundo grande que não passa por correção automática.** O
`montar.mjs` mede o contraste do branco sobre ele e **falha a montagem** se ficar
abaixo de 4,5:1, porque um `corBloco` claro deixa três seções ilegíveis de uma
vez.

Cabeçalho, quando a identidade pede uma barra que não é branca:

- `tema.corCabecalho` — hex do fundo da barra depois do scroll
- `tema.corCabecalhoTexto` — links e logo-texto. Só é lido com `corCabecalho`
  presente

### 2. Tipografia

Identificar a família de título e a de corpo na imagem. Depois, escolher o
provedor:

| Situação | `fonteProvedor` | Como fica |
|---|---|---|
| Está no Google Fonts | `google` (default) | Nome exato da família, senão não carrega |
| É da Fontshare (Satoshi, Clash Display, Cabinet Grotesk) | `fontshare` | Idem |
| O usuário mandou o arquivo | `local` | `arquivoTitulo: "/lead/nome.ttf"`, arquivo em `assets/` |

**Fonte fora do Google e sem arquivo: usar a equivalente mais próxima, seguir o
fluxo, e dizer no plano qual foi trocada e por quê.** Não travar esperando o
arquivo. Se a fonte for a assinatura da marca (uma display muito característica,
tipo a Anurati da o studio), pedir o arquivo junto no plano, mas seguir com a
equivalente enquanto isso.

Equivalências que costumam funcionar:

| Fonte da identidade | Equivalente | Provedor |
|---|---|---|
| Futura, Avenir, Century Gothic | `Jost` | google |
| Helvetica Neue, Neue Haas | `Inter` | google |
| Didot, Bodoni | `Bodoni Moda` | google |
| Garamond, Sabon | `Cormorant Garamond` | google |
| Gotham, Proxima Nova | `Montserrat` | google |
| Circular, Poppins geométrica | `Poppins` | google |
| Champagne & Limousines | `Jost` (peso 300) | google |
| Canela, Ogg | `Fraunces` | google |

Campos de apoio, quando a display escolhida não aguenta corpo pequeno:

- `fonteApoio` — família que assume os títulos pequenos (card de serviço). Fonte
  de display fina é linda em 40px e some em 16px
- `pesosTitulo` — só quando a família não tem 500/600/700. Pedir um peso
  inexistente derruba a folha inteira e o site cai pra fonte de sistema
- `fonteDecorativa` + `arquivoDecorativa` — display usada só nos fragmentos com
  `realceDecorativo: true`

### 3. Arredondamento

`tema.arredondamento`, dois valores:

- **`reto`** — identidade de traço duro, editorial, tipografia em caixa alta com
  tracking largo, formas quadradas no material
- **`suave`** (default) — 8px nas caixas. O padrão do template

Não existe terceiro valor de propósito. **Nenhuma identidade de arquitetura pede
caixa em formato pílula**, e o template não tem essa forma. Se a identidade do
lead for muito arredondada, `suave` já é o teto.

### 4. Modo

`tema.modo: "dark"` quando a identidade é papel preto: revista de arquitetura,
boutique, alto padrão sóbrio, feed inteiro em fundo escuro. No dark o CTA vira
branco com texto preto.

Na dúvida, `light`. Um site claro com bloco escuro nos contrastes atende quase
toda identidade; um site dark inteiro é uma decisão forte e precisa de sinal
forte na identidade.

### 5. Estilo dos títulos

- **`tituloSemSublinhado: true`** — a identidade é minimalista e qualquer traço
  extra pesa. O template sublinha uma palavra de cada H2 por padrão
- **`detalhes: "vivo"`** — a marca tem uma cor só no site inteiro, clara e
  escura. Combina com `corDetalhe`
- **`densidade: "compacto"`** — só quando a imagem lateral está em `contain` e o
  texto ao lado precisa caber num bloco mais baixo

---

## As seções de contraste

Serviços, CTA final e rodapé são onde a cor aparece em bloco inteiro. São elas
que fazem o site parecer do lead mesmo quando as fotos são do banco.

```json
"tema":     { "corBloco": "#1C1C1C" },
"ctaFinal": { "fundo": "marca" },
"rodape":   { "fundo": "escuro" }
```

`ctaFinal.fundo` aceita `marca` (tom escuro da rampa), `acento` (a cor de acento)
e `claro` (fundo do site, com texto escuro e botão cheio). `corBloco`, quando
presente, vence os três.

A divisória de ponta a ponta entre o CTA final e o rodapé é fixa no template, não
tem campo. A cor dela acompanha o fundo do CTA sozinha.

---

## Logo

O cabeçalho e o rodapé sempre pedem uma marca. **Nunca deixar em texto.**

**Tem logo usável** (foto de perfil, marca d'água nos posts, site): salvar como
`assets/logo.png`. Se houver versão clara pro hero, `assets/logo-branco.png`. Só
tem a escura monocromática? `marca.logoClaraInverter: true` converte no CSS, sem
arte extra.

**Não tem, ou a que existe é ilegível:** criar uma nova em **SVG**, nas duas
versões (`logo.svg` e `logo-branco.svg`). Receita que funciona: emblema
geométrico simples (arco, portal, traço de fachada, monograma) + o nome em serifa
+ uma linha fina com a especialidade em caixa alta. O `viewBox` tem que ser largo
o bastante pra wordmark inteira caber sem cortar.

A cor do traço sai da `corBase`. O `conferir.mjs` mede se a logo cabe dentro do
cabeçalho e falha quando estoura, que é o defeito mais comum das logos criadas do
zero.

Na `menuPill`, a logo cheia não sobrevive a 24px de altura: usar `marcaTexto` com
a marca em uma palavra, caixa alta, até ~6 letras.

---

## Registrar em `identidade.md`

Uma linha por decisão, com a origem. Assim:

```markdown
# Identidade — Studio Exemplo

| Decisão | Valor | Origem |
|---|---|---|
| corBase | #1B1917 | Extraída da imagem (fundo do manual) |
| corDetalhe | #A8754F | Extraída da imagem (cobre da paleta) |
| corBloco | #1B1917 | Mesma da corBase, escolha: paleta só tem dois tons |
| corCabecalho | #F4F1EA | Extraída da imagem (off-white de fundo) |
| fonteTitulo | Futura Light | Identificada na imagem, arquivo enviado pelo usuário |
| fonteCorpo | Montserrat | Escolha: a imagem não mostrava fonte de corpo |
| arredondamento | reto | Escolha: material todo em caixa alta e formas retas |
| modo | light | Extraída da imagem (fundo claro) |
```

Três origens possíveis, e só três: **extraída**, **informada pelo usuário**,
**escolha** (com o motivo em uma linha). Se aparecer uma quarta, é invenção.
