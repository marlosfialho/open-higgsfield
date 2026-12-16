# Usar o OpenHiggsfield com o ChatGPT

Esta versão inclui o botão **ChatGPT** no editor. Ele serve para revisar um pedido de imagem ou vídeo antes de gerar. A importação funciona sem chave e não envia o texto ao provedor. O navegador guarda o rascunho aplicado no armazenamento local do estúdio.

## Pelo chat

Para gerar diretamente na conversa, conecte a conta do [Higgsfield no ChatGPT](https://higgsfield.ai/mcp?tab=chatgpt). O plugin oficial usa sua conta Higgsfield e os recursos disponíveis nela. Esse caminho independe do código deste fork e não requer hospedagem do estúdio.

Para conferir o acesso sem gastar créditos, peça no chat

> @Higgsfield Mostre quais modelos de imagem e vídeo aceitam o formato 9:16. Não gere nada.

## Pelo editor desta versão

1. Abra o estúdio executando a versão desta branch. Se o painel de chave aparecer, feche-o para experimentar sem gerar.
2. Clique em **ChatGPT** e em **Copiar instrução para o ChatGPT**. Cole em uma conversa e acrescente a ideia da peça.
3. Copie o JSON respondido e cole em **Resposta do ChatGPT**. Confira o modelo, a proporção, o texto e a duração. Se o vídeo tiver uma imagem inicial já anexada, remova-a antes de importar.
4. Clique em **Aplicar rascunho**. Isso substitui o texto da modalidade escolhida e as configurações do modelo. A quantidade volta a um resultado. Para sair sem alterar nada, clique em **Cancelar**.
5. Revise o editor. **Generate** ou **Ctrl/⌘ + Enter** inicia uma geração pela API, que pode ter custo. A autenticação do plugin não fornece a chave de API do estúdio.

### Imagem quadrada

```json
{
  "tipo": "imagem",
  "formato": "1:1",
  "prompt": "Foto publicitária de uma bicicleta amarela encostada em uma parede azul de uma rua litorânea. Luz suave da manhã e espaço livre à esquerda para o título. Sem letras ou logotipos."
}
```

### Vídeo vertical

```json
{
  "tipo": "video",
  "formato": "9:16",
  "segundos": 5,
  "prompt": "Uma bicicleta amarela passa pela ciclovia à beira-mar. A câmera acompanha a roda em um movimento lateral suave e sobe para revelar o horizonte. Luz da manhã, sem texto."
}
```

O importador aceita apenas texto, com até 2.000 caracteres de descrição. Os dois modos aceitam 9:16, 1:1 e 16:9. O primeiro usa [Soul 2](https://open.higgsfield.ai/models/higgsfield-ai/soul/v2/standard/api-reference). O segundo usa [Kling 3.0 Turbo](https://open.higgsfield.ai/models/kling-video/v3.0-turbo/text-to-video/api-reference) e aceita de 3 a 15 segundos inteiros. A resolução inicial é 720p. O editor permite outros ajustes após a importação.

## Execução e verificação

Com Node.js 24, na raiz do projeto, rode os testes locais sem instalar dependências.

```sh
node --test tests/chatgpt-draft.test.mjs
```

Os testes usam o catálogo e o mapeamento da aplicação. A fila e o retorno da API são simulados.

Para abrir o editor localmente com Node.js 24 e pnpm instalado, execute

```sh
pnpm install --frozen-lockfile
pnpm dev --hostname 127.0.0.1
```

Acesse [o estúdio local](http://127.0.0.1:3000). Para conferir a compilação de produção, encerre o servidor local e rode `pnpm build`.

## Antes de habilitar a geração no estúdio

- Para geração pela [API do Higgsfield](https://open.higgsfield.ai/quick-start), defina `HF_API_BASE_URL=https://api.higgsfield.ai` no arquivo local `.env.local` e reinicie o servidor. Use **Add key** apenas em uma instalação confiável. O estúdio original guarda a chave em um cookie HttpOnly por até 30 dias. Use **Remove key** para apagá-la.
- Não envie credenciais pelo chat, no JSON ou em commits. Use exemplos fictícios e evite documentos ou dados pessoais nos pedidos.
- Para estes exemplos, deixe `OPEN_HIGGSFIELD_READ_WRITE_TOKEN` sem configuração. O fluxo original de upload usa URLs públicas e a rota de upload não exige login. Antes de hospedar, proteja o acesso ao estúdio e às rotas no servidor, verifique as dependências e mantenha os uploads desativados até definir quem pode enviar e consultar arquivos.
