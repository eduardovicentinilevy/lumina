const LEVELS = { silent: 0, error: 1, warn: 2, info: 3, debug: 4 };

function createLogger({ level = "info", json = false } = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info;

  function write(lvl, message, meta = {}) {
    if (LEVELS[lvl] > threshold) return;
    const stream = lvl === "error" ? console.error : console.log;
    if (json) {
      // "severity" é o campo que o Google Cloud Logging lê como nível do log.
      stream(JSON.stringify({ severity: lvl.toUpperCase(), message, ...meta }));
      return;
    }
    const time = new Date().toISOString().slice(11, 19);
    const extra = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : "";
    stream(`${time} ${lvl.padEnd(5)} ${message}${extra}`);
  }

  return {
    error: (message, meta) => write("error", message, meta),
    warn: (message, meta) => write("warn", message, meta),
    info: (message, meta) => write("info", message, meta),
    debug: (message, meta) => write("debug", message, meta),
  };
}

module.exports = { createLogger };
