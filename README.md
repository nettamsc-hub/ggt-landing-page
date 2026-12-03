# GGT Transformação Empresarial

Site institucional em React, TanStack Start, TypeScript e Tailwind CSS. A etapa 01 prepara a execução local no Cloudflare Workers com o plugin oficial do Vite e workerd. Não houve deploy, criação de recursos remotos ou migração do banco.

## Desenvolvimento local

Use Node.js 22.14 ou superior e npm. O `package-lock.json` é o lockfile oficial; os arquivos Bun preexistentes foram preservados, mas não devem orientar novas instalações.

```sh
npm ci
# Apenas em um checkout novo, sem .env local:
cp .env.example .env
# Substitua os exemplos conforme necessário. Nunca sobrescreva seu .env existente.
npm run cf-typegen
npm run dev
```

O Vite usa a porta 8080 por padrão e informa outra porta se ela estiver ocupada. A aplicação SSR roda no runtime local Workers, também durante desenvolvimento. Não é necessário login na Cloudflare para este fluxo.

Para testar o artefato de produção, sem publicar:

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 8787
```

Os resultados ficam em `dist/client` (assets) e `dist/server` (Worker e configuração gerada). `vite preview` utiliza workerd via plugin Cloudflare. Não há script de deploy nesta etapa.

## Ambiente e segurança

- `.env`, `.env.*`, `.dev.vars`, `.dev.vars.*` e arquivos `*.secrets*` são locais e ignorados pelo Git. Somente `.env.example` é versionado.
- O `.env` anteriormente versionado foi retirado do índice, preservando o arquivo local. O histórico Git não foi reescrito, portanto versões anteriores continuam contendo seus valores.
- A inspeção do `.env` encontrou identificadores, URLs e chaves **publishable** do Supabase. Não foi identificada chave privada ou administrativa nesse arquivo, nem necessidade obrigatória de rotação dessas chaves públicas. Elas não substituem políticas RLS adequadas.
- Nunca inclua credenciais privadas em variáveis `VITE_*`: seus valores entram no JavaScript público durante o build. O exemplo contém somente valores ilustrativos.
- Use `.env` **ou** `.dev.vars` para variáveis do runtime local. Se existir `.dev.vars`, o Wrangler ignora `.env` para essas variáveis. O Vite continua usando `.env` para as substituições públicas `VITE_*`.
- O plugin pode gerar `dist/server/.dev.vars` para o preview. Esse arquivo contém configuração local, fica no diretório ignorado e não deve ser compartilhado nem versionado.
- `cf-typegen` usa `.env.example` e `--strict-vars false`, gerando `worker-configuration.d.ts` sem depender de valores privados. Execute-o novamente ao alterar o Wrangler ou os nomes do exemplo.

| Variável                                             | Uso                                                                                                                         |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`                                      | Domínio público no build para canonical, Open Graph e JSON-LD. Sem valor, os metadados dependentes do domínio são omitidos. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Configuração pública da integração Supabase existente.                                                                      |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`           | Configuração do endpoint de contato e da autenticação existentes no servidor.                                               |
| `SUPABASE_SERVICE_ROLE_KEY`                          | Somente operações administrativas existentes, se utilizadas; opcional e nunca pública.                                      |
| `DATABASE_URL`                                       | Migrações PostgreSQL existentes com Drizzle; dispensável para renderizar as páginas públicas.                               |
| `SUPABASE_PROJECT_ID`, `VITE_SUPABASE_PROJECT_ID`    | Identificadores legados do projeto Supabase.                                                                                |

## Decisões de infraestrutura

- `@cloudflare/vite-plugin@1.72.0` substitui Nitro; `wrangler@4.171.0` é uma dependência de desenvolvimento. O plugin aceita o Vite 8.1.5 existente. React, TanStack, Drizzle e o driver PostgreSQL foram mantidos.
- `wrangler.jsonc` aponta para `src/server.ts`, com data de compatibilidade `2026-12-03`. Nessa data, as APIs Node necessárias já são habilitadas por padrão; não há flags redundantes.
- O entrypoint chama o handler TanStack com o `Request`. O objeto `env` do Workers não é repassado como segundo argumento, pois esse argumento é reservado às opções do TanStack.
- O tratamento de erros não altera mais `console.error`, não registra listeners globais e não guarda o último erro entre requisições. O erro da requisição é registrado diretamente; as respostas de falha não revelam seus detalhes. APIs recebem JSON, páginas HTML preservam a página de erro existente, redirecionamentos são respeitados e HEAD não recebe corpo.
- Nitro e suas dependências exclusivas deixam a árvore npm. `h3-v2` permanece como dependência interna do próprio TanStack; o código da aplicação não depende mais da identificação do corpo de erro do h3.
- D1, Resend e Turnstile não foram configurados. Não há bindings remotos, funcionalidades pagas ou serviços novos nesta etapa. Drizzle permanece configurado para PostgreSQL.

Referências: [TanStack Start no Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/), [compatibilidade Node](https://developers.cloudflare.com/workers/configuration/compatibility-flags/#nodejs-compatibility-flag) e [variáveis locais](https://developers.cloudflare.com/workers/local-development/environment-variables/).

## Arquivos desta etapa

- Segurança: `.gitignore`, `.env.example`; `.env` removido apenas do índice Git, mantendo o arquivo local.
- Dependências e ferramentas: `package.json`, `package-lock.json`, `eslint.config.js`.
- Workers: `vite.config.ts`, `wrangler.jsonc`, `tsconfig.json`, `worker-configuration.d.ts`.
- Erros e entrypoint: `src/server.ts`, `src/start.ts`, `src/lib/error-capture.ts`, `src/lib/error-response.ts`.
- API: `src/routes/api/public/contact.ts`, somente para métodos não suportados retornarem 405.
- Validação: `src/test/setup.ts`, `src/test/worker-entry.test.ts`, `scripts/check-local.mjs`.
- Documentação: `README.md`, `AGENTS.md`.
- Somente formatação para resolver erros anteriores do ESLint: `src/components/content-cards.tsx`, `src/components/site.tsx`, `src/integrations/supabase/auth-middleware.ts`, `src/integrations/supabase/client.server.ts`, `src/integrations/supabase/client.ts`, `src/integrations/supabase/types.ts`, `src/lib/seo.ts`, `src/routes/quem-somos.tsx`, `src/routes/solucoes.tsx`.

As demais alterações que já estavam no workspace foram preservadas. Em particular, esta etapa não editou os arquivos Bun, o schema/migrações Drizzle, o conteúdo editorial ou os estilos do site.

## Validação

```sh
npm run typecheck
npm run lint
npm test
npm run build
# Em outro terminal, após iniciar dev ou preview; ajuste a porta informada:
node scripts/check-local.mjs http://127.0.0.1:8080
# Para também conferir canonical, og:url e JSON-LD, informe o VITE_SITE_URL usado no build/dev:
node scripts/check-local.mjs http://127.0.0.1:8080 https://www.example.com
```

Resultado da execução desta etapa:

| Verificação                               | Resultado                                                                                                                                                                                |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install` e instalação limpa `npm ci` | Aprovadas; lockfile npm atualizado.                                                                                                                                                      |
| Tipos Workers e `npm run typecheck`       | Aprovados.                                                                                                                                                                               |
| ESLint                                    | Sem erros; 7 avisos preexistentes de Fast Refresh. Erros anteriores de Prettier foram corrigidos apenas com formatação.                                                                  |
| Vitest                                    | 5 testes aprovados: roteamento e regressões do entrypoint, incluindo erros simultâneos.                                                                                                  |
| Build                                     | Aprovado com saída Worker e assets em `dist`.                                                                                                                                            |
| Workers local: dev e preview              | Aprovados via HTTP em workerd.                                                                                                                                                           |
| Páginas públicas e SSR                    | `/`, `/quem-somos`, `/solucoes`, `/perspectivas`, `/contato`: status 200, HTML com conteúdo, idioma e metadados. Rota desconhecida: 404.                                                 |
| Assets                                    | 10 referências verificadas no dev e 14 no preview, incluindo CSS, módulos JavaScript, imagens e favicon.                                                                                 |
| SEO                                       | Títulos, descrições e Open Graph nas cinco rotas; canonical, og:url e JSON-LD validados no dev com domínio ilustrativo. Serviços estruturados correspondem aos seis serviços editoriais. |
| API de contato                            | Métodos não suportados: 405 com `Allow: POST`; JSON malformado e campos inválidos: 400 em JSON. Nenhuma mensagem foi gravada nos testes HTTP.                                            |
| Navegação                                 | Rotas e links internos verificados por HTTP; navegação após hidratação, interação e inspeção visual não foram verificadas em navegador nesta sessão.                                     |

