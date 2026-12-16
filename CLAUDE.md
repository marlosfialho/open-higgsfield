# CLAUDE.md — OpenHiggsfield (fork de marlosfialho)

Guia para o Claude trabalhar neste repositório. Responda ao dono do fork em
português do Brasil; código, commits e comentários continuam em inglês, como no
projeto original.

## O que é

Estúdio web de geração de imagem e vídeo por IA (alternativa aberta ao
Higgsfield). Um único campo de prompt aciona 38 modelos (8 de imagem, 30 de
vídeo). Stack: Next.js 16 (App Router) · React 19 · TypeScript · CSS puro ·
Zustand · pnpm · deploy na Vercel.

Fork de `wide-trace/open-higgsfield`. Remote `origin` = o fork. Para trazer
novidades do original:

```bash
git remote add upstream https://github.com/wide-trace/open-higgsfield  # uma vez
git fetch upstream && git merge upstream/main
```

## Comandos

| Comando | Uso |
| --- | --- |
| `pnpm install --frozen-lockfile` | Instalar dependências (respeita o lockfile) |
| `pnpm dev` | Servidor local em http://localhost:3000 |
| `pnpm exec tsc --noEmit` | Checagem de tipos — rode sempre antes de commitar |
| `pnpm build` | Build de produção (precisa de acesso a fonts.googleapis.com por causa do `next/font` Inter) |
| `pnpm brand` | Regera ícones e card OG em `public/` |

Não há testes automatizados nem linter configurado; a checagem de tipos é a
verificação mínima.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` (nunca commite `.env*`):

- `HF_API_BASE_URL` — origem da API de geração (só servidor).
- `OPEN_HIGGSFIELD_READ_WRITE_TOKEN` — token read-write do Vercel Blob (uploads).
- Opcional: `NEXT_PUBLIC_SITE_URL` — URL canônica do site (`src/site.ts`).

A chave da plataforma do usuário (`id:secret`) não fica em env: é digitada no
modal do estúdio e guardada num cookie httpOnly por server action.

## Arquitetura (o essencial)

Cada geração é um objeto `GenerationPlane` = `{ model, prompt, media, settings }`.

- `src/generation/catalog/` — **fonte da verdade dos modelos.** Um arquivo por
  família; `index.ts` lista tudo em `MODELS`. Cada `ModelEntry` declara
  `surface` (image/video), `roles` (quantas mídias por papel: start, end,
  reference, video, audio) e `settings` (enum/range/boolean com default). O
  estúdio renderiza só o que o modelo declara — nunca crie lista paralela na UI.
- `src/generation/to-platform.ts` — converte o plane nos campos da API
  (`image_urls`, `aspect_ratio`…). Modelos com mapeamento simples usam
  `paths` no catálogo; Soul, Kling 3 e Seedance têm mapper próprio em `MAP`.
- `src/generation/actions.ts` — server actions; **o navegador nunca fala direto
  com a API de geração.** Submit = `POST /{model}`, status =
  `GET /requests/{id}/status`, auth `Authorization: Key <id:secret>`.
- `src/generation/poll.ts` — polling em lote a cada 4 s, prazo de 10 min, uma
  única server action por rodada para todos os pedidos em andamento.
- `src/generation/stores/` — cinco stores Zustand pequenos (prompt, media,
  settings por modelo, active, storage). Não crie store por modelo.
- `src/app/api/blob/route.ts` — emite tokens para upload direto ao Vercel Blob.
- `src/openhiggsfield/` — a interface: composer, gallery, viewer, model picker,
  settings, asset picker, selection bar, `openhiggsfield.css`.
- Histórico fica no IndexedDB do navegador (`idb.ts`, `history.ts`), 60 registros.

### Adicionar um modelo novo

1. Criar `src/generation/catalog/<modelo>.ts` exportando um `ModelEntry`
   (reaproveite tokens de `tokens.ts` e padrões de `defaults.ts`).
2. Registrar no array `MODELS` em `catalog/index.ts`.
3. Se a API aceitar o formato padrão, preencher `paths`; senão, escrever um
   mapper em `to-platform.ts` e registrá-lo em `MAP`.
4. Ícone opcional em `public/model-icons/` e `src/openhiggsfield/model-icon.tsx`.
5. `pnpm exec tsc --noEmit`.

## Regras de design (do projeto original)

Fundo escuro de estúdio, um único acento lima `#d1fe17`, fonte Inter em tudo,
sem monoespaçada. Acento só para estado (seleção, ação principal, atividade).
Números em algarismos tabulares. Animação só para comunicar estado. Todo
controle precisa de todos os estados (hover, focus, active, disabled, loading,
error, empty). Prefira edições cirúrgicas que preservem o layout existente.

## Cuidados

- Nunca commitar chaves, tokens ou `.env*`; nunca logar a chave do usuário.
- Mudanças em `credentials.ts`, `actions.ts` e `api/blob/route.ts` mexem em
  autenticação e upload — revise com atenção.
- Trabalhe em branch e abra PR para `main`; não faça push direto na `main`.
