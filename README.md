# Gessiana · Perfumaria & Beleza

[Visitar a loja](https://gessiana-perfumaria.auralbatch8.chatgpt.site) · [Ver a versão para celular](docs/gessiana-mobile.png) · [Consultar a auditoria](AUDITORIA.md)

Vitrine responsiva com 729 produtos de Natura, O Boticário, Eudora e O.U.i. O cliente pesquisa por marca, linha ou nota olfativa, escolhe as variações e monta a sacola. Ao finalizar, o site prepara uma mensagem para consultar preços e disponibilidade pelo WhatsApp.

[![Página inicial da Gessiana com a coleção Essencial Único e atalhos para as três marcas](docs/gessiana-desktop.png)](https://gessiana-perfumaria.auralbatch8.chatgpt.site)

## Experimente na loja

1. Pesquise por bergamota e filtre os resultados por marca.
2. Abra uma fragrância para conferir o volume e as notas olfativas.
3. Adicione itens à sacola e recarregue a página. A seleção fica salva no navegador.
4. Confira o pedido agrupado por marca. O cliente decide se envia a mensagem no WhatsApp.

## Como o projeto funciona

- **Next.js e React** geram páginas de produto com título e descrição próprios.
- **Framer Motion e GSAP** animam as transições da vitrine.
- **JSON e CSV** permitem atualizar o catálogo por lotes com validação antes da gravação.
- **Node.js e Playwright** verificam os dados e os fluxos de navegação em telas grandes e pequenas.

## Executar

Use Node.js 22 ou 24 e npm.

```sh
npm ci
npm run dev
```

O endereço local padrão é http://localhost:3000. Para publicar em um serviço com suporte a Next.js, use `npm run build` e `npm start`. Também é possível importar o repositório na Vercel. O WhatsApp comercial está em [config/store.js](config/store.js).

A compilação estática para Cloudflare Pages usa a variável de ambiente STATIC_EXPORT=1 com npm run build e gera o diretório out. A [conferência da O.U.i](OUI.md) registra as apresentações cadastradas.

## Gerenciar o catálogo

O arquivo [data/products.json](data/products.json) reúne os produtos. Cada `id` identifica uma ficha e permanece estável para preservar links e sacolas. O catálogo aceita novas categorias, subcategorias e linhas pelos campos `category`, `type` e `line`. A seleção editorial de categorias na página inicial fica em [components/content.js](components/content.js).

Cada registro inclui marca, nome, apresentação, descrição, características, variações, status, imagem e fonte oficial. Guarde fotos locais em `public/products`. Deixe `image` vazio para exibir “Imagem pendente”. O campo opcional `variantImages` relaciona cada variação à foto correspondente. Com esse campo ativo, variações sem foto própria exibem a indicação de pendência.

Use `consultar`, `disponível` ou `indisponível` no campo `status`. Marque a disponibilidade somente após confirmação. Um produto indisponível não pode ser adicionado pela vitrine.

## Importar JSON ou CSV

A importação combina registros pelo ID. Um ID novo cria uma ficha. Um ID existente aceita atualização parcial. O valor `remove` em `action` remove aquele registro. Em CSV, inclua cabeçalho e use o formato CSV com aspas duplas para campos que contêm vírgulas. As colunas `features` e `variants` aceitam listas JSON, e `variantImages` aceita um objeto JSON.

```sh
npm run import -- produtos.csv --check
npm run import -- produtos.csv
npm run import -- produtos.json
```

Exemplo de atualização em JSON:

```json
[
  {"id":"natbra-76424","status":"consultar"}
]
```

O importador valida o lote antes de substituir o arquivo e bloqueia importações simultâneas. Depois de editar, execute os testes, gere o relatório com `npm run report` e publique uma nova compilação.

## Fontes e pendências

As fichas contêm os endereços de origem de cada produto. O levantamento das linhas está em [data/collections-audit.json](data/collections-audit.json), e as fontes editoriais estão em [data/editorial-sources.json](data/editorial-sources.json). O relatório [CATALOGO.md](CATALOGO.md) identifica a cobertura por marca, as fotografias pendentes e os atributos a conferir.

A consulta pública permitiu cadastrar uma parte dos portfólios. A reconciliação integral depende da comparação com os catálogos vigentes de cada marca, incluindo conjuntos sazonais, refis, acessórios e cores. As imagens foram obtidas em canais das marcas. A autorização comercial aplicável à loja deve ser conferida antes da publicação.

## Verificar

```sh
npm test
npm run build
npm run test:browser
```

O teste de navegador usa o Microsoft Edge instalado e um servidor local em execução. Use `TEST_URL` para outro endereço e `BROWSER_CHANNEL` para outro canal Chromium instalado. A verificação do pedido inspeciona o destino e o texto do link. Nenhuma mensagem é enviada ao lojista.
