"use strict";

const { EventEmitter } = require("node:events");

/**
 * Adaptateur local de démonstration.
 * Il ne se connecte à aucun compte et n'utilise aucun identifiant/cookie.
 */
class MockAdapter extends EventEmitter {
  constructor() {
    super();
    this.sentMessages = [];
  }

  async sendText(recipientId, text, options = {}) {
    const record = {
      type: "text",
      recipientId: String(recipientId),
      text,
      options,
      timestamp: Date.now()
    };
    this.sentMessages.push(record);
    this.emit("sent", record);
    return { ok: true, simulated: true, message: record };
  }

  async sendMessage(recipientId, message, options = {}) {
    const record = {
      type: "message",
      recipientId: String(recipientId),
      message,
      options,
      timestamp: Date.now()
    };
    this.sentMessages.push(record);
    this.emit("sent", record);
    return { ok: true, simulated: true, message: record };
  }

  async sendAttachment(recipientId, type, url, options = {}) {
    if (!["image", "audio", "video", "file"].includes(type)) {
      throw new TypeError("Type de pièce jointe non pris en charge.");
    }
    if (typeof url !== "string" || !/^https:\/\//i.test(url)) {
      throw new TypeError("L'URL doit commencer par https://.");
    }
    const record = { type: "attachment", recipientId: String(recipientId), attachmentType: type, url, options, timestamp: Date.now() };
    this.sentMessages.push(record);
    this.emit("sent", record);
    return { ok: true, simulated: true, message: record };
  }

  async sendAction(recipientId, action) {
    const record = { type: "action", recipientId: String(recipientId), action, timestamp: Date.now() };
    this.sentMessages.push(record);
    this.emit("sent", record);
    return { ok: true, simulated: true, action: record };
  }

  async getUserInfo(userId) {
    return { id: String(userId), simulated: true, name: "Utilisateur de test" };
  }

  onMessage(listener) {
    if (typeof listener !== "function") throw new TypeError("listener doit être une fonction.");
    this.on("message", listener);
    return () => this.off("message", listener);
  }

  simulateIncoming({ senderId, text, timestamp = Date.now() } = {}) {
    if (!senderId || typeof text !== "string") {
      throw new TypeError("senderId et text sont requis.");
    }
    const event = {
      senderId: String(senderId),
      timestamp,
      message: { text },
      simulated: true
    };
    this.emit("message", event);
    return event;
  }
}

function createMockAdapter() {
  return new MockAdapter();
}

module.exports = { MockAdapter, createMockAdapter };
