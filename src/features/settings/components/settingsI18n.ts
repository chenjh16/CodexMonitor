import type { TranslationSelector } from "@/i18n";
import type { CodexSection } from "./settingsTypes";

export const SETTINGS_SECTION_LABEL_SELECTORS: Record<
  CodexSection,
  TranslationSelector
> = {
  projects: (messages) => messages.settings.nav.projects,
  environments: (messages) => messages.settings.nav.environments,
  display: (messages) => messages.settings.nav.display,
  about: (messages) => messages.settings.nav.about,
  composer: (messages) => messages.settings.nav.composer,
  dictation: (messages) => messages.settings.nav.dictation,
  shortcuts: (messages) => messages.settings.nav.shortcuts,
  "open-apps": (messages) => messages.settings.nav.openApps,
  git: (messages) => messages.settings.nav.git,
  server: (messages) => messages.settings.nav.server,
  agents: (messages) => messages.settings.nav.agents,
  codex: (messages) => messages.settings.nav.codex,
  features: (messages) => messages.settings.nav.features,
};
