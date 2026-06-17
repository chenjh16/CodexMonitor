import type { ApprovalRequest, DebugEntry, RequestUserInputRequest } from "../../../types";
import { useWindowFocusState } from "../../layout/hooks/useWindowFocusState";
import { useAgentResponseRequiredNotifications } from "../../notifications/hooks/useAgentResponseRequiredNotifications";
import { createTranslator, type LanguagePreference } from "@/i18n";

type Params = {
  systemNotificationsEnabled: boolean;
  subagentSystemNotificationsEnabled: boolean;
  languagePreference: LanguagePreference;
  isSubagentThread?: (workspaceId: string, threadId: string) => boolean;
  approvals: ApprovalRequest[];
  userInputRequests: RequestUserInputRequest[];
  getWorkspaceName?: (workspaceId: string) => string | undefined;
  onDebug?: (entry: DebugEntry) => void;
};

export function useResponseRequiredNotificationsController({
  systemNotificationsEnabled,
  subagentSystemNotificationsEnabled,
  languagePreference,
  isSubagentThread,
  approvals,
  userInputRequests,
  getWorkspaceName,
  onDebug,
}: Params) {
  const isWindowFocused = useWindowFocusState();
  const { t } = createTranslator(languagePreference);

  useAgentResponseRequiredNotifications({
    enabled: systemNotificationsEnabled,
    subagentNotificationsEnabled: subagentSystemNotificationsEnabled,
    isSubagentThread,
    isWindowFocused,
    approvals,
    userInputRequests,
    labels: {
      approvalNeeded: t((messages) => messages.messages.notifications.approvalNeeded),
      question: t((messages) => messages.messages.notifications.question),
      inputNeeded: t((messages) => messages.messages.notifications.inputNeeded),
      planReady: t((messages) => messages.messages.notifications.planReady),
      planReadyBody: t((messages) => messages.messages.notifications.planReadyBody),
    },
    getWorkspaceName,
    onDebug,
  });
}
