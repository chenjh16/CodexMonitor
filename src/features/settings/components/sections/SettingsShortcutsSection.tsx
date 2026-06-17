import { useMemo, useState, type KeyboardEvent } from "react";
import {
  SettingsSection,
  SettingsSubsection,
} from "@/features/design-system/components/settings/SettingsPrimitives";
import { formatShortcut, getDefaultInterruptShortcut } from "@utils/shortcuts";
import { isMacPlatform } from "@utils/platformPaths";
import type {
  ShortcutDraftKey,
  ShortcutDrafts,
  ShortcutSettingKey,
} from "@settings/components/settingsTypes";
import { useTranslation } from "@/i18n";

type ShortcutItem = {
  label: string;
  draftKey: ShortcutDraftKey;
  settingKey: ShortcutSettingKey;
  help: string;
};

type ShortcutGroup = {
  title: string;
  subtitle: string;
  items: ShortcutItem[];
};

type SettingsShortcutsSectionProps = {
  shortcutDrafts: ShortcutDrafts;
  onShortcutKeyDown: (
    event: KeyboardEvent<HTMLInputElement>,
    key: ShortcutSettingKey,
  ) => void;
  onClearShortcut: (key: ShortcutSettingKey) => void;
};

function ShortcutField({
  item,
  shortcutDrafts,
  onShortcutKeyDown,
  onClearShortcut,
}: {
  item: ShortcutItem;
  shortcutDrafts: ShortcutDrafts;
  onShortcutKeyDown: (
    event: KeyboardEvent<HTMLInputElement>,
    key: ShortcutSettingKey,
  ) => void;
  onClearShortcut: (key: ShortcutSettingKey) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="settings-field">
      <div className="settings-field-label">{item.label}</div>
      <div className="settings-field-row">
        <input
          className="settings-input settings-input--shortcut"
          value={formatShortcut(shortcutDrafts[item.draftKey])}
          onKeyDown={(event) => onShortcutKeyDown(event, item.settingKey)}
          placeholder={t((messages) => messages.settings.shortcuts.typeShortcut)}
          readOnly
        />
        <button
          type="button"
          className="ghost settings-button-compact"
          onClick={() => onClearShortcut(item.settingKey)}
        >
          {t((messages) => messages.settings.shortcuts.clear)}
        </button>
      </div>
      <div className="settings-help">{item.help}</div>
    </div>
  );
}

