import { readGlobalCodexConfigToml, writeGlobalCodexConfigToml } from "@services/tauri";
import { useFileEditor } from "@/features/shared/hooks/useFileEditor";

type UseGlobalCodexConfigTomlOptions = {
  readErrorTitle?: string;
  writeErrorTitle?: string;
};

export function useGlobalCodexConfigToml({
  readErrorTitle = "Couldn’t load global config.toml",
  writeErrorTitle = "Couldn’t save global config.toml",
}: UseGlobalCodexConfigTomlOptions = {}) {
  return useFileEditor({
    key: "global-config",
    read: readGlobalCodexConfigToml,
    write: writeGlobalCodexConfigToml,
    readErrorTitle,
    writeErrorTitle,
  });
}