## Limitações e pendências

O formulário existente faz POST em `/api/public/contact`, que grava no Supabase. A documentação anterior o descrevia como preparação no navegador; essa descrição não correspondia ao código presente no workspace. O formulário e seu conteúdo foram preservados. A resposta de sucesso desse endpoint confirma apenas uma gravação no banco, sem serviço de entrega de e-mail. A mensagem atual de sucesso na interface precisa ser reconciliada com essa distinção quando o fluxo de contato for revisado.

A persistência real do contato não foi validada: depende de `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, tabela `contact_submissions`, acesso ao backend e permissões RLS. As validações HTTP usaram apenas pedidos que não escrevem no banco. D1, Resend e Turnstile ficam fora desta etapa. O limitador em memória existente é local a cada isolate e não constitui proteção distribuída.

`npm audit` reportou **18 vulnerabilidades: 11 moderadas, 6 altas e 1 crítica**. A crítica envolve `cross-spawn`; os grupos altos envolvem Vite, Zod e a cadeia de desenvolvimento Cloudflare/Miniflare/ws/Wrangler. Não foi executado `npm audit fix --force`: a resolução sugerida inclui alterações de versões principais e até downgrade do adaptador. Essa atualização de segurança permanece pendente e exige uma avaliação de compatibilidade própria.

O npm também avisou sobre scripts de instalação ainda não aprovados e dependências obsoletas. Mesmo assim, a instalação limpa, os binários nativos necessários, o build e a execução workerd foram verificados. No ambiente desta sessão, a geração de tipos e os servidores locais precisaram de permissão para abrir portas; o Miniflare usou dados `Request.cf` ilustrativos quando a consulta de metadados de rede expirou.
