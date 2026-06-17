import { useTranslation } from "@/i18n";

type WorkspaceHomeGitInitBannerProps = {
  isLoading: boolean;
  onInitGitRepo: () => void | Promise<void>;
};

export function WorkspaceHomeGitInitBanner({
  isLoading,
  onInitGitRepo,
}: WorkspaceHomeGitInitBannerProps) {
  const { t } = useTranslation();
  return (
    <div
      className="workspace-home-git-banner"
      role="region"
      aria-label={t((messages) => messages.workspaceHome.gitSetup.ariaLabel)}
    >
      <div className="workspace-home-git-banner-title">
        {t((messages) => messages.workspaceHome.gitSetup.title)}
      </div>
      <div className="workspace-home-git-banner-actions">
        <button
          type="button"
          className="primary"
          onClick={() => void onInitGitRepo()}
          disabled={isLoading}
        >
          {isLoading
            ? t((messages) => messages.workspaceHome.gitSetup.initializing)
            : t((messages) => messages.workspaceHome.gitSetup.initialize)}
        </button>
      </div>
    </div>
  );
}
