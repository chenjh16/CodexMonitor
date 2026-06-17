import type { ReactNode } from "react";
import FolderKanban from "lucide-react/dist/esm/icons/folder-kanban";
import GitBranch from "lucide-react/dist/esm/icons/git-branch";
import House from "lucide-react/dist/esm/icons/house";
import MessagesSquare from "lucide-react/dist/esm/icons/messages-square";
import TerminalSquare from "lucide-react/dist/esm/icons/terminal-square";
import { useTranslation, type TranslationSelector } from "@/i18n";

type TabKey = "home" | "projects" | "codex" | "git" | "log";

type TabBarProps = {
  activeTab: TabKey;
  onSelect: (tab: TabKey) => void;
};

const tabs: { id: TabKey; label: TranslationSelector; icon: ReactNode }[] = [
  { id: "home", label: (messages) => messages.navigation.home, icon: <House className="tabbar-icon" /> },
  { id: "projects", label: (messages) => messages.navigation.projects, icon: <FolderKanban className="tabbar-icon" /> },
  { id: "codex", label: (messages) => messages.navigation.codex, icon: <MessagesSquare className="tabbar-icon" /> },
  { id: "git", label: (messages) => messages.navigation.git, icon: <GitBranch className="tabbar-icon" /> },
  { id: "log", label: (messages) => messages.navigation.log, icon: <TerminalSquare className="tabbar-icon" /> },
];

export function TabBar({ activeTab, onSelect }: TabBarProps) {
  const { t } = useTranslation();

  return (
    <nav className="tabbar" aria-label={t((messages) => messages.navigation.primary)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`tabbar-item ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => onSelect(tab.id)}
          aria-current={activeTab === tab.id ? "page" : undefined}
        >
          {tab.icon}
          <span className="tabbar-label">{t(tab.label)}</span>
        </button>
      ))}
    </nav>
  );
}
