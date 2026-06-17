import { useCallback, useMemo } from "react";
import { useWorkspaces } from "../../workspaces/hooks/useWorkspaces";
import type { AppSettings, WorkspaceInfo } from "../../../types";
import type { DebugEntry } from "../../../types";
import { useWorkspaceDialogs } from "./useWorkspaceDialogs";
import { isMobilePlatform } from "../../../utils/platformPaths";
import { createTranslator } from "@/i18n";

type WorkspaceControllerOptions = {
  appSettings: AppSettings;
  addDebugEntry: (entry: DebugEntry) => void;
  queueSaveSettings: (next: AppSettings) => Promise<AppSettings>;
};

export function useWorkspaceController({
  appSettings,
  addDebugEntry,
  queueSaveSettings,
}: WorkspaceControllerOptions) {
  const workspaceCore = useWorkspaces({
    onDebug: addDebugEntry,
    appSettings,
    onUpdateAppSettings: queueSaveSettings,
  });

  const {
    workspaces,
    addRemoteHarnessWorkspace: addRemoteHarnessWorkspaceCore,
    addWorkspacesFromPaths: addWorkspacesFromPathsCore,
    removeWorkspace: removeWorkspaceCore,
    removeWorktree: removeWorktreeCore,
  } = workspaceCore;
  const workspaceDialogTranslator = useMemo(
    () => createTranslator(appSettings.languagePreference).t,
    [appSettings.languagePreference],
  );

  const {
    addWorkspacePrompt,
    requestAddWorkspace,
    updateAddWorkspacePrompt,
    chooseAddWorkspaceLocalPaths,
    chooseAddWorkspaceRemoteLocalProject,
    cancelAddWorkspacePrompt,
    submitAddWorkspacePrompt,
    requestWorkspacePaths,
    mobileRemoteWorkspacePathPrompt,
    updateMobileRemoteWorkspacePathInput,
    cancelMobileRemoteWorkspacePathPrompt,
    submitMobileRemoteWorkspacePathPrompt,
    appendMobileRemoteWorkspacePathFromRecent,
    rememberRecentMobileRemoteWorkspacePaths,
    showAddWorkspacesResult,
    confirmWorkspaceRemoval,
    confirmWorktreeRemoval,
    showWorkspaceRemovalError,
    showWorktreeRemovalError,
  } = useWorkspaceDialogs({ t: workspaceDialogTranslator });

  const runAddWorkspacesFromPaths = useCallback(
    async (
      paths: string[],
      options?: { rememberMobileRemoteRecents?: boolean },
    ) => {
      const result = await addWorkspacesFromPathsCore(paths);
      await showAddWorkspacesResult(result);
      if (options?.rememberMobileRemoteRecents && result.added.length > 0) {
        rememberRecentMobileRemoteWorkspacePaths(result.added.map((entry) => entry.path));
      }
      return result;
    },
    [
      addWorkspacesFromPathsCore,
      rememberRecentMobileRemoteWorkspacePaths,
      showAddWorkspacesResult,
    ],
  );

  const addWorkspacesFromPaths = useCallback(
    async (paths: string[]): Promise<WorkspaceInfo | null> => {
      const result = await runAddWorkspacesFromPaths(paths);
      return result.firstAdded;
    },
    [runAddWorkspacesFromPaths],
  );

  const addWorkspace = useCallback(async (): Promise<WorkspaceInfo | null> => {
    const submission = await requestAddWorkspace();
    if (!submission) {
      return null;
    }
    if (submission.mode === "remoteHarness") {
      return addRemoteHarnessWorkspaceCore(submission.input);
    }
    const result = await runAddWorkspacesFromPaths(submission.paths, {
      rememberMobileRemoteRecents: isMobilePlatform() && appSettings.backendMode === "remote",
    });
    return result.firstAdded;
  }, [
    addRemoteHarnessWorkspaceCore,
    appSettings.backendMode,
    requestAddWorkspace,
    runAddWorkspacesFromPaths,
  ]);

  const removeWorkspace = useCallback(
    async (workspaceId: string) => {
      const confirmed = await confirmWorkspaceRemoval(workspaces, workspaceId);
      if (!confirmed) {
        return;
      }
      try {
        await removeWorkspaceCore(workspaceId);
      } catch (error) {
        await showWorkspaceRemovalError(error);
      }
    },
    [confirmWorkspaceRemoval, removeWorkspaceCore, showWorkspaceRemovalError, workspaces],
  );

  const removeWorktree = useCallback(
    async (workspaceId: string) => {
      const confirmed = await confirmWorktreeRemoval(workspaces, workspaceId);
      if (!confirmed) {
        return;
      }
      try {
        await removeWorktreeCore(workspaceId);
      } catch (error) {
        await showWorktreeRemovalError(error);
      }
    },
    [confirmWorktreeRemoval, removeWorktreeCore, showWorktreeRemovalError, workspaces],
  );

  return {
    ...workspaceCore,
    addWorkspace,
    addWorkspacesFromPaths,
    addWorkspacePrompt,
    updateAddWorkspacePrompt,
    chooseAddWorkspaceLocalPaths,
    chooseAddWorkspaceRemoteLocalProject,
    cancelAddWorkspacePrompt,
    submitAddWorkspacePrompt,
    requestWorkspacePaths,
    mobileRemoteWorkspacePathPrompt,
    updateMobileRemoteWorkspacePathInput,
    cancelMobileRemoteWorkspacePathPrompt,
    submitMobileRemoteWorkspacePathPrompt,
    appendMobileRemoteWorkspacePathFromRecent,
    removeWorkspace,
    removeWorktree,
  };
}
