const { bootstrap } = require("../../src/bootstrap");
const { createApp } = require("../../src/app");

// Sobe a API real numa porta aleatória com banco em memória e um cliente HTTP que guarda o cookie de sessão.
async function startTestServer(env = {}) {
  const { config, logger, db } = bootstrap({ NODE_ENV: "test", DATABASE_PATH: ":memory:", ...env });
  const app = createApp({ config, logger, db });
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  let cookie = "";

  async function request(method, path, body) {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const res = await fetch(baseUrl + path, {
      method,
      headers,
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  }

  return {
    db,
    get: (path) => request("GET", path),
    post: (path, body) => request("POST", path, body),
    patch: (path, body) => request("PATCH", path, body),
    delete: (path) => request("DELETE", path),
    hasSession: () => Boolean(cookie) && !cookie.endsWith("="),
    close: () =>
      new Promise((resolve) => {
        server.close(() => {
          db.close();
          resolve();
        });
      }),
  };
}

module.exports = { startTestServer };
