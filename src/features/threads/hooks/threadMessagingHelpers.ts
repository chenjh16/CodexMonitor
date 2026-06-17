import type {
  AccessMode,
  AppMention,
  ComposerSendIntent,
  RateLimitSnapshot,
  ReviewTarget,
  ServiceTier,
} from "@/types";
import { createTranslator, type Translator } from "@/i18n";
import { clampThreadName } from "@threads/utils/threadNaming";
import { formatRelativeTime } from "@utils/time";

export type SendMessageOptions = {
  skipPromptExpansion?: boolean;
  model?: string | null;
  effort?: string | null;
  serviceTier?: ServiceTier | null | undefined;
  collaborationMode?: Record<string, unknown> | null;
  accessMode?: AccessMode;
  appMentions?: AppMention[];
  sendIntent?: ComposerSendIntent;
};

type FastCommandAction = "toggle" | "on" | "off" | "status" | "invalid";

type ResolveSendMessageOptionsArgs = {
  options?: SendMessageOptions;
  defaults: {
    accessMode?: AccessMode;
    model?: string | null;
    effort?: string | null;
    serviceTier?: ServiceTier | null | undefined;
    collaborationMode?: Record<string, unknown> | null;
    steerEnabled: boolean;
    isProcessing: boolean;
    activeTurnId: string | null;
  };
};

export type ResolvedSendMessageOptions = {
  resolvedModel?: string | null;
  resolvedEffort?: string | null;
  resolvedServiceTier?: ServiceTier | null | undefined;
  sanitizedCollaborationMode: Record<string, unknown> | null;
  resolvedAccessMode?: AccessMode;
  appMentions: AppMention[];
  sendIntent: ComposerSendIntent;
  shouldSteer: boolean;
  requestMode: "start" | "steer";
};

export type TurnStartPayload = {
  model?: string | null;
  effort?: string | null;
  serviceTier?: ServiceTier | null | undefined;
  collaborationMode?: Record<string, unknown> | null;
  accessMode?: AccessMode;
  images?: string[];
  appMentions?: AppMention[];
};

export type CommandResponseLabels = {
  statusTitle: string;
  model: string;
  default: string;
  fastMode: string;
  on: string;
  off: string;
  reasoningEffort: string;
  access: string;
  current: string;
  collaboration: string;
  sessionUsage: string;
  weeklyUsage: string;
  resets: (time: string) => string;
  credits: string;
  unlimited: string;
  mcpTools: string;
  noMcpServers: string;
  auth: string;
  tools: string;
  none: string;
  resourcesTemplates: (resources: number, templates: number) => string;
  apps: string;
  noApps: string;
  connected: string;
  canBeInstalled: string;
};

const DEFAULT_COMMAND_RESPONSE_LABELS: CommandResponseLabels = {
  statusTitle: "Session status:",
  model: "Model",
  default: "default",
  fastMode: "Fast mode",
  on: "on",
  off: "off",
  reasoningEffort: "Reasoning effort",
  access: "Access",
  current: "current",
  collaboration: "Collaboration",
  sessionUsage: "Session usage",
  weeklyUsage: "Weekly usage",
  resets: (time) => `resets ${time}`,
  credits: "Credits",
  unlimited: "unlimited",
  mcpTools: "MCP tools:",
  noMcpServers: "No MCP servers configured.",
  auth: "auth",
  tools: "tools",
  none: "none",
  resourcesTemplates: (resources, templates) =>
    `resources: ${resources}, templates: ${templates}`,
  apps: "Apps:",
  noApps: "No apps available.",
  connected: "connected",
  canBeInstalled: "can be installed",
};

const fallbackTranslator = createTranslator("system").t;

export function buildReviewThreadTitle(
  target: ReviewTarget,
  t: Translator = fallbackTranslator,
): string | null {
  if (target.type === "commit") {
    const shortSha = target.sha.trim().slice(0, 7);
    const title = target.title?.trim() ?? "";
    if (shortSha && title) {
      return clampThreadName(
        t((messages) => messages.git.reviewShaTitle, { sha: shortSha, title }),
      );
    }
    if (shortSha) {
      return clampThreadName(
        t((messages) => messages.git.reviewShortSha, { sha: shortSha }),
      );
    }
    return clampThreadName(t((messages) => messages.git.reviewCommit));
  }
  if (target.type === "baseBranch") {
    return clampThreadName(
      t((messages) => messages.git.reviewBranch, { branch: target.branch }),
    );
  }
  if (target.type === "uncommittedChanges") {
    return t((messages) => messages.git.reviewWorkingTree);
  }
  return null;
}

