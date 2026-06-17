import type { LaunchScriptIconId } from "../utils/launchScriptIcons";
import {
  LAUNCH_SCRIPT_ICON_OPTIONS,
  getLaunchScriptIcon,
} from "../utils/launchScriptIcons";
import { useTranslation } from "@/i18n";

type LaunchScriptIconPickerProps = {
  value: LaunchScriptIconId;
  onChange: (value: LaunchScriptIconId) => void;
};

export function LaunchScriptIconPicker({ value, onChange }: LaunchScriptIconPickerProps) {
  const { t } = useTranslation();
  return (
    <div className="launch-script-icon-picker">
      {LAUNCH_SCRIPT_ICON_OPTIONS.map((option) => {
        const Icon = getLaunchScriptIcon(option.id);
        const selected = option.id === value;
        const label = t(
          (messages) => messages.launchScripts.iconLabels[option.id],
        );
        return (
          <button
            key={option.id}
            type="button"
            className={`launch-script-icon-option${selected ? " is-selected" : ""}`}
            onClick={() => onChange(option.id)}
            aria-label={label}
            aria-pressed={selected}
            data-tauri-drag-region="false"
          >
            <Icon size={14} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
