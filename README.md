# Formación Católica con José Valdir — site de cursos

Site estático (Astro + TypeScript) com quatro páginas de entrada, pensado para quem chega pelo celular a partir de vídeos do YouTube. Sem banco de dados, sem CMS, sem login. O pagamento acontece só na Hotmart.

## Rotas e quando usar cada uma

| Rota | Curso | Use em vídeos sobre… |
|---|---|---|
| `/` | Catálogo com os três cursos | reflexões gerais, vídeos que tocam vários temas, link do perfil do canal |
| `/temperamentos/` | Los 4 Temperamentos (código `tem`) | caráter, reações, convivência, virtudes, santos como modelo |
| `/demonologia-catolica/` | La Demonología Católica (código `dem`) | tentação, combate espiritual, exorcismo, relatos sobre o mal |
| `/caballeros-templarios/` | Los Caballeros Templarios (código `tpl`) | templários, Cruzadas, história da Igreja, mitos históricos |

## Comandos

Requer Node 22.12 ou superior.

```bash
npm install                 # instalação
npm run dev                 # prévia local com recarga (http://localhost:4321)
npm run build               # gera dist/ (também atualiza os derivados de imagem)
npm run preview             # serve o dist/ gerado
npm test                    # build + testes (lógica, HTML e navegador real)
npm run images              # mostra o que seria gerado pela API (não chama nada)
npm run images -- --confirmar                       # gera as imagens que faltam (máx. 4)
npm run images -- --confirmar --regenerar=templarios  # refaz um item
npm run links -- --dominio=https://SEU-DOMINIO --video=v023 --destino=dem
```

Os testes usam o Chrome instalado. Se não houver, rode `npx playwright install chromium` ou defina `CHROME_PATH`.

## Onde editar

- `src/config/site.ts` — marca (“Formación Católica con José Valdir”), autor, título e descrição da home, analytics.
- `src/data/courses.ts` — tudo de cada curso: textos, rota, link de pagamento, periodicidade (`billing`), FAQ, SEO e textos alternativos. Para um quarto curso, acrescente um objeto ao array e, se quiser imagem própria, uma cena em `scripts/image-prompts.mjs`. O layout não precisa ser duplicado.
- A periodicidade fica em `billing` por curso (hoje os três usam `ANUAL`).

## Imagens

- `images/source/` — os arquivos originais enviados (criados no ChatGPT), sem alteração.
- `images/originals/` — as versões usadas no site. A da página inicial recebeu fundo marfim no lugar da transparência. A da Demonología foi recortada para tirar a figura do demônio da composição.
- `images/fallback/*.svg` — ilustrações provisórias, usadas só se faltar algum original.
- `scripts/derive-images.mjs` roda sozinho antes de `dev`/`build`: mantém a proporção real de cada imagem, gera WebP só até o tamanho de origem (nunca amplia) e cria o JPEG 1200×630 das prévias sociais.

**Para trocar uma imagem:** salve o novo arquivo como `images/originals/<nome>.png` (ou `.webp`/`.jpg`) com um destes nomes: `portada`, `temperamentos`, `demonologia`, `templarios`. Depois rode `npm run build`. Se a cena mudar, atualize o texto alternativo (`altApi` em `src/data/courses.ts`; o da home fica em `src/pages/index.astro`) e o ponto focal (`focus`).

A rotina `npm run images -- --confirmar` (API da OpenAI) continua disponível. Ela só gera itens que ainda não existem em `images/originals/`.

## YouTube e medição

Gere os links de cada vídeo com o utilitário (fica fora da pasta pública):

```bash
npm run links -- --dominio=https://SEU-DOMINIO --video=v023 --destino=dem
```

Saída (um link para a descrição, outro para o comentário fixado):

```
https://SEU-DOMINIO/demonologia-catolica/?utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=descripcion
https://SEU-DOMINIO/demonologia-catolica/?utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=comentario_fijado
```

Use `--destino=inicio` para vídeos gerais e `--perfil --destino=inicio` para o link da bio do canal.

Como funciona:
- O site só aceita `utm_source`, `utm_medium`, `utm_campaign` e `utm_content`, com valores curtos (letras, números, `-`, `_`). Tudo o mais na URL de entrada é ignorado, inclusive `off`, `bid`, `_gl` e `sck`.
- As UTMs passam do catálogo para os cursos e entre cursos. Não há cookies.
- No clique para a Hotmart, o link parte sempre do destino fixo do curso (com o `off` original), recebe as UTMs e um `sck`: `yt_v023_fix_dem`, `yt_v023_desc_tem`, `yt_perfil_bio_tpl`. Visitas sem campanha não recebem `sck`.
- Sem JavaScript, os botões levam ao link de pagamento fixo.
- **A venda aprovada por vídeo é conferida na Hotmart**, filtrando por `sck`/UTM. O site não registra compras.
- Analytics opcional (GTM/GA4) está **desligado** em `src/config/site.ts`. Ligado, envia `course_view`, `select_course` e `checkout_click` (com curso e posição: `hero`, `barra`, `final`, `catalogo_N`). Sem dados pessoais e sem evento `purchase`.

