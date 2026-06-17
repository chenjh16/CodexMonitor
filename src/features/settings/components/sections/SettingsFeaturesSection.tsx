import type { CodexFeature } from "@/types";
import {
  SettingsSection,
  SettingsSubsection,
  SettingsToggleRow,
  SettingsToggleSwitch,
} from "@/features/design-system/components/settings/SettingsPrimitives";
import type { SettingsFeaturesSectionProps } from "@settings/hooks/useSettingsFeaturesSection";
import { fileManagerName, openInFileManagerLabel } from "@utils/platformPaths";
import { useTranslation, type TranslationSelector, type Translator } from "@/i18n";

const FEATURE_DESCRIPTION_FALLBACKS: Record<string, TranslationSelector> = {
  undo: (messages) => messages.settings.featuresSection.fallbacks.undo,
  shell_tool: (messages) => messages.settings.featuresSection.fallbacks.shellTool,
  unified_exec: (messages) =>
    messages.settings.featuresSection.fallbacks.unifiedExec,
  shell_snapshot: (messages) =>
    messages.settings.featuresSection.fallbacks.shellSnapshot,
  js_repl: (messages) => messages.settings.featuresSection.fallbacks.jsRepl,
  js_repl_tools_only: (messages) =>
    messages.settings.featuresSection.fallbacks.jsReplToolsOnly,
  web_search_request: (messages) =>
    messages.settings.featuresSection.fallbacks.webSearchRequest,
  web_search_cached: (messages) =>
    messages.settings.featuresSection.fallbacks.webSearchCached,
  search_tool: (messages) => messages.settings.featuresSection.fallbacks.searchTool,
  runtime_metrics: (messages) =>
    messages.settings.featuresSection.fallbacks.runtimeMetrics,
  sqlite: (messages) => messages.settings.featuresSection.fallbacks.sqlite,
  memory_tool: (messages) => messages.settings.featuresSection.fallbacks.memoryTool,
  child_agents_md: (messages) =>
    messages.settings.featuresSection.fallbacks.childAgentsMd,
  apply_patch_freeform: (messages) =>
    messages.settings.featuresSection.fallbacks.applyPatchFreeform,
  use_linux_sandbox_bwrap: (messages) =>
    messages.settings.featuresSection.fallbacks.useLinuxSandboxBwrap,
  request_rule: (messages) => messages.settings.featuresSection.fallbacks.requestRule,
  experimental_windows_sandbox: (messages) =>
    messages.settings.featuresSection.fallbacks.experimentalWindowsSandbox,
  elevated_windows_sandbox: (messages) =>
    messages.settings.featuresSection.fallbacks.elevatedWindowsSandbox,
  remote_models: (messages) =>
    messages.settings.featuresSection.fallbacks.remoteModels,
  powershell_utf8: (messages) =>
    messages.settings.featuresSection.fallbacks.powershellUtf8,
  enable_request_compression: (messages) =>
    messages.settings.featuresSection.fallbacks.enableRequestCompression,
  apps: (messages) => messages.settings.featuresSection.fallbacks.apps,
  apps_mcp_gateway: (messages) =>
    messages.settings.featuresSection.fallbacks.appsMcpGateway,
  skill_mcp_dependency_install: (messages) =>
    messages.settings.featuresSection.fallbacks.skillMcpDependencyInstall,
  skill_env_var_dependency_prompt: (messages) =>
    messages.settings.featuresSection.fallbacks.skillEnvVarDependencyPrompt,
  steer: (messages) => messages.settings.featuresSection.fallbacks.steer,
  collaboration_modes: (messages) =>
    messages.settings.featuresSection.fallbacks.collaborationModes,
  personality: (messages) => messages.settings.featuresSection.fallbacks.personality,
  responses_websockets: (messages) =>
    messages.settings.featuresSection.fallbacks.responsesWebsockets,
  responses_websockets_v2: (messages) =>
    messages.settings.featuresSection.fallbacks.responsesWebsocketsV2,
};

