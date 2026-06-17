import type { ReactNode } from "react";
import GitBranch from "lucide-react/dist/esm/icons/git-branch";
import MessagesSquare from "lucide-react/dist/esm/icons/messages-square";
import TerminalSquare from "lucide-react/dist/esm/icons/terminal-square";
import { useTranslation, type TranslationSelector } from "@/i18n";

type TabletNavTab = "codex" | "git" | "log";

type TabletNavProps = {
  activeTab: TabletNavTab;
  onSelect: (tab: TabletNavTab) => void;
};

const tabs: { id: TabletNavTab; label: TranslationSelector; icon: ReactNode }[] = [
  { id: "codex", label: (messages) => messages.navigation.codex, icon: <MessagesSquare className="tablet-nav-icon" /> },
  { id: "git", label: (messages) => messages.navigation.git, icon: <GitBranch className="tablet-nav-icon" /> },
  { id: "log", label: (messages) => messages.navigation.log, icon: <TerminalSquare className="tablet-nav-icon" /> },
];

export function TabletNav({ activeTab, onSelect }: TabletNavProps) {
  const { t } = useTranslation();

  return (
    <nav className="tablet-nav" aria-label={t((messages) => messages.navigation.workspace)}>
      <div className="tablet-nav-group">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tablet-nav-item ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => onSelect(tab.id)}
            aria-current={activeTab === tab.id ? "page" : undefined}
          >
            {tab.icon}
            <span className="tablet-nav-label">{t(tab.label)}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
