import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import handler from "../api/index";

test("Vercel targets existing API source and Vite output", () => {
  const config = JSON.parse(readFileSync("vercel.json", "utf8"));
  assert.equal(config.framework, "vite");
  assert.equal(config.outputDirectory, "dist/public");
  assert.equal(config.buildCommand, "npm run vercel-build");
  assert.equal(config.env, undefined);
  assert.ok(existsSync("api/index.ts"));
  assert.equal(config.routes[0].dest, "/api/index");
  assert.equal(config.routes[1].handle, "filesystem");
  assert.equal(config.routes[2].dest, "/index.html");
  assert.ok(existsSync("dist/public/index.html"));
});

test("serverless handler initializes, fails closed, and never starts a listener", async () => {
  delete process.env.DATABASE_URL;
  delete process.env.SESSION_SECRET;
  delete process.env.ADMIN_PASSWORD;
  process.env.VERCEL = "1";
  const server = createServer((req, res) => { void handler(req, res); });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const url = "http://127.0.0.1:" + address.port;
  try {
    const unavailable = await fetch(url + "/api/health");
    assert.equal(unavailable.status, 503);
    assert.deepEqual(await unavailable.json(), { message: "Service unavailable" });
    // Deliberately unreachable placeholder: these checks do not query a database.
    process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:1/test";
    process.env.SESSION_SECRET = "test-only-session-secret-not-for-production";
    const health = await fetch(url + "/api/health");
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: "ok" });
    const admin = await fetch(url + "/api/admin/contacts");
    assert.equal(admin.status, 401);
    const login = await fetch(url + "/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "admin", password: "not-configured" }) });
    assert.equal(login.status, 401);
    const missing = await fetch(url + "/api/unknown");
    assert.equal(missing.status, 404);
    assert.equal(missing.headers.get("cache-control"), "no-store");
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
