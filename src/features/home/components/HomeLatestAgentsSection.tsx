import { formatRelativeTime } from "../../../utils/time";
import type { LatestAgentRun } from "../homeTypes";
import { useTranslation } from "@/i18n";

type HomeLatestAgentsSectionProps = {
  isLoadingLatestAgents: boolean;
  latestAgentRuns: LatestAgentRun[];
  onSelectThread: (workspaceId: string, threadId: string) => void;
};

export function HomeLatestAgentsSection({
  isLoadingLatestAgents,
  latestAgentRuns,
  onSelectThread,
}: HomeLatestAgentsSectionProps) {
  const { language, t } = useTranslation();

  return (
    <div className="home-latest">
      <div className="home-latest-header">
        <div className="home-latest-label">
          {t((messages) => messages.home.latest.title)}
        </div>
      </div>
      {latestAgentRuns.length > 0 ? (
        <div className="home-latest-grid">
          {latestAgentRuns.map((run) => (
            <button
              className="home-latest-card home-latest-card-button"
              key={run.threadId}
              onClick={() => onSelectThread(run.workspaceId, run.threadId)}
              type="button"
            >
              <div className="home-latest-card-header">
                <div className="home-latest-project">
                  <span className="home-latest-project-name">{run.projectName}</span>
                  {run.groupName && (
                    <span className="home-latest-group">{run.groupName}</span>
                  )}
                </div>
                <div className="home-latest-time">
                  {formatRelativeTime(
                    run.timestamp,
                    language,
                    t((messages) => messages.time.now),
                  )}
                </div>
              </div>
              <div className="home-latest-message">
                {run.message.trim() || t((messages) => messages.home.latest.defaultMessage)}
              </div>
              {run.isProcessing && (
                <div className="home-latest-status">
                  {t((messages) => messages.home.latest.running)}
                </div>
              )}
            </button>
          ))}
        </div>
      ) : isLoadingLatestAgents ? (
        <div
          className="home-latest-grid home-latest-grid-loading"
          aria-label={t((messages) => messages.home.latest.loading)}
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="home-latest-card home-latest-card-skeleton" key={index}>
              <div className="home-latest-card-header">
                <span className="home-latest-skeleton home-latest-skeleton-title" />
                <span className="home-latest-skeleton home-latest-skeleton-time" />
              </div>
              <span className="home-latest-skeleton home-latest-skeleton-line" />
              <span className="home-latest-skeleton home-latest-skeleton-line short" />
            </div>
          ))}
        </div>
      ) : (
        <div className="home-latest-empty">
          <div className="home-latest-empty-title">
            {t((messages) => messages.home.latest.emptyTitle)}
          </div>
          <div className="home-latest-empty-subtitle">
            {t((messages) => messages.home.latest.emptySubtitle)}
          </div>
        </div>
      )}
    </div>
  );
}
