---
name: arquitetura-demo-skill
description: Cria sites demo completos para escritórios de arquitetura e design de interiores usando o template editorial incluído na própria skill. Use quando o usuário pedir uma demo, landing page ou portfólio para arquiteto, designer de interiores ou studio, especialmente a partir de Instagram, identidade visual, logo, imagens e informações de contato.
---

# Demo de arquitetura

Criar uma demonstração personalizada com o template em `assets/template/`. Não editar nem depender de arquivos externos à skill para obter o layout.

## Preparar o workspace

1. Localizar a raiz desta skill.
2. Se o workspace ainda não contiver `demos/app`, executar:

   ```powershell
   node <skill>/scripts/iniciar-demo.mjs <workspace>
   ```

3. Instalar as dependências somente após autorização para acesso à rede:

   ```powershell
   npm --prefix demos/app install
   ```

4. Nunca trabalhar dentro de `assets/template/`. Ele é a origem imutável para novos workspaces.

## Pesquisar o lead

Usar apenas informações fornecidas pelo usuário ou publicamente verificáveis. Preferir perfil oficial, site oficial e portfólio oficial. Registrar fontes e separar claramente fatos confirmados de inferências.

Não inventar formação, equipe, métricas, localização, depoimentos ou projetos reais. Depoimentos demonstrativos devem permanecer anônimos. Imagens ilustrativas devem receber aviso explícito.

Ler [references/posicionamento.md](references/posicionamento.md) antes de escrever a proposta de valor e [references/copy.md](references/copy.md) antes de escrever as seções.

## Definir a identidade

Extrair cores, tipografia, geometria e contraste dos materiais entregues pelo usuário. Registrar cada decisão em `demos/leads/<slug>/identidade.md` com sua origem.

Ler [references/identidade.md](references/identidade.md). Não adicionar uma cor ou fonte apenas porque parece combinar.

## Preparar imagens

Ler [references/imagens.md](references/imagens.md). Esta skill não possui banco fotográfico.

Usar, nesta ordem:

1. Arquivos fornecidos pelo usuário.
2. Portfólio oficial com autorização de uso.
3. Geração de imagem disponível no ambiente.
4. SVGs neutros somente durante a montagem.

Não entregar nem publicar uma demo que ainda use os SVGs de exemplo do template.

## Criar o lead

1. Copiar `demos/leads/exemplo` para `demos/leads/<slug>`.
2. Substituir integralmente o conteúdo fictício do `lead.json`.
3. Colocar os arquivos do lead em `demos/leads/<slug>/assets/`.
4. Seguir `demos/app/src/conteudo/tipos.ts` como schema definitivo.
5. Manter `site.noindex: true` enquanto for demonstração.
6. Usar caminhos `/lead/<arquivo>` para os assets do lead.

Nunca editar `demos/app/src/conteudo/ativo.json` diretamente.

## Montar e validar

Executar:

```powershell
node demos/scripts/montar.mjs <slug>
npm --prefix demos/app run lint
npm --prefix demos/app run build
npm --prefix demos/app run dev -- --host 127.0.0.1 --port 5173
node demos/scripts/conferir.mjs <slug> http://127.0.0.1:5173
```

Revisar os prints de desktop e celular. Corrigir conteúdo, contraste, imagens quebradas, overflow horizontal e seções ausentes antes de mostrar ao usuário.

## Publicar

Publicar somente após aprovação explícita do usuário. Confirmar que a CLI da Vercel está autenticada na conta correta e executar:

```powershell
node demos/scripts/publicar.mjs <slug>
```

Serviços pagos, scraping, downloads e publicação externa exigem as ferramentas e credenciais do próprio usuário. Nunca gravar segredos na skill, no `lead.json` ou no repositório.

## Limites

- Não incluir dados de outros clientes.
- Não reutilizar retratos, logos ou projetos entre leads.
- Não remover o aviso de imagens ilustrativas quando a galeria não for real.
- Não alterar o template compartilhado para resolver uma exceção de um único lead; usar `overrides.css` dentro da pasta do lead.
- Não publicar antes da revisão local.
