# Sistema de Marketing — Posto Neópolis

Aplicação web para o diretor do Posto Neópolis planejar e aprovar conteúdo de Instagram: tendências
e concorrentes, datas comemorativas com plano de campanha completo (Instagram + pista + app de
fidelidade) e legendas geradas por IA, fila de aprovação obrigatória e histórico de publicados. O
app só escreve sugestões em texto — a foto/vídeo é produzida por fora e só precisa ser anexada ao
post.

## Stack

- **Next.js 16** (App Router, TypeScript) — front-end e back-end (API Routes) no mesmo projeto.
- **Postgres via Supabase** + **Prisma 7** (com driver adapter `@prisma/adapter-pg`) como banco de dados.
- **Supabase Storage** para o logo da marca e as fotos anexadas aos posts.
- **Auth.js (NextAuth v5)** com login único (usuário + senha, sem múltiplos perfis).
- **OpenAI** (`gpt-4o-mini`) para legendas de Instagram e planos de campanha das datas comemorativas.
- **Tavily** (busca na web) + **Google Places API** (opcional, avaliações) para o painel de
  concorrentes.
- Deploy recomendado: **Vercel**.

## Rodando localmente

Pré-requisitos: Node.js 20+, uma conta Supabase (banco + storage) e, opcionalmente, as chaves de IA
e busca (o app funciona sem elas, mas as telas que dependem dessas integrações mostram um erro
tratado em vez de gerar conteúdo).

```bash
npm install
cp .env.example .env.local   # preencha com suas credenciais (veja seção abaixo)
npx prisma migrate deploy    # cria as tabelas no banco configurado em DATABASE_URL
npm run db:seed              # cria o usuário administrador e os dados iniciais (feriados, tendências)
npm run dev                  # http://localhost:3000
```

Login inicial: usuário e senha definidos em `ADMIN_USERNAME` / `ADMIN_PASSWORD` no `.env.local` no
momento em que você rodou `npm run db:seed`. Para trocar a senha depois, edite essas variáveis e
rode `npm run db:seed` novamente (ele atualiza o hash do usuário existente).

Crie também, no painel do Supabase, um **bucket de Storage público chamado `media`** (o app tenta
criá-lo automaticamente na primeira tentativa de upload, mas isso requer que a `service_role key`
tenha permissão — se falhar, crie manualmente em Storage → New bucket → marque "Public").

## Variáveis de ambiente

Veja `.env.example` para o arquivo completo com comentários. Resumo de onde conseguir cada uma:

| Variável | Onde conseguir |
|---|---|
| `DATABASE_URL` | Supabase → Project Settings → Database → Connection string (URI) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (chave secreta, só no servidor) |
| `AUTH_SECRET` | Gere com `npx auth secret` ou `openssl rand -base64 33` |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Você escolhe — usadas só pelo script de seed |
| `OPENAI_API_KEY` | https://platform.openai.com/api-keys (usada só para legendas e planos de campanha em texto) |
| `TAVILY_API_KEY` | https://app.tavily.com (tem plano gratuito) |
| `GOOGLE_PLACES_API_KEY` | Google Cloud Console → ative "Places API (New)" → Credenciais (opcional) |
| `CRON_SECRET` | Qualquer string aleatória longa |

Nenhuma chave fica salva em texto puro na interface — a tela de **Configurações** só mostra se cada
variável está configurada ou não no servidor.

## Deploy na Vercel

1. Suba o código para um repositório Git (GitHub/GitLab) e importe o projeto na Vercel.
2. Em **Project Settings → Environment Variables**, adicione todas as variáveis da tabela acima
   (para produção, use a connection string de "Connection pooling" do Supabase se preferir; para o
   volume de uso deste app, a connection string direta também funciona).
3. `npm run postinstall` (`prisma generate`) já roda automaticamente durante o build da Vercel.
4. Antes do primeiro deploy funcionar de ponta a ponta, rode as migrations contra o banco de
   produção a partir da sua máquina (apontando `DATABASE_URL` para o Supabase real):
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
5. O cron semanal de atualização de concorrentes (`vercel.json`) é ativado automaticamente pela
   Vercel assim que o projeto tem um plano com Cron Jobs habilitado; ele chama
   `/api/cron/refresh-competitors` toda segunda-feira, autenticado com `CRON_SECRET`.

## Estrutura do fluxo de conteúdo

`Dashboard` ou `Datas Comemorativas` → `Criar Post` (tema, tom, data) → anexar a foto/vídeo já
produzido por fora (usando como referência o prompt de imagem sugerido na data comemorativa) →
`Fila de Aprovação` → você publica manualmente no Instagram → marca como `Publicado`.

Nenhum post é considerado pronto para postar sem uma aprovação explícita na Fila de Aprovação.
Não há integração com a API do Instagram nesta versão — "aprovar" libera os botões de copiar
legenda e baixar imagem para publicação manual. O modelo de dados já tem um campo `publishMode`
preparado para uma futura publicação automática, mas essa integração não está implementada.
