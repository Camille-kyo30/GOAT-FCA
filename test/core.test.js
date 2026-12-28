"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createGoatFCA, createMockAdapter, createGoatBotBridge } = require("../");

test("GOAT-FCA crée un client avec adaptateur simulé par défaut", async () => {
  const fca = createGoatFCA();
  const result = await fca.client.sendText("test-user", "Salut");
  assert.equal(result.ok, true);
  assert.equal(result.simulated, true);
  assert.equal(fca.adapter.sentMessages.length, 1);
});

test("l'adaptateur simule la réception d'un message", () => {
  const adapter = createMockAdapter();
  let received;
  adapter.onMessage((event) => { received = event; });
  adapter.simulateIncoming({ senderId: "user-1", text: "Bonjour" });
  assert.equal(received.senderId, "user-1");
  assert.equal(received.message.text, "Bonjour");
});

test("le bridge transmet le message à GOATBOT et permet de répondre", async () => {
  const fca = createGoatFCA();
  let handled;
  fca.connectGoatBot({
    onMessage: async ({ senderId, text, reply }) => {
      handled = { senderId, text };
      await reply("Réponse de test");
    }
  });

  fca.adapter.simulateIncoming({ senderId: "user-2", text: "Ping" });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(handled, { senderId: "user-2", text: "Ping" });
  assert.equal(fca.adapter.sentMessages[0].text, "Réponse de test");
});

test("le client refuse un adaptateur incomplet", () => {
  assert.throws(() => createGoatFCA({ adapter: {} }), /adapter/);
});

test("le bridge refuse un gestionnaire manquant", () => {
  const fca = createGoatFCA();
  assert.throws(() => createGoatBotBridge({ client: fca.client }), /onMessage/);
});
