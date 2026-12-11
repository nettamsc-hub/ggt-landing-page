# GGT Transformação Empresarial

Site institucional em React, TanStack Start, TypeScript e Tailwind CSS, executado no Cloudflare Workers com o plugin oficial do Vite. A etapa 02 substitui a persistência de contatos Supabase por Cloudflare D1 e Drizzle ORM. Nenhum recurso remoto foi criado, migrado ou excluído nesta etapa.

## Project Management & Coordination

**Project Manager:** [nettamsc-hub](https://github.com/nettamsc-hub)

Responsável pela gestão e acompanhamento do projeto, contribuindo para a organização, planejamento e coordenação das atividades.

**Atuação em gestão de projetos:**
- Planejamento e organização das atividades do projeto.
- Acompanhamento do desenvolvimento e das entregas.
- Organização e acompanhamento de tarefas.
- Alinhamento de objetivos e requisitos do projeto.
- Monitoramento do andamento das atividades.
- Apoio à coordenação e integração das etapas de desenvolvimento.

## Desenvolvimento local

Use Node.js 22.14 ou superior e npm. `package-lock.json` é o lockfile oficial; os arquivos Bun legados estão preservados.

```sh
npm ci
# Somente em um checkout novo: não sobrescreva um .env existente.
cp .env.example .env
npm run cf-typegen
npm run db:migrate:local
npm run dev
```

`dev` usa a porta 8080, ou outra livre informada no terminal. SSR e bindings rodam em workerd local. D1 não exige credenciais nem login no Wrangler para desenvolvimento. O estado SQLite local fica em `.wrangler/state/v3/d1`, ignorado pelo Git. A migração local não importa nem altera dados do Supabase.

Para validar o artefato de produção localmente:

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 8787
# Em outro terminal, ajuste a porta para aquela informada pelo preview:
node scripts/check-local.mjs http://127.0.0.1:8787
# Grava dois contatos sintéticos exclusivamente em localhost:
node scripts/check-contact-d1.mjs http://127.0.0.1:8787
```

Antes de aplicar a migração em um D1 local vazio, `node scripts/check-contact-d1.mjs http://127.0.0.1:8787 --expect-unavailable` confirma o erro JSON 500 sem tabela. Não remova tabelas existentes para repetir esse teste. Os testes unitários também simulam rejeição do banco sem alterar dados.

## Configuração e ambiente

`wrangler.jsonc` preserva o entrypoint `src/server.ts`, a data de compatibilidade `2026-12-03`, `workers_dev: true` e `preview_urls: false`. O binding `DB` aponta para `ggt-empresarial-db` (`3836aa04-fd09-4cc3-9760-226cab276860`), com migrações em `drizzle/migrations/sqlite`. Sem `remote: true`, desenvolvimento e preview usam o banco local.

`npm run cf-typegen` regenera `worker-configuration.d.ts` usando `.env.example`, sem precisar ler segredos. Execute novamente após alterar bindings ou configuração. O módulo `src/lib/db.server.ts`, marcado com `@tanstack/react-start/server-only`, acessa `env.DB` dentro da requisição e utiliza `drizzle-orm/d1`. O endpoint importa esse módulo somente no handler do servidor. Nenhum cliente de banco compartilhado ou estado global de erros foi introduzido.

A única variável ilustrativa é `VITE_SITE_URL`, o domínio público usado no build para canonical, Open Graph e JSON-LD. Somente valores públicos podem usar `VITE_`. D1 utiliza um binding, sem `DATABASE_URL` nem variáveis Supabase.

`.env`, `.env.*`, `.dev.vars` e equivalentes continuam ignorados; somente `.env.example` é versionado. Os arquivos locais preexistentes foram preservados, inclusive valores legados. Variáveis Supabase eventualmente presentes neles ou nos secrets do GitHub/Cloudflare não têm consumidores no código e podem ser removidas pelos responsáveis. Não compartilhe nem versione `dist/server/.dev.vars`, que pode ser gerado pelo plugin. Nenhuma credencial remota foi lida ou necessária para esta migração local.

## Schema e migrações

`drizzle/schema.ts` é a fonte do schema. `drizzle.config.ts` usa `dialect: "sqlite"` apenas para gerar SQL; não configura acesso remoto. `npm run db:generate` gera novas migrações. `npm run db:migrate:local` aplica somente com `--local`.

O banco Supabase original nunca foi utilizado e não contém dados a migrar. As migrações PostgreSQL antigas, incluindo journal e snapshot, foram removidas. O projeto inicia um novo histórico exclusivamente SQLite em `drizzle/migrations/sqlite`, para um D1 vazio. Não há retrocompatibilidade com PostgreSQL.

| Campo        | Armazenamento e requisitos                                                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`         | TEXT, chave primária obrigatória; UUID v4 gerado por `crypto.randomUUID()` no default de inserção do Drizzle. SQL direto precisa fornecer o UUID.         |
| `nome`       | TEXT obrigatório; Zod aplica trim, mínimo 1 e máximo 100 caracteres.                                                                                      |
| `email`      | TEXT obrigatório; Zod aplica trim, valida e-mail e máximo 255 caracteres.                                                                                 |
| `empresa`    | TEXT opcional, NULL quando vazia/omitida; trim e máximo 150 caracteres.                                                                                   |
| `interesse`  | TEXT obrigatório no banco; trim e máximo 100 caracteres na API. Omissão/vazio continuam aceitos pela validação existente e resultam em `Outros assuntos`. |
| `mensagem`   | TEXT obrigatório; trim, mínimo 1 e máximo 2000 caracteres.                                                                                                |
| `created_at` | TEXT obrigatório, timestamp UTC em ISO 8601 gerado pelo SQLite com sufixo Z.                                                                              |

Os limites permanecem na validação Zod do endpoint, pois SQLite não aplica tamanho máximo a colunas TEXT. Não foram adicionados campos, autenticação, serviços de entrega, captcha ou funções administrativas.

SQL completo de `drizzle/migrations/sqlite/0000_blushing_betty_ross.sql`:

```sql
CREATE TABLE `contact_submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`email` text NOT NULL,
	`empresa` text,
	`interesse` text NOT NULL,
	`mensagem` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);

```

## Endpoint de contato

`POST /api/public/contact` valida o corpo e grava no D1. Preserva os campos, trim, valores padrão, limite de 32 KiB (incluindo contagem de bytes do stream), métodos HTTP e limitador de cinco tentativas por IP a cada dez minutos. Erros de inserção, binding ou carregamento do módulo retornam JSON 500 com mensagem pública genérica; detalhes internos não são expostos. Os testes verificam 400, 405, 413, 429, 500 e sucesso 200.

`{ "ok": true }` confirma apenas persistência, sem entrega de e-mail. O design, o conteúdo e o formulário não foram alterados. A mensagem legada da interface ainda afirma envio/recebimento pela equipe: é uma pendência de conteúdo, preservada por solicitação desta etapa. Resend e Turnstile não foram implementados. O limitador em memória continua restrito ao isolate, sem proteção distribuída.

## Dependências

- Removidas: `@supabase/supabase-js`, `postgres` e dependências transitivas exclusivas, incluindo todos os pacotes `@supabase/*` do lockfile.
- `drizzle-orm@0.45.4` passou de desenvolvimento para produção, necessário ao Worker.
- `drizzle-kit@0.31.11` continua em desenvolvimento. Nenhum pacote novo foi necessário para SQLite/D1.
- Os quatro módulos sem consumidores em `src/integrations/supabase` foram removidos. A configuração Supabase e PostgreSQL saiu de `.env.example` e dos tipos gerados.

## Validação da etapa 02

Validado com Node.js 22.14.0 e npm:

| Verificação             | Resultado                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Geração SQL             | Migração SQLite inicial gerada pelo Drizzle Kit.                                                                                                                                     |
| Tipos Cloudflare        | `npm run cf-typegen` passou e gerou `DB: D1Database`.                                                                                                                                |
| Migração                | Aplicada exclusivamente no D1 local, com `--local`.                                                                                                                                  |
| Persistência no Workers | Dois POSTs válidos retornaram 200. Consulta local confirmou os dois registros, UUIDs v4 distintos, datas UTC, trim, empresa NULL e interesse padrão.                                 |
| Banco indisponível      | Workers sem tabela retornou JSON 500 com a mensagem prevista. Teste unitário também cobre rejeição de inserção.                                                                      |
| Dados inválidos         | Workers retornou 400; testes cobrem limites individuais e corpos malformados ou grandes.                                                                                             |
| Formulário              | Testes React/jsdom validam o payload, retorno à tela de formulário após sucesso e tratamento de erro do banco/conexão, preservando os campos. Sem inspeção visual em navegador real. |
| Testes                  | `npm test`: 35 testes em quatro arquivos passaram.                                                                                                                                   |
| Tipagem                 | `npm run typecheck` passou.                                                                                                                                                          |
| Lint                    | Zero erros, sete avisos preexistentes de React Fast Refresh.                                                                                                                         |
| Dependências            | `npm audit`: zero vulnerabilidades.                                                                                                                                                  |
| Build                   | `npm run build` passou; código D1/Drizzle ausente dos assets do cliente.                                                                                                             |
| Preview Workers         | Plugin oficial, workerd, cinco páginas SSR 200, 14 assets válidos, rota desconhecida 404; API 405/400/413 validada. A porta usada foi 8788, pois 8787 estava ocupada.                |

Após a revisão para banco vazio, type checking, lint, os 35 testes, auditoria, build e verificações HTTP no Workers foram repetidos. O SQL documentado para o dashboard, incluindo o registro em `d1_migrations`, também foi validado em SQLite vazio em memória. Não houve alteração do schema nem do endpoint nesta revisão.

O ambiente restrito exigiu permissão para portas locais e consulta ao registro npm. O Miniflare usou `Request.cf` ilustrativo após timeout da consulta de metadados. Vite também emite avisos existentes sobre `vite-tsconfig-paths` e `__dirname` no Vitest; não impedem o build nem os testes.

## Aplicação inicial em produção pelo dashboard Cloudflare

Procedimento documentado, não executado. O banco de produção começará vazio. Aplique o schema antes do próximo deploy automático pelo GitHub; sem a tabela, contatos válidos retornarão 500. Não é necessário migrar dados do Supabase, autenticar o Wrangler localmente ou criar tokens de API.

1. Entre no dashboard Cloudflare e selecione a conta que contém o banco.
2. Abra **Storage & databases → D1 → ggt-empresarial-db → Console**. Confira o Database ID `3836aa04-fd09-4cc3-9760-226cab276860`.
3. Confira se a tabela já existe com o comando abaixo. Para a inicialização esperada, a consulta deve retornar zero linhas. Se retornar uma tabela existente, compare o schema e o histórico antes de prosseguir; não apague nem recrie a tabela.

```sql
SELECT name FROM sqlite_schema
WHERE type = 'table' AND name = 'contact_submissions';
```

4. Copie o SQL completo de `drizzle/migrations/sqlite/0000_blushing_betty_ross.sql` (também reproduzido acima) e execute no console. Ele cria somente a tabela de contatos. Não use BEGIN/COMMIT: D1 gerencia transações.
5. Confirme o schema e o banco vazio, executando as consultas separadamente:

```sql
PRAGMA table_info(contact_submissions);
```

```sql
SELECT COUNT(*) AS total FROM contact_submissions;
```

São esperadas sete colunas e `total = 0`. O UUID é gerado no default de inserção do Drizzle, não pelo SQL: inserções manuais precisam fornecer um UUID.

6. Depois de confirmar o schema, registre a migração aplicada no histórico operacional do Wrangler, executando cada comando abaixo separadamente no console. Essa tabela de controle não acrescenta campos ao contato; sua estrutura corresponde à utilizada pelo Wrangler 4.171.0 instalado no projeto.

```sql
CREATE TABLE IF NOT EXISTS d1_migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

```sql
INSERT INTO d1_migrations (name)
VALUES ('0000_blushing_betty_ross.sql');
```

```sql
SELECT name, applied_at FROM d1_migrations ORDER BY id;
```

O nome deve corresponder exatamente ao arquivo da migração. Não registre o histórico antes de criar e conferir a tabela. O INSERT deve ocorrer uma única vez. Se a execução for interrompida, consulte o schema e o histórico antes de retomar. Executar apenas o CREATE TABLE de contatos não atualiza `d1_migrations`; sem esse registro, uma futura aplicação por Wrangler tentaria criar a tabela novamente.

7. Verifique no dashboard do Worker o binding `DB` para esse banco. Após a aplicação e conferência, prossiga com o deploy habitual quando autorizado e faça um envio controlado pelo formulário. Confirme a gravação no console D1. Essa gravação não confirma entrega de e-mail.

As migrações futuras devem continuar sendo geradas pelo Drizzle e aplicadas na ordem, registrando o nome de cada arquivo somente após sucesso. O histórico local e o remoto são independentes. Não foi adicionado workflow, migração no startup ou alteração do deploy automático.

Referências: [Drizzle e D1](https://orm.drizzle.team/docs/get-started/d1-existing), [geração de migrações Drizzle](https://orm.drizzle.team/docs/drizzle-kit-generate), [migrações D1](https://developers.cloudflare.com/d1/reference/migrations/) e [SQL no console D1](https://developers.cloudflare.com/d1/sql-api/sql-statements/).

## Limites desta entrega

Não houve autenticação remota pelo Wrangler, migração de produção, deploy, commit, criação de serviço pago ou exclusão de dados remotos. O binding e `workers_dev: true` que já estavam modificados no workspace foram preservados. Como o Supabase nunca foi utilizado, não há dados a importar nem necessidade de manter seu histórico PostgreSQL. Os registros sintéticos permanecem apenas no D1 local; nenhum dado local preexistente foi excluído.