export function SettingsShortcutsSection({
  shortcutDrafts,
  onShortcutKeyDown,
  onClearShortcut,
}: SettingsShortcutsSectionProps) {
  const { t } = useTranslation();
  const isMac = isMacPlatform();
  const [searchQuery, setSearchQuery] = useState("");
  const defaultHelp = (shortcut: string) =>
    t((messages) => messages.settings.shortcuts.defaultHelp, {
      shortcut: formatShortcut(shortcut),
    });
  const focusedHelp = (shortcut: string) =>
    t((messages) => messages.settings.shortcuts.focusedHelp, {
      shortcut: formatShortcut(shortcut),
    });

  const groups = useMemo<ShortcutGroup[]>(
    () => [
      {
        title: t((messages) => messages.settings.shortcuts.file),
        subtitle: t((messages) => messages.settings.shortcuts.fileSubtitle),
        items: [
          {
            label: t((messages) => messages.settings.shortcuts.newAgent),
            draftKey: "newAgent",
            settingKey: "newAgentShortcut",
            help: defaultHelp("cmd+n"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.newWorktreeAgent),
            draftKey: "newWorktreeAgent",
            settingKey: "newWorktreeAgentShortcut",
            help: defaultHelp("cmd+shift+n"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.newCloneAgent),
            draftKey: "newCloneAgent",
            settingKey: "newCloneAgentShortcut",
            help: defaultHelp("cmd+alt+n"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.archiveActiveThread),
            draftKey: "archiveThread",
            settingKey: "archiveThreadShortcut",
            help: defaultHelp(isMac ? "cmd+ctrl+a" : "ctrl+alt+a"),
          },
        ],
      },
      {
        title: t((messages) => messages.settings.shortcuts.composer),
        subtitle: t((messages) => messages.settings.shortcuts.composerSubtitle),
        items: [
          {
            label: t((messages) => messages.settings.shortcuts.cycleModel),
            draftKey: "model",
            settingKey: "composerModelShortcut",
            help: focusedHelp("cmd+shift+m"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.cycleAccessMode),
            draftKey: "access",
            settingKey: "composerAccessShortcut",
            help: defaultHelp("cmd+shift+a"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.cycleReasoningMode),
            draftKey: "reasoning",
            settingKey: "composerReasoningShortcut",
            help: defaultHelp("cmd+shift+r"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.cycleCollaborationMode),
            draftKey: "collaboration",
            settingKey: "composerCollaborationShortcut",
            help: defaultHelp("shift+tab"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.stopActiveRun),
            draftKey: "interrupt",
            settingKey: "interruptShortcut",
            help: defaultHelp(getDefaultInterruptShortcut()),
          },
        ],
      },
      {
        title: t((messages) => messages.settings.shortcuts.panels),
        subtitle: t((messages) => messages.settings.shortcuts.panelsSubtitle),
        items: [
          {
            label: t((messages) => messages.settings.shortcuts.toggleProjectsSidebar),
            draftKey: "projectsSidebar",
            settingKey: "toggleProjectsSidebarShortcut",
            help: defaultHelp("cmd+shift+p"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.toggleGitSidebar),
            draftKey: "gitSidebar",
            settingKey: "toggleGitSidebarShortcut",
            help: defaultHelp("cmd+shift+g"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.branchSwitcher),
            draftKey: "branchSwitcher",
            settingKey: "branchSwitcherShortcut",
            help: defaultHelp("cmd+b"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.toggleDebugPanel),
            draftKey: "debugPanel",
            settingKey: "toggleDebugPanelShortcut",
            help: defaultHelp("cmd+shift+d"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.toggleTerminalPanel),
            draftKey: "terminal",
            settingKey: "toggleTerminalShortcut",
            help: defaultHelp("cmd+shift+t"),
          },
        ],
      },
      {
        title: t((messages) => messages.settings.shortcuts.navigation),
        subtitle: t((messages) => messages.settings.shortcuts.navigationSubtitle),
        items: [
          {
            label: t((messages) => messages.settings.shortcuts.nextAgent),
            draftKey: "cycleAgentNext",
            settingKey: "cycleAgentNextShortcut",
            help: defaultHelp(isMac ? "cmd+ctrl+down" : "ctrl+alt+down"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.previousAgent),
            draftKey: "cycleAgentPrev",
            settingKey: "cycleAgentPrevShortcut",
            help: defaultHelp(isMac ? "cmd+ctrl+up" : "ctrl+alt+up"),
          },
          {
            label: t((messages) => messages.settings.shortcuts.nextWorkspace),
            draftKey: "cycleWorkspaceNext",
            settingKey: "cycleWorkspaceNextShortcut",
            help: defaultHelp(
              isMac ? "cmd+shift+down" : "ctrl+alt+shift+down",
            ),
          },
          {
            label: t((messages) => messages.settings.shortcuts.previousWorkspace),
            draftKey: "cycleWorkspacePrev",
            settingKey: "cycleWorkspacePrevShortcut",
            help: defaultHelp(isMac ? "cmd+shift+up" : "ctrl+alt+shift+up"),
          },
        ],
      },
    ],
    [defaultHelp, focusedHelp, isMac, t],
  );

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    if (!normalizedSearchQuery) {
      return groups;
    }
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const searchValue = `${group.title} ${group.subtitle} ${item.label} ${item.help}`.toLowerCase();
          return searchValue.includes(normalizedSearchQuery);
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [groups, normalizedSearchQuery]);

  return (
    <SettingsSection
      title={t((messages) => messages.settings.shortcuts.title)}
      subtitle={t((messages) => messages.settings.shortcuts.subtitle)}
    >
      <div className="settings-field settings-shortcuts-search">
        <label className="settings-field-label" htmlFor="settings-shortcuts-search">
          {t((messages) => messages.settings.shortcuts.searchShortcuts)}
        </label>
        <div className="settings-field-row">
          <input
            id="settings-shortcuts-search"
            className="settings-input"
            placeholder={t((messages) => messages.settings.shortcuts.searchShortcuts)}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="ghost settings-button-compact"
              onClick={() => setSearchQuery("")}
            >
              {t((messages) => messages.settings.shortcuts.clear)}
            </button>
          )}
        </div>
        <div className="settings-help">
          {t((messages) => messages.settings.shortcuts.searchHelp)}
        </div>
      </div>
      {filteredGroups.map((group, index) => (
        <div key={group.title}>
          {index > 0 && <div className="settings-divider" />}
          <SettingsSubsection title={group.title} subtitle={group.subtitle} />
          {group.items.map((item) => (
            <ShortcutField
              key={item.settingKey}
              item={item}
              shortcutDrafts={shortcutDrafts}
              onShortcutKeyDown={onShortcutKeyDown}
              onClearShortcut={onClearShortcut}
            />
          ))}
        </div>
      ))}
      {filteredGroups.length === 0 && (
        <div className="settings-empty">
          {t((messages) => messages.settings.shortcuts.noMatches, {
            query: normalizedSearchQuery
              ? `"${searchQuery.trim()}"`
              : t((messages) => messages.settings.shortcuts.noMatchesFallback),
          })}
        </div>
      )}
    </SettingsSection>
  );
}
