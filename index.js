"use strict";

const clientModule = require("./src/client");
const { createMockAdapter, MockAdapter, EVENT_NAMES } = require("./src/adapters/mock");
const { createGoatBotBridge } = require("./src/goatbot-bridge");
const { createListener } = require("./src/listener");

function createGoatFCA(options = {}) {
  const adapter = options.adapter || createMockAdapter();
  const client = clientModule.createClient({ adapter });
  const listen = createListener(adapter);

  return {
    client,
    adapter,
    events: EVENT_NAMES,
    listen,
    createGoatBotBridge: (bridgeOptions = {}) =>
      createGoatBotBridge({ ...bridgeOptions, client }),
    connectGoatBot: (bridgeOptions = {}) => {
      if (typeof adapter.onAnyEvent !== "function") {
        throw new Error("Cet adaptateur ne fournit pas onAnyEvent().");
      }
      const handler = createGoatBotBridge({ ...bridgeOptions, client });
      return adapter.onAnyEvent((event) => {
        Promise.resolve(handler(event)).catch((error) => {
          // Événement dédié pour éviter les rejets non gérés du gestionnaire async.
          if (typeof adapter.emit === "function") {
            adapter.emit("bridge:error", error, event);
          }
        });
      });
    }
  };
}

module.exports = {
  createClient: clientModule.createClient,
  MessengerClient: clientModule.MessengerClient,
  createGoatFCA,
  createMockAdapter,
  MockAdapter,
  EVENT_NAMES,
  createGoatBotBridge
};
