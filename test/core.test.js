"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createClient,
  verifyWebhook,
  verifySignature,
  parseWebhookEvents,
  createGoatBotBridge
} = require("../");

test("verifyWebhook accepts the configured verification token", () => {
  assert.equal(verifyWebhook("subscribe", "secret", "secret", "123"), "123");
  assert.equal(verifyWebhook("subscribe", "wrong", "secret", "123"), null);
});

test("parseWebhookEvents normalizes Messenger message events", () => {
  const events = parseWebhookEvents({
    object: "page",
    entry: [{ messaging: [{ sender: { id: "PSID_1" }, message: { text: "Salut" }, timestamp: 10 }] }]
  });
  assert.equal(events.length, 1);
  assert.equal(events[0].senderId, "PSID_1");
  assert.equal(events[0].message.text, "Salut");
});

test("parseWebhookEvents ignores non-Page payloads", () => {
  assert.deepEqual(parseWebhookEvents({ object: "user", entry: [] }), []);
});

test("verifySignature rejects missing signature inputs", () => {
  assert.equal(verifySignature(Buffer.from("{}"), null, "app-secret"), false);
});

test("createClient requires a Page access token", () => {
  assert.throws(() => createClient({}), /PAGE_ACCESS_TOKEN/);
});

test("GOATBOT bridge forwards message and reply callback", async () => {
  let sent;
  const client = { sendText: async (id, text) => { sent = { id, text }; } };
  const bridge = createGoatBotBridge({
    client,
    onMessage: async ({ senderId, text, reply }) => {
      assert.equal(senderId, "PSID_2");
      assert.equal(text, "Ping");
      await reply("Pong");
    }
  });

  await bridge({ senderId: "PSID_2", message: { text: "Ping" } });
  assert.deepEqual(sent, { id: "PSID_2", text: "Pong" });
});
