import { DebugPanel } from "../../../debug/components/DebugPanel";
import { PlanPanel } from "../../../plan/components/PlanPanel";
import { TerminalDock } from "../../../terminal/components/TerminalDock";
import { TerminalPanel } from "../../../terminal/components/TerminalPanel";
import type {
  LayoutNodesResult,
  LayoutSecondarySurface,
} from "./types";
import { useTranslation } from "@/i18n";

export type SecondaryLayoutNodesOptions = LayoutSecondarySurface;

type SecondaryLayoutNodes = Pick<
  LayoutNodesResult,
  | "planPanelNode"
  | "debugPanelNode"
  | "debugPanelFullNode"
  | "terminalDockNode"
  | "compactEmptyCodexNode"
  | "compactEmptyGitNode"
  | "compactGitBackNode"
>;

function buildTerminalPanelNode(terminalState: SecondaryLayoutNodesOptions["terminalState"]) {
  if (!terminalState) {
    return null;
  }

  return (
    <TerminalPanel
      containerRef={terminalState.containerRef}
      status={terminalState.status}
      message={terminalState.message}
    />
  );
}

function buildDebugPanels(debugPanelProps: SecondaryLayoutNodesOptions["debugPanelProps"]) {
  const debugPanelNode = <DebugPanel {...debugPanelProps} />;
  const debugPanelFullNode = (
    <DebugPanel
      {...debugPanelProps}
      isOpen
      variant="full"
    />
  );

  return { debugPanelNode, debugPanelFullNode };
}

function CompactEmptyNode({
  variant,
  onGoProjects,
}: {
  variant: "codex" | "git";
  onGoProjects: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="compact-empty">
      <h3>{t((messages) => messages.layout.noWorkspaceSelected)}</h3>
      <p>
        {variant === "codex"
          ? t((messages) => messages.layout.chooseProjectToChat)
          : t((messages) => messages.layout.selectProjectForDiffs)}
      </p>
      <button className="ghost" onClick={onGoProjects}>
        {t((messages) => messages.layout.goToProjects)}
      </button>
    </div>
  );
}

function buildCompactGitBackNode(
  compactNavProps: SecondaryLayoutNodesOptions["compactNavProps"],
) {
  const compactGitDiffActive =
    compactNavProps.centerMode === "diff" &&
    Boolean(compactNavProps.selectedDiffPath);

  const CompactGitBack = () => {
    const { t } = useTranslation();
    return (
      <div className="compact-git-back">
        <button
          type="button"
          className={`compact-git-switch-button${compactGitDiffActive ? "" : " active"}`}
          onClick={compactNavProps.onBackFromDiff}
        >
          {t((messages) => messages.layout.files)}
        </button>
        <button
          type="button"
          className={`compact-git-switch-button${compactGitDiffActive ? " active" : ""}`}
          onClick={compactNavProps.onShowSelectedDiff}
          disabled={!compactNavProps.hasActiveGitDiffs}
        >
          {t((messages) => messages.layout.diff)}
        </button>
      </div>
    );
  };

  return <CompactGitBack />;
}

export function buildSecondaryNodes(options: SecondaryLayoutNodesOptions): SecondaryLayoutNodes {
  const planPanelNode = <PlanPanel {...options.planPanelProps} />;
  const terminalPanelNode = buildTerminalPanelNode(options.terminalState);

  const terminalDockNode = (
    <TerminalDock
      {...options.terminalDockProps}
      terminalNode={terminalPanelNode}
    />
  );

  const { debugPanelNode, debugPanelFullNode } = buildDebugPanels(options.debugPanelProps);

  const compactEmptyCodexNode = (
    <CompactEmptyNode
      variant="codex"
      onGoProjects={options.compactNavProps.onGoProjects}
    />
  );

  const compactEmptyGitNode = (
    <CompactEmptyNode
      variant="git"
      onGoProjects={options.compactNavProps.onGoProjects}
    />
  );

  const compactGitBackNode = buildCompactGitBackNode(options.compactNavProps);

  return {
    planPanelNode,
    debugPanelNode,
    debugPanelFullNode,
    terminalDockNode,
    compactEmptyCodexNode,
    compactEmptyGitNode,
    compactGitBackNode,
  };
}
