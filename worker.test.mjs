import assert from "node:assert/strict";
import test from "node:test";
import worker, { VisitorCounter } from "./worker.mjs";

const origin = "https://portfolio.example";

function createEnvironment() {
  const values = new Map();
  const storage = {
    async get(key) {
      return values.get(key);
    },
    async transaction(callback) {
      return callback({
        get: async (key) => values.get(key),
        put: async (key, value) => values.set(key, value)
      });
    }
  };
  const durableObject = new VisitorCounter({ storage });
  const env = {
    ALLOWED_ORIGINS: origin,
    VISITOR_COUNTER: {
      idFromName: (name) => name,
      get: () => durableObject
    }
  };
  return { env, durableObject };
}

test("increments shared visit total and returns the new count", async () => {
  const { env } = createEnvironment();
  const response = await worker.fetch(new Request("https://counter.example/api/visit", {
    method: "POST",
    headers: { Origin: origin }
  }), env);

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
  assert.deepEqual(await response.json(), { count: 1 });
});

test("does not expose the read-only count endpoint", async () => {
  const { env } = createEnvironment();
  const response = await worker.fetch(new Request("https://counter.example/api/count", {
    headers: { Origin: origin }
  }), env);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Not found" });
});

test("rejects unapproved origins before touching the counter", async () => {
  let counterUsed = false;
  const env = {
    ALLOWED_ORIGINS: origin,
    VISITOR_COUNTER: {
      idFromName: () => "portfolio-total",
      get: () => {
        counterUsed = true;
        throw new Error("Counter should not be used");
      }
    }
  };
  const response = await worker.fetch(new Request("https://counter.example/api/visit", {
    method: "POST",
    headers: { Origin: "https://unapproved.example" }
  }), env);

  assert.equal(response.status, 403);
  assert.equal(counterUsed, false);
});

test("reports missing origin configuration", async () => {
  const response = await worker.fetch(new Request("https://counter.example/api/visit", {
    headers: { Origin: origin }
  }), { ALLOWED_ORIGINS: "" });

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "Counter origins are not configured" });
});
