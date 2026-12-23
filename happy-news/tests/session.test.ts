import { test } from "node:test";
import assert from "node:assert/strict";
import { sessionValue, verifySession, safeNext, adminLoginAllowed } from "../lib/auth.ts";

test("signed session round-trips", () => {
  assert.equal(verifySession(sessionValue("sunny_day")), "sunny_day");
});

test("a hand-made cookie can't claim a username (e.g. an admin)", () => {
  assert.equal(verifySession("trill"), null);
  assert.equal(verifySession("trill.forged"), null);
  const real = sessionValue("bob");
  assert.equal(verifySession("trill." + real.split(".")[1]), null);
});

test("login redirects only to same-site paths", () => {
  assert.equal(safeNext("/new"), "/new");
  assert.equal(safeNext("//evil.example"), "/");
  assert.equal(safeNext("/\\evil.example"), "/");
  assert.equal(safeNext("https://evil.example"), "/");
  assert.equal(safeNext(undefined), "/");
});

test("admin password is checked when set", () => {
  process.env.ADMIN_PASSWORD = "s3cret";
  assert.equal(adminLoginAllowed("s3cret"), true);
  assert.equal(adminLoginAllowed("nope"), false);
  delete process.env.ADMIN_PASSWORD;
});