export function isStaleSteerTurnError(message: string): boolean {
  const normalized = message.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  if (normalized.includes("no active turn")) {
    return true;
  }
  return normalized.includes("active turn") && normalized.includes("not found");
}

export function parseFastCommand(text: string): FastCommandAction {
  const arg = text.replace(/^\/fast\b/i, "").trim().toLowerCase();
  if (!arg) {
    return "toggle";
  }
  if (arg === "on") {
    return "on";
  }
  if (arg === "off") {
    return "off";
  }
  if (arg === "status") {
    return "status";
  }
  return "invalid";
}

export function resolveSendMessageOptions({
  options,
  defaults,
}: ResolveSendMessageOptionsArgs): ResolvedSendMessageOptions {
  const resolvedModel =
    options?.model !== undefined ? options.model : defaults.model;
  const resolvedEffort =
    options?.effort !== undefined ? options.effort : defaults.effort;
  const resolvedServiceTier =
    options?.serviceTier !== undefined ? options.serviceTier : defaults.serviceTier;
  const resolvedCollaborationMode =
    options?.collaborationMode !== undefined
      ? options.collaborationMode
      : defaults.collaborationMode;
  const sanitizedCollaborationMode =
    resolvedCollaborationMode &&
    typeof resolvedCollaborationMode === "object" &&
    "settings" in resolvedCollaborationMode
      ? resolvedCollaborationMode
      : null;
  const resolvedAccessMode =
    options?.accessMode !== undefined ? options.accessMode : defaults.accessMode;
  const appMentions = options?.appMentions ?? [];
  const sendIntent = options?.sendIntent ?? "default";
  const canSteerCurrentTurn =
    defaults.isProcessing && defaults.steerEnabled && Boolean(defaults.activeTurnId);
  const shouldSteer =
    sendIntent === "steer"
      ? canSteerCurrentTurn
      : sendIntent === "queue"
        ? false
        : canSteerCurrentTurn;

  return {
    resolvedModel,
    resolvedEffort,
    resolvedServiceTier,
    sanitizedCollaborationMode,
    resolvedAccessMode,
    appMentions,
    sendIntent,
    shouldSteer,
    requestMode: shouldSteer ? "steer" : "start",
  };
}

export function buildTurnStartPayload({
  model,
  effort,
  serviceTier,
  collaborationMode,
  accessMode,
  images,
  appMentions,
}: {
  model?: string | null;
  effort?: string | null;
  serviceTier?: ServiceTier | null | undefined;
  collaborationMode?: Record<string, unknown> | null;
  accessMode?: AccessMode;
  images: string[];
  appMentions: AppMention[];
}): TurnStartPayload {
  const payload: TurnStartPayload = {
    model,
    effort,
    collaborationMode,
    accessMode,
    images,
  };
  if (serviceTier !== undefined) {
    payload.serviceTier = serviceTier;
  }
  if (appMentions.length > 0) {
    payload.appMentions = appMentions;
  }
  return payload;
}

function normalizeReset(value?: number | null): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  return value > 1_000_000_000_000 ? value : value * 1000;
}

function resetLabel(value?: number | null): string | null {
  const resetAt = normalizeReset(value);
  return resetAt ? formatRelativeTime(resetAt) : null;
}

function getCollaborationModeId(
  collaborationMode?: Record<string, unknown> | null,
): string {
  if (
    !collaborationMode ||
    typeof collaborationMode !== "object" ||
    !("settings" in collaborationMode) ||
    !collaborationMode.settings ||
    typeof collaborationMode.settings !== "object" ||
    !("id" in collaborationMode.settings)
  ) {
    return "";
  }
  return String(collaborationMode.settings.id ?? "");
}

