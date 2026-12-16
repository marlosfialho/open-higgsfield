# OpenHiggsfield

Este fork usa Next.js, React, TypeScript, Zustand e pnpm. A interface original está em inglês. A importação do ChatGPT e a documentação para o usuário estão em português do Brasil.

## Trabalhar com rascunhos do ChatGPT

- Para elaborar um pedido de imagem ou vídeo no chat, use o formato e os exemplos de [docs/chatgpt.md](docs/chatgpt.md). Entregue o JSON na conversa. Os pedidos de usuários podem conter informações privadas e não pertencem ao histórico público do Git.
- `src/generation/chatgpt-draft.ts` valida a entrada de texto e monta um `GenerationPlane` com as opções de `src/generation/catalog`. O botão em `src/openhiggsfield/chatgpt-draft.tsx` apresenta a prévia. O editor em `src/openhiggsfield/composer.tsx` aplica as configurações sem disparar uma geração.
- A geração normal passa por `src/generation/actions.ts`, `to-platform.ts` e `platform.ts`. A chave de API do estúdio e a conexão do plugin oficial são independentes. Preserve a separação entre aplicar o rascunho e enviar um pedido que consome créditos.

## Verificação

- `node --test tests/chatgpt-draft.test.mjs` usa Node.js 24, o catálogo real e respostas simuladas, sem rede.
- Com as dependências instaladas por `pnpm install --frozen-lockfile`, use `pnpm exec tsc --noEmit` e `pnpm build` para verificar o aplicativo.
- Para revisar a interface localmente, verifique se cancelar mantém o texto anterior, se os exemplos preenchem o editor com apenas um resultado e se uma entrada inválida mantém a aplicação do rascunho bloqueada.
