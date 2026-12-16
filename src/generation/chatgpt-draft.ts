import { getModel, parseSettings } from "./catalog";
import type { GenerationPlane } from "./catalog";

export const draftInstructions = [
  "Prepare um rascunho para OpenHiggsfield. Retorne só um objeto JSON válido.",
  'Para imagem use {"tipo":"imagem","formato":"9:16","prompt":"descrição da cena"}.',
  'Para vídeo use {"tipo":"video","formato":"9:16","segundos":5,"prompt":"cena e movimento de câmera"}.',
  "Use 9:16, 1:1 ou 16:9 e, no vídeo, de 3 a 15 segundos inteiros.",
  "O prompt deve ter até 2.000 caracteres. Não inclua chaves, dados pessoais ou anexos.",
  "Não gere a mídia. Minha ideia é ",
].join(" ");

// Only local, text-only drafts. Model IDs, batch size and media never come from the clipboard.
export function parseChatGPTDraft(source: string): GenerationPlane {
  if (source.length > 12000) throw new Error("O rascunho é muito longo.");
  const raw = source.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, "$1");
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("Cole apenas o bloco JSON da resposta do ChatGPT.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Use um único rascunho por vez.");
  }
  const { tipo, formato, segundos, prompt } = data as Record<string, unknown>;
  if (tipo !== "imagem" && tipo !== "video" && tipo !== "vídeo") {
    throw new Error("Escolha imagem ou vídeo no campo tipo.");
  }
  const video = tipo !== "imagem";
  const fields = ["tipo", "formato", "prompt"];
  if (video) fields.push("segundos");
  if (Object.keys(data).some((key) => !fields.includes(key))) {
    throw new Error("Remova os campos extras. Use apenas " + fields.join(", ") + ".");
  }
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 2000) {
    throw new Error("Escreva uma descrição de até 2.000 caracteres.");
  }
  if (formato !== "9:16" && formato !== "1:1" && formato !== "16:9") {
    throw new Error("Use o formato 9:16, 1:1 ou 16:9.");
  }
  if (video && (typeof segundos !== "number" || !Number.isInteger(segundos) || segundos < 3 || segundos > 15)) {
    throw new Error("Escolha uma duração de 3 a 15 segundos inteiros.");
  }
  const model = getModel(video ? "kling-3-turbo" : "soul-2");
  return {
    model: model.id,
    prompt: { text: prompt.trim() },
    media: {},
    settings: parseSettings(model, {
      aspectRatio: formato,
      resolution: "720p",
      ...(video ? { duration: segundos } : { batchSize: "1", enhancePrompt: false }),
    }),
  };
}
