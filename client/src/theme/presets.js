export const ACCENT_PRESETS = [
  { id: "cyan", label: "Ciano", hue: 190, saturation: 90 },
  { id: "violet", label: "Violeta", hue: 262, saturation: 85 },
  { id: "emerald", label: "Esmeralda", hue: 155, saturation: 72 },
  { id: "gold", label: "Ouro", hue: 41, saturation: 82 },
  { id: "magenta", label: "Magenta", hue: 322, saturation: 80 },
];

export const THEME_MODES = [
  { id: "dark", label: "Escuro", icon: "moon" },
  { id: "light", label: "Claro", icon: "sun" },
  { id: "system", label: "Sistema", icon: "monitor" },
];

export const DENSITIES = [
  { id: "comfortable", label: "Confortável" },
  { id: "compact", label: "Compacta" },
];

export const DEFAULT_PREFS = {
  mode: "dark",
  accent: "cyan",
  hue: 190,
  saturation: 90,
  density: "comfortable",
};

// Mesma chave lida por public/theme-init.js antes do React montar (evita piscar o tema errado).
export const PREFS_STORAGE_KEY = "lumina:prefs";
