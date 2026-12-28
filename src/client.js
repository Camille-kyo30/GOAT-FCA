"use strict";

/**
 * Client indépendant du transport. Il délègue les opérations à un adaptateur.
 * En développement, utiliser l'adaptateur simulé fourni par GOAT-FCA.
 */
class MessengerClient {
  constructor({ adapter } = {}) {
    if (!adapter || typeof adapter.sendText !== "function") {
      throw new TypeError("Un adapter avec sendText() est requis.");
    }
    this.adapter = adapter;
  }

  sendText(recipientId, text, options) {
    if (!recipientId) throw new TypeError("recipientId est requis.");
    if (typeof text !== "string" || !text.trim()) {
      throw new TypeError("text doit être un texte non vide.");
    }
    return this.adapter.sendText(recipientId, text, options);
  }

  sendMessage(recipientId, message, options) {
    if (typeof message === "string") return this.sendText(recipientId, message, options);
    if (!message || typeof message !== "object" || Array.isArray(message)) {
      throw new TypeError("message doit être un texte ou un objet.");
    }
    if (typeof message.text === "string") {
      return this.sendText(recipientId, message.text, options);
    }
    if (typeof this.adapter.sendMessage !== "function") {
      throw new Error("Cet adaptateur ne prend pas en charge ce type de message.");
    }
    return this.adapter.sendMessage(recipientId, message, options);
  }

  sendAttachment(recipientId, type, url, options) {
    if (typeof this.adapter.sendAttachment !== "function") {
      throw new Error("Les pièces jointes ne sont pas prises en charge par cet adaptateur.");
    }
    return this.adapter.sendAttachment(recipientId, type, url, options);
  }

  sendAction(recipientId, action) {
    if (typeof this.adapter.sendAction !== "function") {
      throw new Error("Les actions ne sont pas prises en charge par cet adaptateur.");
    }
    return this.adapter.sendAction(recipientId, action);
  }

  markSeen(recipientId) {
    return this.sendAction(recipientId, "mark_seen");
  }

  getUserInfo(userId) {
    if (typeof this.adapter.getUserInfo !== "function") {
      throw new Error("getUserInfo n'est pas pris en charge par cet adaptateur.");
    }
    return this.adapter.getUserInfo(userId);
  }
}

function createClient(options = {}) {
  return new MessengerClient(options);
}

module.exports = { MessengerClient, createClient };