function formatFeatureLabel(feature: CodexFeature): string {
  const displayName = feature.displayName?.trim();
  if (displayName) {
    return displayName;
  }
  return feature.name
    .split("_")
    .filter((part) => part.length > 0)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function featureSubtitle(feature: CodexFeature, t: Translator): string {
  if (feature.description?.trim()) {
    return feature.description;
  }
  if (feature.announcement?.trim()) {
    return feature.announcement;
  }
  const fallbackDescription = FEATURE_DESCRIPTION_FALLBACKS[feature.name];
  if (fallbackDescription) {
    return t(fallbackDescription);
  }
  if (feature.stage === "deprecated") {
    return t((messages) => messages.settings.featuresSection.deprecatedFallback);
  }
  if (feature.stage === "removed") {
    return t((messages) => messages.settings.featuresSection.removedFallback);
  }
  return t((messages) => messages.settings.featuresSection.featureKey, {
    name: feature.name,
  });
}

export function SettingsFeaturesSection({
  appSettings,
  hasFeatureWorkspace,
  openConfigError,
  featureError,
  featuresLoading,
  featureUpdatingKey,
  stableFeatures,
  experimentalFeatures,
  hasDynamicFeatureRows,
  onOpenConfig,
  onToggleCodexFeature,
  onUpdateAppSettings,
}: SettingsFeaturesSectionProps) {
  const { t } = useTranslation();

  return (
    <SettingsSection
      title={t((messages) => messages.settings.featuresSection.title)}
      subtitle={t((messages) => messages.settings.featuresSection.subtitle)}
    >
      <SettingsToggleRow
        title={t((messages) => messages.settings.featuresSection.configFile)}
        subtitle={t((messages) => messages.settings.featuresSection.openConfigSubtitle, {
          fileManager: fileManagerName(),
        })}
      >
        <button type="button" className="ghost" onClick={onOpenConfig}>
          {openInFileManagerLabel()}
        </button>
      </SettingsToggleRow>
      {openConfigError && <div className="settings-help">{openConfigError}</div>}
      <SettingsSubsection
        title={t((messages) => messages.settings.featuresSection.stableFeatures)}
        subtitle={t(
          (messages) => messages.settings.featuresSection.stableFeaturesSubtitle,
        )}
      />
      <SettingsToggleRow
        title={t((messages) => messages.settings.featuresSection.personality)}
        subtitle={
          <>
            {t((messages) => messages.settings.featuresSection.personalitySubtitle)}
          </>
        }
      >
        <select
          id="features-personality-select"
          className="settings-select"
          value={appSettings.personality}
          onChange={(event) =>
            void onUpdateAppSettings({
              ...appSettings,
              personality: event.target.value as (typeof appSettings)["personality"],
            })
          }
          aria-label={t((messages) => messages.settings.featuresSection.personality)}
        >
          <option value="friendly">
            {t((messages) => messages.settings.featuresSection.friendly)}
          </option>
          <option value="pragmatic">
            {t((messages) => messages.settings.featuresSection.pragmatic)}
          </option>
        </select>
      </SettingsToggleRow>
      <SettingsToggleRow
        title={t((messages) => messages.settings.featuresSection.pauseQueueTitle)}
        subtitle={t((messages) => messages.settings.featuresSection.pauseQueueSubtitle)}
      >
        <SettingsToggleSwitch
          pressed={appSettings.pauseQueuedMessagesWhenResponseRequired}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              pauseQueuedMessagesWhenResponseRequired:
                !appSettings.pauseQueuedMessagesWhenResponseRequired,
            })
          }
        />
      </SettingsToggleRow>
      {stableFeatures.map((feature) => (
        <SettingsToggleRow
          key={feature.name}
          title={formatFeatureLabel(feature)}
          subtitle={featureSubtitle(feature, t)}
        >
          <SettingsToggleSwitch
            pressed={feature.enabled}
            onClick={() => onToggleCodexFeature(feature)}
            disabled={featureUpdatingKey === feature.name}
          />
        </SettingsToggleRow>
      ))}
      {hasFeatureWorkspace &&
        !featuresLoading &&
        !featureError &&
        stableFeatures.length === 0 && (
        <div className="settings-help">
          {t((messages) => messages.settings.featuresSection.noStableFlags)}
        </div>
      )}
      <SettingsSubsection
        title={t((messages) => messages.settings.featuresSection.experimentalFeatures)}
        subtitle={t(
          (messages) =>
            messages.settings.featuresSection.experimentalFeaturesSubtitle,
        )}
      />
      {experimentalFeatures.map((feature) => (
        <SettingsToggleRow
          key={feature.name}
          title={formatFeatureLabel(feature)}
          subtitle={featureSubtitle(feature, t)}
        >
          <SettingsToggleSwitch
            pressed={feature.enabled}
            onClick={() => onToggleCodexFeature(feature)}
            disabled={featureUpdatingKey === feature.name}
          />
        </SettingsToggleRow>
      ))}
      {hasFeatureWorkspace &&
        !featuresLoading &&
        !featureError &&
        hasDynamicFeatureRows &&
        experimentalFeatures.length === 0 && (
          <div className="settings-help">
            {t((messages) => messages.settings.featuresSection.noExperimentalFlags)}
          </div>
        )}
      {featuresLoading && (
        <div className="settings-help">
          {t((messages) => messages.settings.featuresSection.loadingFlags)}
        </div>
      )}
      {!hasFeatureWorkspace && !featuresLoading && (
        <div className="settings-help">
          {t((messages) => messages.settings.featuresSection.connectWorkspace)}
        </div>
      )}
      {featureError && <div className="settings-help">{featureError}</div>}
    </SettingsSection>
  );
}
