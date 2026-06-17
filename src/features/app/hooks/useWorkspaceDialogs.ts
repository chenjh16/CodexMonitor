import { useCallback, useEffect, useRef, useState } from "react";
import { ask, message } from "@tauri-apps/plugin-dialog";
import type { AddRemoteHarnessWorkspaceInput, WorkspaceInfo } from "../../../types";
import { isMobilePlatform } from "../../../utils/platformPaths";
import { pickWorkspacePath, pickWorkspacePaths } from "../../../services/tauri";
import type { AddWorkspacesFromPathsResult } from "../../workspaces/hooks/useWorkspaceCrud";
import { countLabel, createTranslator, type Translator } from "@/i18n";

const RECENT_REMOTE_WORKSPACE_PATHS_STORAGE_KEY = "mobile-remote-workspace-recent-paths";
const RECENT_REMOTE_WORKSPACE_PATHS_LIMIT = 5;

function parseWorkspacePathInput(value: string) {
  const stripWrappingQuotes = (entry: string) => {
    const trimmed = entry.trim();
    if (trimmed.length < 2) {
      return trimmed;
    }
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === "'" || first === '"') && first === last) {
      return trimmed.slice(1, -1).trim();
    }
    return trimmed;
  };

  return value
    .split(/\r?\n|,|;/)
    .map((entry) => stripWrappingQuotes(entry))
    .filter(Boolean);
}

function appendPathIfMissing(value: string, path: string) {
  const trimmedPath = path.trim();
  if (!trimmedPath) {
    return value;
  }
  const entries = parseWorkspacePathInput(value);
  if (entries.includes(trimmedPath)) {
    return value;
  }
  return [...entries, trimmedPath].join("\n");
}

function loadRecentRemoteWorkspacePaths(): string[] {
  if (typeof window === "undefined") {
    return [];
  }
  const raw = window.localStorage.getItem(RECENT_REMOTE_WORKSPACE_PATHS_STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((entry): entry is string => typeof entry === "string")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .slice(0, RECENT_REMOTE_WORKSPACE_PATHS_LIMIT);
  } catch {
    return [];
  }
}

function persistRecentRemoteWorkspacePaths(paths: string[]) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(
    RECENT_REMOTE_WORKSPACE_PATHS_STORAGE_KEY,
    JSON.stringify(paths),
  );
}

