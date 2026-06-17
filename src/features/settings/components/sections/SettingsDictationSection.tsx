import type { AppSettings, DictationModelStatus } from "@/types";
import {
  SettingsSection,
  SettingsToggleRow,
  SettingsToggleSwitch,
} from "@/features/design-system/components/settings/SettingsPrimitives";
import { formatDownloadSize } from "@utils/formatting";
import { useTranslation } from "@/i18n";

type DictationModelOption = {
  id: string;
  label: string;
  size: string;
  note: string;
};

type SettingsDictationSectionProps = {
  appSettings: AppSettings;
  optionKeyLabel: string;
  metaKeyLabel: string;
  dictationModels: DictationModelOption[];
  selectedDictationModel: DictationModelOption;
  dictationModelStatus?: DictationModelStatus | null;
  dictationReady: boolean;
  onUpdateAppSettings: (next: AppSettings) => Promise<void>;
  onDownloadDictationModel?: () => void;
  onCancelDictationDownload?: () => void;
  onRemoveDictationModel?: () => void;
};

export function SettingsDictationSection({
  appSettings,
  optionKeyLabel,
  metaKeyLabel,
  dictationModels,
  selectedDictationModel,
  dictationModelStatus,
  dictationReady,
  onUpdateAppSettings,
  onDownloadDictationModel,
  onCancelDictationDownload,
  onRemoveDictationModel,
}: SettingsDictationSectionProps) {
  const { t } = useTranslation();
  const dictationProgress = dictationModelStatus?.progress ?? null;
  const getDictationModelLabel = (model: DictationModelOption) => {
    switch (model.id) {
      case "tiny":
        return t((messages) => messages.settings.dictation.models.tiny.label);
      case "base":
        return t((messages) => messages.settings.dictation.models.base.label);
      case "small":
        return t((messages) => messages.settings.dictation.models.small.label);
      case "medium":
        return t((messages) => messages.settings.dictation.models.medium.label);
      case "large-v3":
        return t((messages) => messages.settings.dictation.models.largeV3.label);
      default:
        return model.label;
    }
  };
  const getDictationModelNote = (model: DictationModelOption) => {
    switch (model.id) {
      case "tiny":
        return t((messages) => messages.settings.dictation.models.tiny.note);
      case "base":
        return t((messages) => messages.settings.dictation.models.base.note);
      case "small":
        return t((messages) => messages.settings.dictation.models.small.note);
      case "medium":
        return t((messages) => messages.settings.dictation.models.medium.note);
      case "large-v3":
        return t((messages) => messages.settings.dictation.models.largeV3.note);
      default:
        return model.note;
    }
  };

  return (
    <SettingsSection
      title={t((messages) => messages.settings.dictation.title)}
      subtitle={t((messages) => messages.settings.dictation.subtitle)}
    >
      <SettingsToggleRow
        title={t((messages) => messages.settings.dictation.enableTitle)}
        subtitle={t((messages) => messages.settings.dictation.enableSubtitle)}
      >
        <SettingsToggleSwitch
          pressed={appSettings.dictationEnabled}
          onClick={() => {
            const nextEnabled = !appSettings.dictationEnabled;
            void onUpdateAppSettings({
              ...appSettings,
              dictationEnabled: nextEnabled,
            });
            if (
              !nextEnabled &&
              dictationModelStatus?.state === "downloading" &&
              onCancelDictationDownload
            ) {
              onCancelDictationDownload();
            }
            if (
              nextEnabled &&
              dictationModelStatus?.state === "missing" &&
              onDownloadDictationModel
            ) {
              onDownloadDictationModel();
            }
          }}
        />
      </SettingsToggleRow>
      <div className="settings-field">
        <label className="settings-field-label" htmlFor="dictation-model">
          {t((messages) => messages.settings.dictation.model)}
        </label>
        <select
          id="dictation-model"
          className="settings-select"
          value={appSettings.dictationModelId}
          onChange={(event) =>
            void onUpdateAppSettings({
              ...appSettings,
              dictationModelId: event.target.value,
            })
          }
        >
          {dictationModels.map((model) => (
            <option key={model.id} value={model.id}>
              {getDictationModelLabel(model)} ({model.size})
            </option>
          ))}
        </select>
        <div className="settings-help">
          {t((messages) => messages.settings.dictation.modelHelp, {
            note: getDictationModelNote(selectedDictationModel),
            size: selectedDictationModel.size,
          })}
        </div>
      </div>
      <div className="settings-field">
        <label className="settings-field-label" htmlFor="dictation-language">
          {t((messages) => messages.settings.dictation.preferredLanguage)}
        </label>
        <select
          id="dictation-language"
          className="settings-select"
          value={appSettings.dictationPreferredLanguage ?? ""}
          onChange={(event) =>
            void onUpdateAppSettings({
              ...appSettings,
              dictationPreferredLanguage: event.target.value || null,
            })
          }
        >
          <option value="">
            {t((messages) => messages.settings.dictation.autoDetectOnly)}
          </option>
          <option value="en">
            {t((messages) => messages.settings.dictation.languages.english)}
          </option>
          <option value="es">
            {t((messages) => messages.settings.dictation.languages.spanish)}
          </option>
          <option value="fr">
            {t((messages) => messages.settings.dictation.languages.french)}
          </option>
          <option value="de">
            {t((messages) => messages.settings.dictation.languages.german)}
          </option>
          <option value="it">
            {t((messages) => messages.settings.dictation.languages.italian)}
          </option>
          <option value="pt">
            {t((messages) => messages.settings.dictation.languages.portuguese)}
          </option>
          <option value="nl">
            {t((messages) => messages.settings.dictation.languages.dutch)}
          </option>
          <option value="sv">
            {t((messages) => messages.settings.dictation.languages.swedish)}
          </option>
          <option value="no">
            {t((messages) => messages.settings.dictation.languages.norwegian)}
          </option>
          <option value="da">
            {t((messages) => messages.settings.dictation.languages.danish)}
          </option>
          <option value="fi">
            {t((messages) => messages.settings.dictation.languages.finnish)}
          </option>
          <option value="pl">
            {t((messages) => messages.settings.dictation.languages.polish)}
          </option>
          <option value="tr">
            {t((messages) => messages.settings.dictation.languages.turkish)}
          </option>
          <option value="ru">
            {t((messages) => messages.settings.dictation.languages.russian)}
          </option>
          <option value="uk">
            {t((messages) => messages.settings.dictation.languages.ukrainian)}
          </option>
          <option value="ja">
            {t((messages) => messages.settings.dictation.languages.japanese)}
          </option>
          <option value="ko">
            {t((messages) => messages.settings.dictation.languages.korean)}
          </option>
          <option value="zh">
            {t((messages) => messages.settings.dictation.languages.chinese)}
          </option>
        </select>
        <div className="settings-help">
          {t((messages) => messages.settings.dictation.languageHelp)}
        </div>
      </div>
      <div className="settings-field">
        <label className="settings-field-label" htmlFor="dictation-hold-key">
          {t((messages) => messages.settings.dictation.holdKey)}
        </label>
        <select
          id="dictation-hold-key"
          className="settings-select"
          value={appSettings.dictationHoldKey ?? ""}
          onChange={(event) =>
            void onUpdateAppSettings({
              ...appSettings,
              dictationHoldKey: event.target.value,
            })
          }
        >
          <option value="">{t((messages) => messages.settings.dictation.off)}</option>
          <option value="alt">{optionKeyLabel}</option>
          <option value="shift">Shift</option>
          <option value="control">Control</option>
          <option value="meta">{metaKeyLabel}</option>
        </select>
        <div className="settings-help">
          {t((messages) => messages.settings.dictation.holdKeyHelp)}
        </div>
      </div>
      {dictationModelStatus && (
        <div className="settings-field">
          <div className="settings-field-label">
            {t((messages) => messages.settings.dictation.modelStatus, {
              model: selectedDictationModel.label,
            })}
          </div>
          <div className="settings-help">
            {dictationModelStatus.state === "ready" &&
              t((messages) => messages.settings.dictation.ready)}
            {dictationModelStatus.state === "missing" &&
              t((messages) => messages.settings.dictation.missing)}
            {dictationModelStatus.state === "downloading" &&
              t((messages) => messages.settings.dictation.downloading)}
            {dictationModelStatus.state === "error" &&
              (dictationModelStatus.error ??
                t((messages) => messages.settings.dictation.downloadError))}
          </div>
          {dictationProgress && (
            <div className="settings-download-progress">
              <div className="settings-download-bar">
                <div
                  className="settings-download-fill"
                  style={{
                    width: dictationProgress.totalBytes
                      ? `${Math.min(
                          100,
                          (dictationProgress.downloadedBytes / dictationProgress.totalBytes) * 100,
                        )}%`
                      : "0%",
                  }}
                />
              </div>
              <div className="settings-download-meta">
                {formatDownloadSize(dictationProgress.downloadedBytes)}
              </div>
            </div>
          )}
          <div className="settings-field-actions">
            {dictationModelStatus.state === "missing" && (
              <button
                type="button"
                className="primary"
                onClick={onDownloadDictationModel}
                disabled={!onDownloadDictationModel}
              >
                {t((messages) => messages.settings.dictation.downloadModel)}
              </button>
            )}
            {dictationModelStatus.state === "downloading" && (
              <button
                type="button"
                className="ghost settings-button-compact"
                onClick={onCancelDictationDownload}
                disabled={!onCancelDictationDownload}
              >
                {t((messages) => messages.settings.dictation.cancelDownload)}
              </button>
            )}
            {dictationReady && (
              <button
                type="button"
                className="ghost settings-button-compact"
                onClick={onRemoveDictationModel}
                disabled={!onRemoveDictationModel}
              >
                {t((messages) => messages.settings.dictation.removeModel)}
              </button>
            )}
          </div>
        </div>
      )}
    </SettingsSection>
  );
}
