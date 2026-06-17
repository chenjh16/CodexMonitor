import { useEffect, useRef } from "react";
import FolderPlus from "lucide-react/dist/esm/icons/folder-plus";
import ServerCog from "lucide-react/dist/esm/icons/server-cog";
import { ModalShell } from "../../design-system/components/modal/ModalShell";
import type { AddWorkspacePromptState } from "../../app/hooks/useWorkspaceDialogs";
import { useTranslation } from "@/i18n";

type AddWorkspacePromptProps = {
  prompt: NonNullable<AddWorkspacePromptState>;
  onChange: (patch: Partial<NonNullable<AddWorkspacePromptState>>) => void;
  onChooseLocalPaths: () => void;
  onChooseRemoteLocalProject: () => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export function AddWorkspacePrompt({
  prompt,
  onChange,
  onChooseLocalPaths,
  onChooseRemoteLocalProject,
  onCancel,
  onConfirm,
}: AddWorkspacePromptProps) {
  const firstInputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  const isRemoteHarness = prompt.mode === "remoteHarness";

  return (
    <ModalShell
      ariaLabel={t((messages) => messages.addWorkspace.ariaLabel)}
      className="add-workspace-modal"
      cardClassName="add-workspace-modal-card"
      onBackdropClick={() => {
        if (!prompt.isSubmitting) {
          onCancel();
        }
      }}
    >
      <div className="add-workspace-modal-content">
        <div className="add-workspace-modal-heading">
          <div>
            <div className="ds-modal-title">
              {t((messages) => messages.addWorkspace.title)}
            </div>
            <div className="ds-modal-subtitle">
              {t((messages) => messages.addWorkspace.subtitle)}
            </div>
          </div>
        </div>

        <div
          className="add-workspace-mode-switch"
          role="tablist"
          aria-label={t((messages) => messages.addWorkspace.workspaceMode)}
        >
          <button
            type="button"
            className={prompt.mode === "local" ? "is-active" : ""}
            onClick={() => onChange({ mode: "local" })}
            role="tab"
            aria-selected={prompt.mode === "local"}
          >
            <FolderPlus aria-hidden />
            {t((messages) => messages.addWorkspace.local)}
          </button>
          <button
            type="button"
            className={isRemoteHarness ? "is-active" : ""}
            onClick={() => onChange({ mode: "remoteHarness" })}
            role="tab"
            aria-selected={isRemoteHarness}
          >
            <ServerCog aria-hidden />
            {t((messages) => messages.addWorkspace.remoteHarness)}
          </button>
        </div>

        {!isRemoteHarness ? (
          <div className="add-workspace-section">
            <label className="ds-modal-label" htmlFor="add-workspace-local-paths">
              {t((messages) => messages.addWorkspace.localProjectFolders)}
            </label>
            <div className="add-workspace-path-row">
              <textarea
                id="add-workspace-local-paths"
                ref={(node) => {
                  firstInputRef.current = node;
                }}
                className="ds-modal-textarea add-workspace-paths-textarea"
                value={prompt.localPaths}
                onChange={(event) => onChange({ localPaths: event.target.value })}
                placeholder={t((messages) => messages.addWorkspace.placeholders.localPaths)}
                rows={4}
              />
              <button
                type="button"
                className="ghost ds-modal-button"
                onClick={onChooseLocalPaths}
                disabled={prompt.isSubmitting}
              >
                {t((messages) => messages.common.choose)}
              </button>
            </div>
          </div>
        ) : (
          <div className="add-workspace-section">
            <div className="add-workspace-grid">
              <label className="add-workspace-field add-workspace-field-wide">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.localProjectFolder)}
                </span>
                <div className="add-workspace-inline-field">
                  <input
                    ref={(node) => {
                      firstInputRef.current = node;
                    }}
                    className="ds-modal-input"
                    value={prompt.localProjectPath}
                    onChange={(event) => onChange({ localProjectPath: event.target.value })}
                    placeholder={t((messages) => messages.addWorkspace.placeholders.localProject)}
                  />
                  <button
                    type="button"
                    className="ghost ds-modal-button"
                    onClick={onChooseRemoteLocalProject}
                    disabled={prompt.isSubmitting}
                  >
                    {t((messages) => messages.common.choose)}
                  </button>
                </div>
              </label>

              <label className="add-workspace-field">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.remoteSshTarget)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.remoteHost}
                  onChange={(event) => onChange({ remoteHost: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.remoteHost)}
                />
              </label>

              <label className="add-workspace-field">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.remoteMountPath)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.remoteProjectPath}
                  onChange={(event) => onChange({ remoteProjectPath: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.remoteMountPath)}
                />
              </label>

              <label className="add-workspace-field">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.laptopAlias)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.laptopAlias}
                  onChange={(event) => onChange({ laptopAlias: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.laptopAlias)}
                />
              </label>

              <label className="add-workspace-field">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.localSshUser)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.localSshUser}
                  onChange={(event) => onChange({ localSshUser: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.localSshUser)}
                />
              </label>

              <label className="add-workspace-field">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.reverseSshPort)}
                </span>
                <input
                  className="ds-modal-input"
                  inputMode="numeric"
                  value={prompt.reversePort}
                  onChange={(event) => onChange({ reversePort: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.reversePort)}
                />
              </label>

              <label className="add-workspace-field">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.remoteCodexBinary)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.remoteCodexBin}
                  onChange={(event) => onChange({ remoteCodexBin: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.remoteCodexBinary)}
                />
              </label>

              <label className="add-workspace-field">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.remoteCodexHome)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.remoteCodexHome}
                  onChange={(event) => onChange({ remoteCodexHome: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.remoteCodexHome)}
                />
              </label>

              <label className="add-workspace-field add-workspace-field-wide">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.remoteCodexArgs)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.remoteCodexArgs}
                  onChange={(event) => onChange({ remoteCodexArgs: event.target.value })}
                  placeholder={t((messages) => messages.addWorkspace.placeholders.remoteCodexArgs)}
                />
              </label>

              <label className="add-workspace-field add-workspace-field-wide">
                <span className="ds-modal-label">
                  {t((messages) => messages.addWorkspace.sshfsOptions)}
                </span>
                <input
                  className="ds-modal-input"
                  value={prompt.mountOptions}
                  onChange={(event) => onChange({ mountOptions: event.target.value })}
                />
              </label>
            </div>

            <label className="add-workspace-check-row">
              <input
                type="checkbox"
                checked={prompt.allowBypassSandbox}
                onChange={(event) => onChange({ allowBypassSandbox: event.target.checked })}
              />
              <span>{t((messages) => messages.addWorkspace.bypassSandbox)}</span>
            </label>
          </div>
        )}

        {prompt.error && <div className="ds-modal-error">{prompt.error}</div>}

        <div className="ds-modal-actions">
          <button className="ghost ds-modal-button" onClick={onCancel} disabled={prompt.isSubmitting}>
            {t((messages) => messages.common.cancel)}
          </button>
          <button
            className="primary ds-modal-button"
            onClick={onConfirm}
            disabled={prompt.isSubmitting}
          >
            {isRemoteHarness
              ? t((messages) => messages.addWorkspace.connectRemote)
              : t((messages) => messages.common.add)}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
