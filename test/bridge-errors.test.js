"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createGoatFCA } = require("../");

test("connectGoatBot captures rejected async handlers as bridge:error", async () => {
  const fca = createGoatFCA();
  const expected = new Error("handler failed");
  let received;

  fca.adapter.once("bridge:error", (error, event) => {
    received = { error, event };
  });

  fca.connectGoatBot({
    onMessage: async () => {
      throw expected;
    }
  });

  fca.adapter.simulateIncoming({ senderId: "test-user", text: "hello" });
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(received.error, expected);
  assert.equal(received.event.type, "message");
});

test("connectGoatBot returns an unsubscribe function", () => {
  const fca = createGoatFCA();
  let count = 0;

  const stop = fca.connectGoatBot({
    onMessage: async () => { count += 1; }
  });

  assert.equal(typeof stop, "function");
  stop();
  fca.adapter.simulateIncoming({ senderId: "test-user", text: "hello" });
  assert.equal(count, 0);
});
