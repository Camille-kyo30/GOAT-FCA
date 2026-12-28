"use strict";

/**
 * Adapts normalized GOAT-FCA webhook events to a GOATBOT V3 message handler.
 * The handler is supplied by the bot project because GOATBOT forks expose
 * different internal command-handler interfaces.
 */
function createGoatBotBridge({ client, onMessage, onEvent } = {}) {
  if (!client || typeof client.sendText !== "function") {
    throw new TypeError("client must be a GOAT-FCA client.");
  }
  if (typeof onMessage !== "function") {
    throw new TypeError("onMessage must be your GOATBOT V3 message-handler function.");
  }

  return async function handleMessengerEvent(event) {
    if (typeof onEvent === "function") await onEvent(event);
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
