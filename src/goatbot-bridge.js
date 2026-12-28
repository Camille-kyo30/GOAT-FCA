"use strict";

/** Relie les événements normalisés au gestionnaire GOATBOT V3. */
function createGoatBotBridge({ client, onMessage, onEvent } = {}) {
  if (!client || typeof client.sendText !== "function") {
    throw new TypeError("client doit être un client GOAT-FCA.");
  }
  if (typeof onMessage !== "function") {
    throw new TypeError("onMessage doit être une fonction.");
  }

  return async function handleMessengerEvent(event) {
    if (typeof onEvent === "function") await onEvent(event);
    if (event?.type && event.type !== "message") return;
    if (!event?.message || !event.senderId) return;

    const text = event.message.text || "";
    if (!text.trim()) return;

    return onMessage({
      senderId: event.senderId,
      text,
      timestamp: event.timestamp,
      rawMessage: event.message,
      reply: (answer, options) => client.sendText(event.senderId, answer, options)
    });
  };
}

module.exports = { createGoatBotBridge };
