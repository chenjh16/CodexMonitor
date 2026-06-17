import { readGlobalAgentsMd, writeGlobalAgentsMd } from "@services/tauri";
import { useFileEditor } from "@/features/shared/hooks/useFileEditor";

type UseGlobalAgentsMdOptions = {
  readErrorTitle?: string;
  writeErrorTitle?: string;
};

export function useGlobalAgentsMd({
  readErrorTitle = "Couldn’t load global AGENTS.md",
  writeErrorTitle = "Couldn’t save global AGENTS.md",
}: UseGlobalAgentsMdOptions = {}) {
  return useFileEditor({
    key: "global-agents",
    read: readGlobalAgentsMd,
    write: writeGlobalAgentsMd,
    readErrorTitle,
    writeErrorTitle,
  });
}
