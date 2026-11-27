import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeContext } from "./context";
import { ACCENT_PRESETS, DEFAULT_PREFS, PREFS_STORAGE_KEY } from "./presets";

const LIGHT_QUERY = "(prefers-color-scheme: light)";

function readPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_STORAGE_KEY) ?? "{}") };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Modo privado ou armazenamento bloqueado: as preferências valem só nesta sessão.
  }
}

function systemPrefersLight() {
  return typeof window !== "undefined" && window.matchMedia?.(LIGHT_QUERY).matches;
}

export function ThemeProvider({ children }) {
  const [prefs, setPrefs] = useState(readPrefs);
  const [systemLight, setSystemLight] = useState(systemPrefersLight);

  useEffect(() => {
    const media = window.matchMedia?.(LIGHT_QUERY);
    if (!media) return undefined;
    const onChange = (event) => setSystemLight(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const resolvedMode = prefs.mode === "system" ? (systemLight ? "light" : "dark") : prefs.mode;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedMode;
    root.dataset.density = prefs.density;
    root.style.setProperty("--accent-h", String(prefs.hue));
    root.style.setProperty("--accent-s", `${prefs.saturation}%`);
    writePrefs(prefs);
  }, [prefs, resolvedMode]);

  const update = useCallback((patch) => setPrefs((prev) => ({ ...prev, ...patch })), []);

  const value = useMemo(
    () => ({
      prefs,
      resolvedMode,
      setMode: (mode) => update({ mode }),
      setDensity: (density) => update({ density }),
      setAccent: (id) => {
        const preset = ACCENT_PRESETS.find((p) => p.id === id);
        if (preset) update({ accent: preset.id, hue: preset.hue, saturation: preset.saturation });
      },
      setCustomHue: (hue) => update({ accent: "custom", hue, saturation: 85 }),
      toggleMode: () => update({ mode: resolvedMode === "dark" ? "light" : "dark" }),
      reset: () => setPrefs(DEFAULT_PREFS),
    }),
    [prefs, resolvedMode, update]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
