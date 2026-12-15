# Nike Clone — Migração Mokky → Sanity (14/12/2026, America/Sao_Paulo)

## Evidências e limites

- Repositório: RodrigoRodrigues-Dev/nike-clone, main `9af6b2689f61deca9c39413dd1e6b060066f14c8`; 100 commits consultados, três deployments de produção da Vercel. O carregamento original em app.vue acontecia no cliente: `GET https://cf53ba9b308f2696.mokky.dev/products`, que retornou erro de conexão HTTP 503 do proxy. Não foi possível recuperar o dump Mokky.
- Imagens preservadas: Cloudinary `dbs7ev5az/Nike Clone/Products`, 16 grupos numerados 01–16, 361 assets. `cloudinary-asset-inventory.txt` registra ID público, versão e pasta observados na biblioteca; todas as URLs originais versionadas retornaram HTTP 200 image/* em HEAD. As 16 imagens principais retornaram HTTP 200 em GET e 12 foram comparadas visualmente com a captura do catálogo.
- Títulos, subtítulos, preços USD, rótulos/promos: captura `.github/assets/images/Preview Releases.png` commit original 2290af5 (25/12/2024). Os 12 cartões correspondem visualmente **na mesma ordem** aos grupos 01–12. A captura de detalhes mostra Jordan Air, tamanhos XS–4XL, exemplo White/Black style DM3182-100. Não atribuímos esse exemplar a outras variantes.
- Os grupos 13–16 (pulôver rosa, jaqueta preta, conjunto estampado camuflado e shorts azuis) preservam 66 mídias, mas faltam título e preço comprovados. Não estão no seed nem no snapshot ativo.
- Original de `productId`, códigos de estilo, descrições detalhadas, estoque, categorias de filtro e atribuição de gênero infantil não foi recuperado. Rodrigo autorizou dados demonstrativos identificados como reconstruídos, sem inventar preços. IDs estáveis derivados do número da pasta; tamanhos demonstrativos, categorias, cores visuais e agrupamentos de filtros reconstruídos. O texto da interface distingue demo e preços históricos. Campos de estilo/gênero infantil desconhecidos permanecem vazios.
- A quantidade de variações diverge em alguns grupos do antigo card: exibe o número de galerias realmente recuperadas (36 variantes em 12 produtos); não inventa imagens nem variantes. Em 02/01, imagens estavam todas na pasta thumbnail: a primeira por data é a miniatura conferida e as outras a galeria. O grupo 02 prioriza a variante correspondente à imagem do cartão. Não renomeia/move nenhum asset original.
- Os repositórios de versões antigas consultados não tinham o mesmo contrato nem o dump; não foram publicados arquivos privados.

## Operação

Sanity exclusivo `co43qwht` (organização Rodrigo Rodrigues) com datasets públicos `staging` e `production`, 2/2 dentro do Free. Tela de plano informa Growth Trial a US$0 e downgrade automático para Free; não contratar upgrades. Studio com workspaces `/staging` e `/production`, cada um ligado a seu dataset, importador limitado ao workspace e confirmação explícita para produção.

`python recovery/build-catalog.py` recria o snapshot a partir da evidência e IDs. `content-fallback/products.json` contém 12 registros, 36 variações e 295 referências de mídia; nomes/preços históricos, dados restantes explicitamente de demonstração. Os 66 assets de grupos pendentes permanecem no inventário. Fallback independe do CMS, mas usa mídia Cloudinary, não replica ~700 MB no GitHub.

Nuxt usa API própria `/api/products` via SSR, valida contrato e volta ao snapshot se Sanity falhar, estiver vazio, parcial ou incoerente. Vercel preview usa `staging` e production usa `production` por padrão; local usa snapshot (sobrescrevível por `NUXT_CONTENT_SOURCE`, `NUXT_SANITY_PROJECT_ID`, `NUXT_SANITY_DATASET`). O Pinia continua para filtros/busca/carrinho/favoritos. Detalhes consultam a URL e usam `?product=<id>` para títulos duplicados; a rota legada `/Releases/[name]` continua com a primeira correspondência determinística. A importação autenticada do Studio cria somente IDs ausentes na origem selecionada e validada. Preview X-Robots-Tag noindex.

Validação: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:http`; Studio separado `cd studio && npm ci && npm run typecheck && npm run build`. Rollback de conteúdo: fixar `NUXT_CONTENT_SOURCE=snapshot` e redeploy da versão migrada. Nenhum token no frontend/repositório. Não publicar produção até revisão da homologação e autorização de Rodrigo.

## Resultado de validação local

- 361/361 mídias HTTP 200 image/*; 16/16 principais GET. Schema/validação, 4 testes Node aprovados.
- Lint, typecheck Nuxt e Studio, build Nuxt e Studio passaram. Corrigido lockfile preexistente fora de sincronia, fonte regular com caminho inválido, Axios obsoleto, ícones locais filtrados (sem dependência da API de ícones). O build local alerta que o binário sharp não está disponível; produtos usam provider Cloudinary.
- Teste HTTP: SSR de 12 cartões, 12 URLs diretas, ausência em snapshot retorna 503. E2E Chromium 1440×900 e 390×844: busca, filtro de categoria (desktop), navegação, refresh, carrinho, favoritos, rota com nome duplicado; sem pageerror/overflow. O E2E isola mídia remota com placeholder de teste; as URLs reais são verificadas separadamente, e o preview deve ser testado no navegador. Analytics local registra warning de rota Vercel, não falha da aplicação. Cypress antigo necessitava ajustes por SSR; atualizado o setup que esperava uma chamada client-side; expectativas para Women/Boys/Girls devem ser revisadas quando registros pendentes forem recuperados.