function mergeRecentRemoteWorkspacePaths(current: string[], nextPaths: string[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  const push = (entry: string) => {
    const trimmed = entry.trim();
    if (!trimmed || seen.has(trimmed)) {
      return;
    }
    seen.add(trimmed);
    merged.push(trimmed);
  };
  nextPaths.forEach(push);
  current.forEach(push);
  return merged.slice(0, RECENT_REMOTE_WORKSPACE_PATHS_LIMIT);
}

type MobileRemoteWorkspacePathPromptState = {
  value: string;
  error: string | null;
  recentPaths: string[];
} | null;

export type AddWorkspaceSubmission =
  | { mode: "local"; paths: string[] }
  | { mode: "remoteHarness"; input: AddRemoteHarnessWorkspaceInput };

export type AddWorkspacePromptState = {
  mode: "local" | "remoteHarness";
  localPaths: string;
  localProjectPath: string;
  remoteHost: string;
  remoteProjectPath: string;
  laptopAlias: string;
  localSshUser: string;
  reversePort: string;
  remoteCodexBin: string;
  remoteCodexArgs: string;
  remoteCodexHome: string;
  mountOptions: string;
  allowBypassSandbox: boolean;
  error: string | null;
  isSubmitting: boolean;
} | null;

const DEFAULT_REMOTE_HARNESS_PORT = "4022";
const DEFAULT_REMOTE_HARNESS_ALIAS = "codex-monitor-local";
const DEFAULT_REMOTE_HARNESS_MOUNT_OPTIONS =
  "reconnect,ServerAliveInterval=15,ServerAliveCountMax=3,follow_symlinks";
const fallbackTranslator = createTranslator("system").t;

type UseWorkspaceDialogsOptions = {
  t?: Translator;
};

export function useWorkspaceDialogs({
  t = fallbackTranslator,
}: UseWorkspaceDialogsOptions = {}) {
  const [addWorkspacePrompt, setAddWorkspacePrompt] =
    useState<AddWorkspacePromptState>(null);
  const addWorkspacePromptResolveRef = useRef<
    ((submission: AddWorkspaceSubmission | null) => void) | null
  >(null);
  const [recentMobileRemoteWorkspacePaths, setRecentMobileRemoteWorkspacePaths] = useState<
    string[]
  >(() => loadRecentRemoteWorkspacePaths());
  const [mobileRemoteWorkspacePathPrompt, setMobileRemoteWorkspacePathPrompt] =
    useState<MobileRemoteWorkspacePathPromptState>(null);
  const mobileRemoteWorkspacePathResolveRef = useRef<((paths: string[]) => void) | null>(
    null,
  );

  const resolveAddWorkspaceRequest = useCallback(
    (submission: AddWorkspaceSubmission | null) => {
      const resolve = addWorkspacePromptResolveRef.current;
      addWorkspacePromptResolveRef.current = null;
      if (resolve) {
        resolve(submission);
      }
    },
    [],
  );

  const requestAddWorkspace = useCallback(() => {
    if (addWorkspacePromptResolveRef.current) {
      resolveAddWorkspaceRequest(null);
    }
    setAddWorkspacePrompt({
      mode: "local",
      localPaths: "",
      localProjectPath: "",
      remoteHost: "",
      remoteProjectPath: "",
      laptopAlias: DEFAULT_REMOTE_HARNESS_ALIAS,
      localSshUser: "",
      reversePort: DEFAULT_REMOTE_HARNESS_PORT,
      remoteCodexBin: "codex",
      remoteCodexArgs: "",
      remoteCodexHome: "",
      mountOptions: DEFAULT_REMOTE_HARNESS_MOUNT_OPTIONS,
      allowBypassSandbox: false,
      error: null,
      isSubmitting: false,
    });
    return new Promise<AddWorkspaceSubmission | null>((resolve) => {
      addWorkspacePromptResolveRef.current = resolve;
    });
  }, [resolveAddWorkspaceRequest]);

  const updateAddWorkspacePrompt = useCallback(
    (patch: Partial<NonNullable<AddWorkspacePromptState>>) => {
      setAddWorkspacePrompt((prev) =>
        prev
          ? {
              ...prev,
              ...patch,
              error: patch.error === undefined ? null : patch.error,
            }
          : prev,
      );
    },
    [],
  );

  const chooseAddWorkspaceLocalPaths = useCallback(async () => {
    const paths = await pickWorkspacePaths();
    if (paths.length === 0) {
      return;
    }
    setAddWorkspacePrompt((prev) =>
      prev
        ? {
            ...prev,
            localPaths: paths.join("\n"),
            error: null,
          }
        : prev,
    );
  }, []);

  const chooseAddWorkspaceRemoteLocalProject = useCallback(async () => {
    const path = await pickWorkspacePath();
    if (!path) {
      return;
    }
    setAddWorkspacePrompt((prev) =>
      prev
        ? {
            ...prev,
            localProjectPath: path,
            error: null,
          }
        : prev,
    );
  }, []);

  const cancelAddWorkspacePrompt = useCallback(() => {
    setAddWorkspacePrompt(null);
    resolveAddWorkspaceRequest(null);
  }, [resolveAddWorkspaceRequest]);

  const submitAddWorkspacePrompt = useCallback(() => {
    if (!addWorkspacePrompt) {
      return;
    }
    if (addWorkspacePrompt.mode === "local") {
      const paths = parseWorkspacePathInput(addWorkspacePrompt.localPaths);
      if (paths.length === 0) {
        setAddWorkspacePrompt((prev) =>
          prev
            ? {
                ...prev,
                error: t((messages) => messages.addWorkspace.errors.chooseLocalFolder),
              }
            : prev,
        );
        return;
      }
      setAddWorkspacePrompt(null);
      resolveAddWorkspaceRequest({ mode: "local", paths });
      return;
    }

    const localProjectPath = addWorkspacePrompt.localProjectPath.trim();
    const remoteHost = addWorkspacePrompt.remoteHost.trim();
    const remoteProjectPath = addWorkspacePrompt.remoteProjectPath.trim();
    const reversePortText = addWorkspacePrompt.reversePort.trim();
    const reversePort = Number.parseInt(reversePortText, 10);
    if (!localProjectPath) {
      setAddWorkspacePrompt((prev) =>
        prev
          ? {
              ...prev,
              error: t((messages) => messages.addWorkspace.errors.chooseRemoteLocalProject),
            }
          : prev,
      );
      return;
    }
    if (!remoteHost) {
      setAddWorkspacePrompt((prev) =>
        prev
          ? {
              ...prev,
              error: t((messages) => messages.addWorkspace.errors.remoteSshTargetRequired),
            }
          : prev,
      );
      return;
    }
    if (!remoteProjectPath) {
      setAddWorkspacePrompt((prev) =>
        prev
          ? {
              ...prev,
              error: t((messages) => messages.addWorkspace.errors.remoteMountPathRequired),
            }
          : prev,
      );
      return;
    }
    if (!Number.isInteger(reversePort) || reversePort < 1 || reversePort > 65535) {
      setAddWorkspacePrompt((prev) =>
        prev
          ? {
              ...prev,
              error: t((messages) => messages.addWorkspace.errors.reversePortRange),
            }
          : prev,
      );
      return;
    }

    setAddWorkspacePrompt((prev) =>
      prev ? { ...prev, isSubmitting: true, error: null } : prev,
    );
    resolveAddWorkspaceRequest({
      mode: "remoteHarness",
      input: {
        localProjectPath,
        remoteHost,
        remoteProjectPath,
        laptopAlias: addWorkspacePrompt.laptopAlias.trim() || null,
        localSshUser: addWorkspacePrompt.localSshUser.trim() || null,
        reversePort,
        remoteCodexBin: addWorkspacePrompt.remoteCodexBin.trim() || null,
        remoteCodexArgs: addWorkspacePrompt.remoteCodexArgs.trim() || null,
        remoteCodexHome: addWorkspacePrompt.remoteCodexHome.trim() || null,
        mountOptions: addWorkspacePrompt.mountOptions.trim() || null,
        allowBypassSandbox: addWorkspacePrompt.allowBypassSandbox,
      },
    });
    setAddWorkspacePrompt(null);
  }, [addWorkspacePrompt, resolveAddWorkspaceRequest, t]);

  const resolveMobileRemoteWorkspacePathRequest = useCallback((paths: string[]) => {
    const resolve = mobileRemoteWorkspacePathResolveRef.current;
    mobileRemoteWorkspacePathResolveRef.current = null;
    if (resolve) {
      resolve(paths);
    }
  }, []);

  const requestMobileRemoteWorkspacePaths = useCallback(() => {
    if (mobileRemoteWorkspacePathResolveRef.current) {
      resolveMobileRemoteWorkspacePathRequest([]);
    }

    setMobileRemoteWorkspacePathPrompt({
      value: "",
      error: null,
      recentPaths: recentMobileRemoteWorkspacePaths,
    });

    return new Promise<string[]>((resolve) => {
      mobileRemoteWorkspacePathResolveRef.current = resolve;
    });
  }, [recentMobileRemoteWorkspacePaths, resolveMobileRemoteWorkspacePathRequest]);

  const updateMobileRemoteWorkspacePathInput = useCallback((value: string) => {
    setMobileRemoteWorkspacePathPrompt((prev) =>
      prev
        ? {
            ...prev,
            value,
            error: null,
          }
        : prev,
    );
  }, []);

  const cancelMobileRemoteWorkspacePathPrompt = useCallback(() => {
    setMobileRemoteWorkspacePathPrompt(null);
    resolveMobileRemoteWorkspacePathRequest([]);
  }, [resolveMobileRemoteWorkspacePathRequest]);

  const appendMobileRemoteWorkspacePathFromRecent = useCallback((path: string) => {
    setMobileRemoteWorkspacePathPrompt((prev) =>
      prev
        ? {
            ...prev,
            value: appendPathIfMissing(prev.value, path),
            error: null,
          }
        : prev,
    );
  }, []);

  const rememberRecentMobileRemoteWorkspacePaths = useCallback((paths: string[]) => {
    setRecentMobileRemoteWorkspacePaths((prev) => {
      const next = mergeRecentRemoteWorkspacePaths(prev, paths);
      persistRecentRemoteWorkspacePaths(next);
      return next;
    });
    setMobileRemoteWorkspacePathPrompt((prev) =>
      prev
        ? {
            ...prev,
            recentPaths: mergeRecentRemoteWorkspacePaths(prev.recentPaths, paths),
          }
        : prev,
    );
  }, []);

  const submitMobileRemoteWorkspacePathPrompt = useCallback(() => {
    if (!mobileRemoteWorkspacePathPrompt) {
      return;
    }
    const paths = parseWorkspacePathInput(mobileRemoteWorkspacePathPrompt.value);
    if (paths.length === 0) {
      setMobileRemoteWorkspacePathPrompt((prev) =>
        prev
          ? {
              ...prev,
              error: t((messages) => messages.addWorkspace.errors.absolutePathRequired),
            }
          : prev,
      );
      return;
    }
    setMobileRemoteWorkspacePathPrompt(null);
    resolveMobileRemoteWorkspacePathRequest(paths);
  }, [mobileRemoteWorkspacePathPrompt, resolveMobileRemoteWorkspacePathRequest, t]);

  useEffect(() => {
    return () => {
      resolveAddWorkspaceRequest(null);
      resolveMobileRemoteWorkspacePathRequest([]);
    };
  }, [resolveAddWorkspaceRequest, resolveMobileRemoteWorkspacePathRequest]);

  const requestWorkspacePaths = useCallback(async (backendMode?: string) => {
    if (isMobilePlatform() && backendMode === "remote") {
      return requestMobileRemoteWorkspacePaths();
    }
    return pickWorkspacePaths();
  }, [requestMobileRemoteWorkspacePaths]);

  const showAddWorkspacesResult = useCallback(
    async (result: AddWorkspacesFromPathsResult) => {
      const hasIssues =
        result.skippedExisting.length > 0 ||
        result.skippedInvalid.length > 0 ||
        result.failures.length > 0;
      if (!hasIssues) {
        return;
      }

      const lines: string[] = [];
      const workspaceLabel = (count: number) =>
        countLabel(
          count,
          (messages) => messages.addWorkspace.result.workspaceOne,
          (messages) => messages.addWorkspace.result.workspaceOther,
          t,
        );
      const pathLabel = (count: number) =>
        countLabel(
          count,
          (messages) => messages.addWorkspace.result.pathOne,
          (messages) => messages.addWorkspace.result.pathOther,
          t,
        );
      lines.push(
        t((messages) => messages.addWorkspace.result.addedWorkspaces, {
          count: result.added.length,
          workspace: workspaceLabel(result.added.length),
        }),
      );
      if (result.skippedExisting.length > 0) {
        lines.push(
          t((messages) => messages.addWorkspace.result.skippedExisting, {
            count: result.skippedExisting.length,
            workspace: workspaceLabel(result.skippedExisting.length),
          }),
        );
      }
      if (result.skippedInvalid.length > 0) {
        lines.push(
          t((messages) => messages.addWorkspace.result.skippedInvalid, {
            count: result.skippedInvalid.length,
            path: pathLabel(result.skippedInvalid.length),
          }),
        );
      }
      if (result.failures.length > 0) {
        lines.push(
          t((messages) => messages.addWorkspace.result.failedToAdd, {
            count: result.failures.length,
            workspace: workspaceLabel(result.failures.length),
          }),
        );
        const details = result.failures
          .slice(0, 3)
          .map(({ path, message: failureMessage }) => `- ${path}: ${failureMessage}`);
        if (result.failures.length > 3) {
          details.push(
            `- ${t((messages) => messages.addWorkspace.result.andMore, {
              count: result.failures.length - 3,
            })}`,
          );
        }
        lines.push("");
        lines.push(t((messages) => messages.addWorkspace.result.failures));
        lines.push(...details);
      }

      const title =
        result.failures.length > 0
          ? t((messages) => messages.addWorkspace.result.failedTitle)
          : t((messages) => messages.addWorkspace.result.skippedTitle);
      await message(lines.join("\n"), {
        title,
        kind: result.failures.length > 0 ? "error" : "warning",
      });
    },
    [t],
  );

  const confirmWorkspaceRemoval = useCallback(
    async (workspaces: WorkspaceInfo[], workspaceId: string) => {
      const workspace = workspaces.find((entry) => entry.id === workspaceId);
      const workspaceName =
        workspace?.name || t((messages) => messages.addWorkspace.removal.thisWorkspace);
      const worktreeCount = workspaces.filter(
        (entry) => entry.parentId === workspaceId,
      ).length;
      const worktreeLabel = countLabel(
        worktreeCount,
        (messages) => messages.addWorkspace.removal.worktreeOne,
        (messages) => messages.addWorkspace.removal.worktreeOther,
        t,
      );
      const detail =
        worktreeCount > 0
          ? t((messages) => messages.addWorkspace.removal.deleteWorkspaceWorktreesDetail, {
              count: worktreeCount,
              worktree: worktreeLabel,
            })
          : "";

      return ask(
        t((messages) => messages.addWorkspace.removal.deleteWorkspacePrompt, {
          name: workspaceName,
          detail,
        }),
        {
          title: t((messages) => messages.addWorkspace.removal.deleteWorkspaceTitle),
          kind: "warning",
          okLabel: t((messages) => messages.common.delete),
          cancelLabel: t((messages) => messages.common.cancel),
        },
      );
    },
    [t],
  );

  const confirmWorktreeRemoval = useCallback(
    async (workspaces: WorkspaceInfo[], workspaceId: string) => {
      const workspace = workspaces.find((entry) => entry.id === workspaceId);
      const workspaceName =
        workspace?.name || t((messages) => messages.addWorkspace.removal.thisWorktree);
      return ask(
        t((messages) => messages.addWorkspace.removal.deleteWorktreePrompt, {
          name: workspaceName,
        }),
        {
          title: t((messages) => messages.addWorkspace.removal.deleteWorktreeTitle),
          kind: "warning",
          okLabel: t((messages) => messages.common.delete),
          cancelLabel: t((messages) => messages.common.cancel),
        },
      );
    },
    [t],
  );

  const showWorkspaceRemovalError = useCallback(async (error: unknown) => {
    const errorMessage = error instanceof Error ? error.message : String(error);
    await message(errorMessage, {
      title: t((messages) => messages.addWorkspace.removal.deleteWorkspaceFailed),
      kind: "error",
    });
  }, [t]);

  const showWorktreeRemovalError = useCallback(async (error: unknown) => {
    const errorMessage = error instanceof Error ? error.message : String(error);
    await message(errorMessage, {
      title: t((messages) => messages.addWorkspace.removal.deleteWorktreeFailed),
      kind: "error",
    });
  }, [t]);

  return {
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
  };
}