## Publicação no Cloudflare Pages (plano grátis)

O site é 100% estático: no plano grátis, as requisições a arquivos estáticos não têm limite nem custo.

**Opção A — pelo Git (recomendado, publica a cada push)**
1. Suba o projeto para um repositório no GitHub ou GitLab. O `.gitignore` já exclui `.env`, `dist/` e `node_modules/`.
2. No painel da Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** e escolha o repositório.
3. Configuração de build:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Em **Environment variables**, só no ambiente **Production**:
   - `SITE_URL` = `https://seu-dominio` (ou `https://NOME-DO-PROJETO.pages.dev`, enquanto não houver domínio próprio)
   - `NODE_VERSION` = `22` (o arquivo `.node-version` já pede isso)

   Não defina `SITE_URL` em **Preview**: assim os links de prévia de cada branch saem com `noindex`.
5. **Save and Deploy**.
6. Domínio próprio: no projeto, **Custom domains → Set up a custom domain**. Depois atualize `SITE_URL` e refaça o deploy.

**Opção B — envio direto do seu computador, sem Git**
```bash
SITE_URL=https://seu-dominio npm run deploy:cloudflare
```
O comando faz o build e envia a pasta `dist/` com o Wrangler (`npx wrangler`). Na primeira vez, ele pede login na Cloudflare pelo navegador.

O que já está pronto para a Cloudflare:
- `public/_headers` com cache longo para fontes e arquivos do build, além de cabeçalhos de segurança.
- `404.html`, servido automaticamente nas rotas inexistentes.
- As rotas sem barra no final (`/temperamentos`) redirecionam para a versão com barra.

Não coloque a chave da OpenAI na Cloudflare: as imagens são preparadas localmente.

### Indexação

- Sem `SITE_URL`, o build é uma **prévia**: `noindex` em todas as páginas, `robots.txt` bloqueando tudo, sem canonical, sem `og:image` absoluta e sitemap vazio.
- Com `SITE_URL`, o build ativa `index, follow`, canonical absoluto sem parâmetros, Open Graph completo e `sitemap.xml` com as quatro rotas.
- Antes de divulgar, rode `SITE_URL=https://seu-dominio npm test`, abra `/robots.txt` e `/sitemap.xml` no domínio, valide uma página no Rich Results Test do Google e no depurador de compartilhamento do Facebook, e envie o sitemap no Google Search Console. Não há garantia de posição no Google.

## O que foi verificado (18/12/2026)

- Build sem erros, `astro check` sem erros e 173 verificações automáticas aprovadas: abertura direta e recarga das quatro rotas; larguras 360, 390, 768 e 1440 px sem rolagem horizontal; alvos de toque ≥ 44 px; texto ≥ 17 px no celular; primeiro curso visível em 390×844; título e botão antes da imagem no celular; barra inferior (aparece, some no final, não cobre o rodapé); FAQ; teclado; botão voltar; 404; sem JavaScript; `prefers-reduced-motion`; contraste AA dos pares usados; todos os destinos de CTA com e sem UTMs; tentativa de trocar `off` pela URL; ausência de chave da API.
- Medição de laboratório (Chrome, 390 px, CPU 4× mais lenta, rede ~1,6 Mbps): LCP de 0,6 a 0,7 s e CLS de 0 a 0,02. **Isso não é medição de campo.** As metas (LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms) precisam ser confirmadas com dados reais depois da publicação (PageSpeed Insights / Search Console; o Cloudflare Web Analytics gratuito também mostra esses dados). INP não foi medido.

## Pendências que dependem de você

- Domínio definitivo (`SITE_URL`) para ativar indexação, canonical e prévias sociais.
- Versões em alta resolução das imagens. As enviadas têm entre 449 e 680 px de largura e ficam um pouco suaves em telas de celular de alta densidade. Basta substituir os arquivos em `images/originals/` com os mesmos nomes.
- Revisar na Hotmart preço, moeda e condições de cada oferta.
- Se quiser medir cliques no site, criar o contêiner GTM e ligar `ANALYTICS` em `src/config/site.ts`.

## Fontes

Lora e Source Sans 3, ambas SIL Open Font License, servidas localmente em `public/fonts/` (licenças junto).

## Prévia em arquivo único

`node tools/build-preview.mjs` gera `preview/previa.html`, com as quatro páginas navegáveis por âncora, para revisão. O site real é a pasta `dist/`.
