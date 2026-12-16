"use client";

import { useRef, useState } from "react";
import { getModel, type GenerationPlane } from "@/generation/catalog";
import { draftInstructions, parseChatGPTDraft } from "@/generation/chatgpt-draft";
import { useVideoMedia } from "@/generation/stores/media";
import { CloseIcon } from "./icons";

export function ChatGPTDraft({
  onOpen,
  onApply,
}: {
  onOpen: () => void;
  onApply: (draft: GenerationPlane) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [raw, setRaw] = useState("");
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const hasVideoInputs = useVideoMedia((s) => s.items.some((item) => item.role === "start"));
  let draft: GenerationPlane | undefined;
  let error = "";
  if (raw.trim()) {
    try {
      draft = parseChatGPTDraft(raw);
    } catch (err) {
      error = err instanceof Error ? err.message : "Confira o rascunho.";
    }
  }
  const model = draft && getModel(draft.model);
  if (model?.surface === "video" && hasVideoInputs) {
    error = "Há uma imagem inicial no modo de vídeo. Remova-a antes de importar o rascunho de texto.";
  }

  async function copyInstructions() {
    try {
      await navigator.clipboard.writeText(draftInstructions);
      setCopied(true);
    } catch {
      setManual(true);
    }
  }

  return (
    <>
      <button
        type="button"
        className="ohf-ctl"
        aria-haspopup="dialog"
        title="Importar rascunho do ChatGPT"
        onClick={() => {
          onOpen();
          dialog.current?.showModal();
        }}
      >
        ChatGPT
      </button>
      <dialog
        ref={dialog}
        lang="pt-BR"
        aria-labelledby="draft-title"
        onClose={() => { setRaw(""); setCopied(false); setManual(false); }}
      >
        <div className="ohf-dialog-panel ohf-keys-panel" style={{ maxHeight: "88dvh", overflowY: "auto" }}>
          <div className="ohf-keys-head">
            <div>
              <h2 className="ohf-keys-title" id="draft-title">Rascunho do ChatGPT</h2>
              <p className="ohf-keys-copy">
                Copie a instrução, complete com sua ideia no ChatGPT e cole a resposta aqui.
                Não inclua chaves ou dados de clientes.
              </p>
            </div>
            <button type="button" className="ohf-icon-btn" aria-label="Fechar" onClick={() => dialog.current?.close()}>
              <CloseIcon size={13} />
            </button>
          </div>
          <div className="ohf-keys-form">
            {manual ? (
              <textarea className="ohf-input" readOnly rows={4} aria-label="Instrução para copiar"
                value={draftInstructions} onFocus={(e) => e.currentTarget.select()} />
            ) : (
              <button type="button" className="ohf-btn-accent" data-quiet="true" onClick={copyInstructions}>
                {copied ? "Instrução copiada" : "Copiar instrução para o ChatGPT"}
              </button>
            )}
            <label className="ohf-field">
              <span className="ohf-field-label">Resposta do ChatGPT</span>
              <textarea className="ohf-input" rows={5} autoComplete="off" spellCheck={false}
                placeholder="Cole o JSON aqui" value={raw} onChange={(e) => setRaw(e.target.value)} />
            </label>
            {error && <div className="ohf-alert" role="alert"><span className="ohf-alert-text">{error}</span></div>}
            {draft && model && !error && (
              <div role="status">
                <strong className="ohf-field-label">
                  {model.label} · {String(draft.settings.aspectRatio)} · 720p
                  {model.surface === "video" && " · " + String(draft.settings.duration) + " s"}
                </strong>
                <p className="ohf-keys-copy" style={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
                  {draft.prompt.text}
                </p>
              </div>
            )}
            <p className="ohf-keys-copy">
              Aplicar substitui o texto e os ajustes do modelo e seleciona um resultado.
              A geração só começa com Generate ou Ctrl/⌘ + Enter e pode consumir créditos.
            </p>
            <div className="ohf-keys-actions">
              <button type="button" className="ohf-btn-quiet" onClick={() => dialog.current?.close()}>Cancelar</button>
              <button type="button" className="ohf-keys-save" disabled={!draft || !!error}
                onClick={() => {
                  if (!draft || error) return;
                  dialog.current?.close();
                  onApply(draft);
                }}>
                Aplicar rascunho
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