export function buildStatusLines({
  model,
  serviceTier,
  effort,
  accessMode,
  collaborationMode,
  rateLimits,
  labels = DEFAULT_COMMAND_RESPONSE_LABELS,
}: {
  model?: string | null;
  serviceTier?: ServiceTier | null | undefined;
  effort?: string | null;
  accessMode?: AccessMode;
  collaborationMode?: Record<string, unknown> | null;
  rateLimits: RateLimitSnapshot | null;
  labels?: CommandResponseLabels;
}): string[] {
  const lines = [
    labels.statusTitle,
    `- ${labels.model}: ${model ?? labels.default}`,
    `- ${labels.fastMode}: ${serviceTier === "fast" ? labels.on : labels.off}`,
    `- ${labels.reasoningEffort}: ${effort ?? labels.default}`,
    `- ${labels.access}: ${accessMode ?? labels.current}`,
    `- ${labels.collaboration}: ${
      getCollaborationModeId(collaborationMode) || labels.off
    }`,
  ];

  const primaryUsed = rateLimits?.primary?.usedPercent;
  const secondaryUsed = rateLimits?.secondary?.usedPercent;

  if (typeof primaryUsed === "number") {
    const reset = resetLabel(rateLimits?.primary?.resetsAt);
    lines.push(
      `- ${labels.sessionUsage}: ${Math.round(primaryUsed)}%${
        reset ? ` (${labels.resets(reset)})` : ""
      }`,
    );
  }
  if (typeof secondaryUsed === "number") {
    const reset = resetLabel(rateLimits?.secondary?.resetsAt);
    lines.push(
      `- ${labels.weeklyUsage}: ${Math.round(secondaryUsed)}%${
        reset ? ` (${labels.resets(reset)})` : ""
      }`,
    );
  }

  const credits = rateLimits?.credits ?? null;
  if (credits?.hasCredits) {
    if (credits.unlimited) {
      lines.push(`- ${labels.credits}: ${labels.unlimited}`);
    } else if (credits.balance) {
      lines.push(`- ${labels.credits}: ${credits.balance}`);
    }
  }

  return lines;
}

export function buildMcpStatusLines(
  data: Array<Record<string, unknown>>,
  labels: CommandResponseLabels = DEFAULT_COMMAND_RESPONSE_LABELS,
): string[] {
  const lines: string[] = [labels.mcpTools];
  if (data.length === 0) {
    lines.push(`- ${labels.noMcpServers}`);
    return lines;
  }

  const servers = [...data].sort((a, b) =>
    String(a.name ?? "").localeCompare(String(b.name ?? "")),
  );
  for (const server of servers) {
    const name = String(server.name ?? "unknown");
    const authStatus = server.authStatus ?? server.auth_status ?? null;
    const authLabel =
      typeof authStatus === "string"
        ? authStatus
        : authStatus && typeof authStatus === "object" && "status" in authStatus
          ? String((authStatus as { status?: unknown }).status ?? "")
          : "";
    lines.push(`- ${name}${authLabel ? ` (${labels.auth}: ${authLabel})` : ""}`);

    const toolsRecord =
      server.tools && typeof server.tools === "object"
        ? (server.tools as Record<string, unknown>)
        : {};
    const prefix = `mcp__${name}__`;
    const toolNames = Object.keys(toolsRecord)
      .map((toolName) =>
        toolName.startsWith(prefix) ? toolName.slice(prefix.length) : toolName,
      )
      .sort((a, b) => a.localeCompare(b));
    lines.push(
      toolNames.length > 0
        ? `  ${labels.tools}: ${toolNames.join(", ")}`
        : `  ${labels.tools}: ${labels.none}`,
    );

    const resources = Array.isArray(server.resources) ? server.resources.length : 0;
    const templates = Array.isArray(server.resourceTemplates)
      ? server.resourceTemplates.length
      : Array.isArray(server.resource_templates)
        ? server.resource_templates.length
        : 0;
    if (resources > 0 || templates > 0) {
      lines.push(`  ${labels.resourcesTemplates(resources, templates)}`);
    }
  }

  return lines;
}

export function buildAppsLines(
  data: Array<Record<string, unknown>>,
  labels: CommandResponseLabels = DEFAULT_COMMAND_RESPONSE_LABELS,
): string[] {
  const lines: string[] = [labels.apps];
  if (data.length === 0) {
    lines.push(`- ${labels.noApps}`);
    return lines;
  }

  const apps = [...data].sort((a, b) =>
    String(a.name ?? "").localeCompare(String(b.name ?? "")),
  );
  for (const app of apps) {
    const name = String(app.name ?? app.id ?? "unknown");
    const appId = String(app.id ?? "");
    const isAccessible = Boolean(app.isAccessible ?? app.is_accessible ?? false);
    const status = isAccessible ? labels.connected : labels.canBeInstalled;
    const description =
      typeof app.description === "string" && app.description.trim().length > 0
        ? app.description.trim()
        : "";
    lines.push(
      `- ${name}${appId ? ` (${appId})` : ""} — ${status}${description ? `: ${description}` : ""}`,
    );

    const installUrl =
      typeof app.installUrl === "string"
        ? app.installUrl
        : typeof app.install_url === "string"
          ? app.install_url
          : "";
    if (!isAccessible && installUrl) {
      lines.push(`  install: ${installUrl}`);
    }
  }

  return lines;
}
