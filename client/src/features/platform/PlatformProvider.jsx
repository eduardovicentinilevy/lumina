import { useMemo } from "react";
import { api } from "../../core/api";
import { useResource } from "../../core/hooks";
import { PlatformContext } from "./platform-context";

// Lê /api/meta para saber que módulos o servidor ativou; se a API não responder, assume todos.
export function PlatformProvider({ children }) {
  const { data: meta, error } = useResource(() => api.meta(), []);

  const value = useMemo(() => {
    const enabled = new Set((meta?.modules ?? []).map((m) => m.name));
    const has = (name) => !meta || enabled.has(name);
    return {
      meta,
      ready: Boolean(meta || error),
      regimes: meta?.regimes ?? [],
      has,
      hasModules: (names) => names.every(has),
    };
  }, [meta, error]);

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}
