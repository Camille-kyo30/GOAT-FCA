"use strict";

// Entrée publique de GOAT-FCA : client indépendant + adaptateur injectable.
const clientModule = require("./src/client");
const { createMockAdapter, MockAdapter } = require("./src/adapters/mock");
const { createGoatBotBridge } = require("./src/goatbot-bridge");

function createGoatFCA(options = {}) {
  const adapter = options.adapter || createMockAdapter();
  const client = clientModule.createClient({ adapter });

  return {
    client,
    adapter,
    createGoatBotBridge: (bridgeOptions = {}) =>
      createGoatBotBridge({ ...bridgeOptions, client }),
    connectGoatBot: (bridgeOptions = {}) => {
      if (typeof adapter.onMessage !== "function") {
        throw new Error("Cet adaptateur ne fournit pas onMessage().");
      }
      const handler = createGoatBotBridge({ ...bridgeOptions, client });
      return adapter.onMessage(handler);
    }
  };
}

module.exports = {
  createClient: clientModule.createClient,
  MessengerClient: clientModule.MessengerClient,
  createGoatFCA,
  createMockAdapter,
  MockAdapter,
  createGoatBotBridge
};
