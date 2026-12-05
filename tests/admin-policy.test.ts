import test from "node:test";
import assert from "node:assert/strict";
import { adminEnabled, validAdmin } from "../server/adminPolicy";
test("missing or short secret disables admin", () => {
  assert.equal(adminEnabled(undefined),false);
  assert.equal(adminEnabled("short"),false);
  assert.equal(validAdmin("admin","short",undefined),false);
});
test("only configured credential and username work", () => {
  const secret = "synthetic-test-secret-12345";
  assert.equal(validAdmin("admin",secret,secret),true);
  assert.equal(validAdmin("other",secret,secret),false);
  assert.equal(validAdmin("admin","incorrect",secret),false);
});
