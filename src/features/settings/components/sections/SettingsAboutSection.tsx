import { useEffect, useState } from "react";
import type { AppSettings } from "@/types";
import {
  getAppBuildType,
  isMobileRuntime,
  type AppBuildType,
} from "@services/tauri";
import { useUpdater } from "@/features/update/hooks/useUpdater";
import {
  SettingsSection,
  SettingsToggleRow,
  SettingsToggleSwitch,
} from "@/features/design-system/components/settings/SettingsPrimitives";
import { useTranslation } from "@/i18n";

type SettingsAboutSectionProps = {
  appSettings: AppSettings;
  onToggleAutomaticAppUpdateChecks?: () => void;
};

function formatBytes(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return "0 B";
  }
  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

export function SettingsAboutSection({
  appSettings,
  onToggleAutomaticAppUpdateChecks,
}: SettingsAboutSectionProps) {
  const { t } = useTranslation();
  const [appBuildType, setAppBuildType] = useState<AppBuildType | "unknown">("unknown");
  const [updaterEnabled, setUpdaterEnabled] = useState(false);
  const { state: updaterState, checkForUpdates, startUpdate } = useUpdater({
    enabled: updaterEnabled,
    autoCheckOnMount: false,
  });

  useEffect(() => {
    let active = true;
    const loadBuildType = async () => {
      try {
        const value = await getAppBuildType();
        if (active) {
          setAppBuildType(value);
        }
      } catch {
        if (active) {
          setAppBuildType("unknown");
        }
      }
    };
    void loadBuildType();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const detectRuntime = async () => {
      try {
        const mobileRuntime = await isMobileRuntime();
        if (active) {
          setUpdaterEnabled(!mobileRuntime);
        }
      } catch {
        if (active) {
          // In non-Tauri previews we still want local desktop-like behavior.
          setUpdaterEnabled(true);
        }
      }
    };
    void detectRuntime();
    return () => {
      active = false;
    };
  }, []);

  const buildDateValue = __APP_BUILD_DATE__.trim();
  const parsedBuildDate = Date.parse(buildDateValue);
  const buildDateLabel = Number.isNaN(parsedBuildDate)
    ? buildDateValue || t((messages) => messages.settings.about.unknown)
    : new Date(parsedBuildDate).toLocaleString();

  return (
    <SettingsSection
      title={t((messages) => messages.settings.about.title)}
      subtitle={t((messages) => messages.settings.about.subtitle)}
    >
      <div className="settings-field">
        <div className="settings-help">
          {t((messages) => messages.settings.about.version)} <code>{__APP_VERSION__}</code>
        </div>
        <div className="settings-help">
          {t((messages) => messages.settings.about.buildType)} <code>{appBuildType}</code>
        </div>
        <div className="settings-help">
          {t((messages) => messages.settings.about.branch)}{" "}
          <code>{__APP_GIT_BRANCH__ || t((messages) => messages.settings.about.unknown)}</code>
        </div>
        <div className="settings-help">
          {t((messages) => messages.settings.about.commit)}{" "}
          <code>{__APP_COMMIT_HASH__ || t((messages) => messages.settings.about.unknown)}</code>
        </div>
        <div className="settings-help">
          {t((messages) => messages.settings.about.buildDate)} <code>{buildDateLabel}</code>
        </div>
      </div>
      <div className="settings-field">
        <div className="settings-label">
          {t((messages) => messages.settings.about.updates)}
        </div>
        <SettingsToggleRow
          title={t((messages) => messages.settings.about.automaticChecksTitle)}
          subtitle={t((messages) => messages.settings.about.automaticChecksSubtitle)}
        >
          <SettingsToggleSwitch
            pressed={appSettings.automaticAppUpdateChecksEnabled}
            onClick={() => {
              onToggleAutomaticAppUpdateChecks?.();
            }}
          />
        </SettingsToggleRow>
        <div className="settings-help">
          {t((messages) => messages.settings.about.runningVersion, {
            version: __APP_VERSION__,
          })}
        </div>
        {!updaterEnabled && (
          <div className="settings-help">
            {t((messages) => messages.settings.about.unavailable)}
          </div>
        )}

        {updaterState.stage === "error" && (
          <div className="settings-help ds-text-danger">
            {t((messages) => messages.settings.about.failed, {
              error: updaterState.error ?? "",
            })}
          </div>
        )}

        {updaterState.stage === "downloading" ||
        updaterState.stage === "installing" ||
        updaterState.stage === "restarting" ? (
          <div className="settings-help">
            {updaterState.stage === "downloading" ? (
              <>
                {t((messages) => messages.settings.about.downloading)}{" "}
                {updaterState.progress?.totalBytes
                  ? `${Math.round((updaterState.progress.downloadedBytes / updaterState.progress.totalBytes) * 100)}%`
                  : formatBytes(updaterState.progress?.downloadedBytes ?? 0)}
              </>
            ) : updaterState.stage === "installing" ? (
              t((messages) => messages.settings.about.installing)
            ) : (
              t((messages) => messages.settings.about.restarting)
            )}
          </div>
        ) : updaterState.stage === "available" ? (
          <div className="settings-help">
            {t((messages) => messages.settings.about.available, {
              version: updaterState.version ?? "",
            })}
          </div>
        ) : updaterState.stage === "latest" ? (
          <div className="settings-help">
            {t((messages) => messages.settings.about.latest)}
          </div>
        ) : null}

        <div className="settings-controls">
          {updaterState.stage === "available" ? (
            <button
              type="button"
              className="primary"
              disabled={!updaterEnabled}
              onClick={() => void startUpdate()}
            >
              {t((messages) => messages.settings.about.downloadAndInstall)}
            </button>
          ) : (
            <button
              type="button"
              className="ghost"
              disabled={
                !updaterEnabled ||
                updaterState.stage === "checking" ||
                updaterState.stage === "downloading" ||
                updaterState.stage === "installing" ||
                updaterState.stage === "restarting"
              }
              onClick={() => void checkForUpdates({ announceNoUpdate: true })}
            >
              {updaterState.stage === "checking"
                ? t((messages) => messages.settings.about.checking)
                : t((messages) => messages.settings.about.checkForUpdates)}
            </button>
          )}
        </div>
      </div>
    </SettingsSection>
  );
}
