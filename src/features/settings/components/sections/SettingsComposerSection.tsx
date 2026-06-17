import type { AppSettings } from "@/types";
import {
  SettingsSection,
  SettingsToggleRow,
  SettingsToggleSwitch,
} from "@/features/design-system/components/settings/SettingsPrimitives";
import { useTranslation } from "@/i18n";

type ComposerPreset = AppSettings["composerEditorPreset"];

type SettingsComposerSectionProps = {
  appSettings: AppSettings;
  optionKeyLabel: string;
  followUpShortcutLabel: string;
  composerPresetLabels: Record<ComposerPreset, string>;
  onComposerPresetChange: (preset: ComposerPreset) => void;
  onUpdateAppSettings: (next: AppSettings) => Promise<void>;
};

export function SettingsComposerSection({
  appSettings,
  optionKeyLabel,
  followUpShortcutLabel,
  composerPresetLabels,
  onComposerPresetChange,
  onUpdateAppSettings,
}: SettingsComposerSectionProps) {
  const { t } = useTranslation();
  const steerUnavailable = !appSettings.steerEnabled;
  const getPresetLabel = (preset: ComposerPreset, fallback: string) => {
    if (preset === "default") {
      return t((messages) => messages.settings.composer.presetLabels.default);
    }
    if (preset === "helpful") {
      return t((messages) => messages.settings.composer.presetLabels.helpful);
    }
    if (preset === "smart") {
      return t((messages) => messages.settings.composer.presetLabels.smart);
    }
    return fallback;
  };
  return (
    <SettingsSection
      title={t((messages) => messages.settings.composer.title)}
      subtitle={t((messages) => messages.settings.composer.subtitle)}
    >
      <div className="settings-field">
        <div className="settings-field-label">
          {t((messages) => messages.settings.composer.followUpBehavior)}
        </div>
        <div
          className={`settings-segmented${appSettings.followUpMessageBehavior === "steer" ? " is-second-active" : ""}`}
          aria-label={t((messages) => messages.settings.composer.followUpBehavior)}
        >
          <label
            className={`settings-segmented-option${
              appSettings.followUpMessageBehavior === "queue" ? " is-active" : ""
            }`}
          >
            <input
              className="settings-segmented-input"
              type="radio"
              name="follow-up-behavior"
              value="queue"
              checked={appSettings.followUpMessageBehavior === "queue"}
              onChange={() =>
                void onUpdateAppSettings({
                  ...appSettings,
                  followUpMessageBehavior: "queue",
                })
              }
            />
            <span className="settings-segmented-option-label">
              {t((messages) => messages.settings.composer.queue)}
            </span>
          </label>
          <label
            className={`settings-segmented-option${
              appSettings.followUpMessageBehavior === "steer" ? " is-active" : ""
            }${steerUnavailable ? " is-disabled" : ""}`}
            title={
              steerUnavailable
                ? t((messages) => messages.settings.composer.steerUnavailable)
                : ""
            }
          >
            <input
              className="settings-segmented-input"
              type="radio"
              name="follow-up-behavior"
              value="steer"
              checked={appSettings.followUpMessageBehavior === "steer"}
              disabled={steerUnavailable}
              onChange={() => {
                if (steerUnavailable) {
                  return;
                }
                void onUpdateAppSettings({
                  ...appSettings,
                  followUpMessageBehavior: "steer",
                });
              }}
            />
            <span className="settings-segmented-option-label">
              {t((messages) => messages.settings.composer.steer)}
            </span>
          </label>
        </div>
        <div className="settings-help">
          {t((messages) => messages.settings.composer.followUpHelp, {
            shortcut: followUpShortcutLabel,
          })}
        </div>
        <SettingsToggleRow
          title={t((messages) => messages.settings.composer.showFollowUpHintTitle)}
          subtitle={t(
            (messages) => messages.settings.composer.showFollowUpHintSubtitle,
          )}
        >
          <SettingsToggleSwitch
            pressed={appSettings.composerFollowUpHintEnabled}
            onClick={() =>
              void onUpdateAppSettings({
                ...appSettings,
                composerFollowUpHintEnabled: !appSettings.composerFollowUpHintEnabled,
              })
            }
          />
        </SettingsToggleRow>
        {steerUnavailable && (
          <div className="settings-help">
            {t((messages) => messages.settings.composer.steerUnavailableHelp)}
          </div>
        )}
      </div>
      <div className="settings-divider" />
      <div className="settings-subsection-title">
        {t((messages) => messages.settings.composer.presets)}
      </div>
      <div className="settings-subsection-subtitle">
        {t((messages) => messages.settings.composer.presetsSubtitle)}
      </div>
      <div className="settings-field">
        <label className="settings-field-label" htmlFor="composer-preset">
          {t((messages) => messages.settings.composer.preset)}
        </label>
        <select
          id="composer-preset"
          className="settings-select"
          value={appSettings.composerEditorPreset}
          onChange={(event) =>
            onComposerPresetChange(event.target.value as ComposerPreset)
          }
        >
          {Object.entries(composerPresetLabels).map(([preset, label]) => (
            <option key={preset} value={preset}>
              {getPresetLabel(preset as ComposerPreset, label)}
            </option>
          ))}
        </select>
        <div className="settings-help">
          {t((messages) => messages.settings.composer.presetHelp)}
        </div>
      </div>
      <div className="settings-divider" />
      <div className="settings-subsection-title">
        {t((messages) => messages.settings.composer.codeFences)}
      </div>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.expandFencesOnSpaceTitle)}
        subtitle={t(
          (messages) => messages.settings.composer.expandFencesOnSpaceSubtitle,
        )}
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerFenceExpandOnSpace}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerFenceExpandOnSpace: !appSettings.composerFenceExpandOnSpace,
            })
          }
        />
      </SettingsToggleRow>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.expandFencesOnEnterTitle)}
        subtitle={t(
          (messages) => messages.settings.composer.expandFencesOnEnterSubtitle,
        )}
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerFenceExpandOnEnter}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerFenceExpandOnEnter: !appSettings.composerFenceExpandOnEnter,
            })
          }
        />
      </SettingsToggleRow>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.supportLanguageTagsTitle)}
        subtitle={t(
          (messages) => messages.settings.composer.supportLanguageTagsSubtitle,
        )}
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerFenceLanguageTags}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerFenceLanguageTags: !appSettings.composerFenceLanguageTags,
            })
          }
        />
      </SettingsToggleRow>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.wrapSelectionTitle)}
        subtitle={t((messages) => messages.settings.composer.wrapSelectionSubtitle)}
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerFenceWrapSelection}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerFenceWrapSelection: !appSettings.composerFenceWrapSelection,
            })
          }
        />
      </SettingsToggleRow>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.copyBlocksWithoutFencesTitle)}
        subtitle={
          <>
            {t(
              (messages) =>
                messages.settings.composer.copyBlocksWithoutFencesSubtitle,
              { optionKey: optionKeyLabel },
            )}
          </>
        }
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerCodeBlockCopyUseModifier}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerCodeBlockCopyUseModifier:
                !appSettings.composerCodeBlockCopyUseModifier,
            })
          }
        />
      </SettingsToggleRow>
      <div className="settings-divider" />
      <div className="settings-subsection-title">
        {t((messages) => messages.settings.composer.pasting)}
      </div>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.autoWrapPasteTitle)}
        subtitle={t((messages) => messages.settings.composer.autoWrapPasteSubtitle)}
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerFenceAutoWrapPasteMultiline}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerFenceAutoWrapPasteMultiline:
                !appSettings.composerFenceAutoWrapPasteMultiline,
            })
          }
        />
      </SettingsToggleRow>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.autoWrapCodeLikeTitle)}
        subtitle={t((messages) => messages.settings.composer.autoWrapCodeLikeSubtitle)}
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerFenceAutoWrapPasteCodeLike}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerFenceAutoWrapPasteCodeLike:
                !appSettings.composerFenceAutoWrapPasteCodeLike,
            })
          }
        />
      </SettingsToggleRow>
      <div className="settings-divider" />
      <div className="settings-subsection-title">
        {t((messages) => messages.settings.composer.lists)}
      </div>
      <SettingsToggleRow
        title={t((messages) => messages.settings.composer.continueListsTitle)}
        subtitle={t((messages) => messages.settings.composer.continueListsSubtitle)}
      >
        <SettingsToggleSwitch
          pressed={appSettings.composerListContinuation}
          onClick={() =>
            void onUpdateAppSettings({
              ...appSettings,
              composerListContinuation: !appSettings.composerListContinuation,
            })
          }
        />
      </SettingsToggleRow>
    </SettingsSection>
  );
}
