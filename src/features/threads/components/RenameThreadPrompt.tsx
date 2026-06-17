import { useEffect, useRef } from "react";
import { ModalShell } from "../../design-system/components/modal/ModalShell";
import { useTranslation } from "@/i18n";

type RenameThreadPromptProps = {
  currentName: string;
  name: string;
  onChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export function RenameThreadPrompt({
  currentName,
  name,
  onChange,
  onCancel,
  onConfirm,
}: RenameThreadPromptProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <ModalShell
      className="worktree-modal"
      onBackdropClick={onCancel}
      ariaLabel={t((messages) => messages.threads.rename.ariaLabel)}
    >
      <div className="ds-modal-title worktree-modal-title">
        {t((messages) => messages.threads.rename.title)}
      </div>
      <div className="ds-modal-subtitle worktree-modal-subtitle">
        {t((messages) => messages.threads.rename.currentName, {
          name: currentName,
        })}
      </div>
      <label className="ds-modal-label worktree-modal-label" htmlFor="thread-rename">
        {t((messages) => messages.threads.rename.newName)}
      </label>
      <input
        id="thread-rename"
        ref={inputRef}
        className="ds-modal-input worktree-modal-input"
        value={name}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onCancel();
          }
          if (event.key === "Enter") {
            event.preventDefault();
            onConfirm();
          }
        }}
      />
      <div className="ds-modal-actions worktree-modal-actions">
        <button
          className="ghost ds-modal-button worktree-modal-button"
          onClick={onCancel}
          type="button"
        >
          {t((messages) => messages.common.cancel)}
        </button>
        <button
          className="primary ds-modal-button worktree-modal-button"
          onClick={onConfirm}
          type="button"
          disabled={name.trim().length === 0}
        >
          {t((messages) => messages.threads.rename.rename)}
        </button>
      </div>
    </ModalShell>
  );
}
