// Aplica o tema salvo antes do React montar, para a página não piscar no tema errado.
(function () {
  try {
    var prefs = JSON.parse(localStorage.getItem("lumina:prefs") || "{}");
    var mode = prefs.mode || "dark";
    if (mode === "system") {
      mode = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    var root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.density = prefs.density || "comfortable";
    if (prefs.hue != null) root.style.setProperty("--accent-h", String(prefs.hue));
    if (prefs.saturation != null) root.style.setProperty("--accent-s", prefs.saturation + "%");
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();
