import { createContext, useContext } from "react";
import { FEATURES } from "../../config/features";

export const PlatformContext = createContext(null);

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error("usePlatform deve ser usado dentro de <PlatformProvider>");
  return ctx;
}

export function useEnabledFeatures() {
  const { hasModules } = usePlatform();
  return FEATURES.filter((feature) => hasModules(feature.requires));
}
