import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

// Node 24 strips TS types. Resolve the extensionless local imports used by Next.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && context.parentURL) {
      for (const suffix of [".ts", "/index.ts"]) {
        const path = new URL(specifier + suffix, context.parentURL);
        if (existsSync(path)) return next(path.href, context);
      }
    }
    return next(specifier, context);
  },
});
const { parseChatGPTDraft, draftInstructions } = await import("../src/generation/chatgpt-draft.ts");
const { toPlatform } = await import("../src/generation/to-platform.ts");
const { createPlatformClient } = await import("../src/generation/platform.ts");
hooks.deregister();

const image = { tipo: "imagem", formato: "1:1", prompt: " Luz da manhã " };
const video = { tipo: "vídeo", formato: "9:16", prompt: "Câmera em movimento", segundos: 5 };
const parse = (draft) => parseChatGPTDraft(JSON.stringify(draft));

test("both templates in the copy button work", () => {
  const examples = draftInstructions.match(/\{[^{}]*\}/g);
  assert.deepEqual(examples.map((json) => parseChatGPTDraft(json).model), ["soul-2", "kling-3-turbo"]);
});

test("image uses a single output with no media or enhancement", () => {
  const draft = parseChatGPTDraft("```json\n" + JSON.stringify(image) + "\n```");
  assert.deepEqual(draft.media, {});
  assert.deepEqual(toPlatform(draft), {
    path: "higgsfield-ai/soul/v2/standard",
    body: { prompt: "Luz da manhã", batch_size: 1, resolution: "720p", aspect_ratio: "1:1", enhance_prompt: false },
  });
});

test("video is text-only and respects duration and orientation", () => {
  for (const segundos of [3, 5, 15]) {
    for (const formato of ["9:16", "1:1", "16:9"]) {
      assert.deepEqual(toPlatform(parse({ ...video, segundos, formato })), {
        path: "kling-video/v3.0-turbo/text-to-video",
        body: { prompt: video.prompt, duration: segundos, resolution: "720p", aspect_ratio: formato },
      });
    }
  }
});

test("reject malformed, oversized and unsupported drafts", () => {
  for (const input of ["", "{}", "null", "[]", "texto", "x".repeat(12001)]) {
    assert.throws(() => parseChatGPTDraft(input));
  }
  for (const patch of [{ tipo: "outro" }, { prompt: " " }, { prompt: 4 }, { prompt: "x".repeat(2001) },
                       { formato: "5:7" }, { segundos: 3 }, { formato: ["9:16"] }]) {
    assert.throws(() => parse({ ...image, ...patch }));
  }
  for (const segundos of [undefined, null, "5", 2, 16, 4.5]) {
    assert.throws(() => parse({ ...video, segundos }));
  }
});

test("reject extra fields including model, credentials, URLs, uploads and batch controls", () => {
  for (const key of ["url", "apiKey", "media", "model", "settings", "batchSize", "__proto__", "constructor"]) {
    assert.throws(() => parse({ ...video, [key]: "unwanted" }));
  }
});

test("simulated queue and status complete without network access or credentials", async () => {
  for (const input of [image, video]) {
    const { path, body } = toPlatform(parse(input));
    const result = { url: "https://media.invalid/output" };
    const output = input === image ? { images: [result] } : { video: result };
    const calls = [];
    const client = createPlatformClient({
      apiKey: "example:mock",
      baseUrl: "https://api.invalid",
      fetch: async (url, options) => {
        calls.push([options.method, url]);
        if (options.method === "POST") {
          assert.deepEqual(JSON.parse(options.body), body);
          return Response.json({ request_id: "test-id", status: "queued" });
        }
        return Response.json({ request_id: "test-id", status: "completed", ...output });
      },
    });
    assert.equal(calls.length, 0);
    const job = await client.submit(path, body);
    const finished = await client.status(job.requestId);
    assert.deepEqual(calls, [["POST", "https://api.invalid/" + path], ["GET", "https://api.invalid/requests/test-id/status"]]);
    assert.deepEqual(finished, { requestId: "test-id", status: "completed", ...output });
  }
});
