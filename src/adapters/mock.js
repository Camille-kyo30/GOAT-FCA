"use strict";

const { EventEmitter } = require("node:events");

const EVENT_NAMES = ["message", "message_reply", "reaction", "typing", "disconnect"];

/** Adaptateur de test local : aucun compte ni service externe n'est contacté. */
class MockAdapter extends EventEmitter {
  constructor() {
    super();
    this.sentMessages = [];
    this.connected = true;
  }

  async sendText(recipientId, text, options = {}) {
    const record = { type: "text", recipientId: String(recipientId), text, options, timestamp: Date.now() };
    this.sentMessages.push(record);
    this.emit("sent", record);
    return { ok: true, simulated: true, message: record };
  }

  async sendMessage(recipientId, message, options = {}) {
    const record = { type: "message", recipientId: String(recipientId), message, options, timestamp: Date.now() };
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

  onAnyEvent(listener) {
    if (typeof listener !== "function") throw new TypeError("listener doit être une fonction.");
    const handler = (type, event) => listener({ type, ...event });
    this.on("fca:event", handler);
    return () => this.off("fca:event", handler);
  }

  emitEvent(type, payload = {}) {
    if (!EVENT_NAMES.includes(type)) throw new TypeError("Type d'événement inconnu.");
    const event = { ...payload, timestamp: payload.timestamp || Date.now(), simulated: true };
    this.emit(type, event);
    this.emit("fca:event", type, event);
    return event;
  }

  simulateIncoming({ senderId, text, timestamp } = {}) {
    if (!senderId || typeof text !== "string") {
      throw new TypeError("senderId et text sont requis.");
    }
    return this.emitEvent("message", {
      senderId: String(senderId),
      message: { text },
      timestamp
    });
  }

  simulateReply({ senderId, messageId, text, timestamp } = {}) {
    return this.emitEvent("message_reply", {
      senderId: String(senderId || ""),
      messageId: messageId || null,
      text: text || "",
      timestamp
    });
  }

  simulateReaction({ senderId, messageId, reaction, timestamp } = {}) {
    return this.emitEvent("reaction", {
      senderId: String(senderId || ""),
      messageId: messageId || null,
      reaction: reaction || null,
      timestamp
    });
  }

  simulateTyping({ senderId, isTyping = true, timestamp } = {}) {
    return this.emitEvent("typing", {
      senderId: String(senderId || ""),
      isTyping: Boolean(isTyping),
      timestamp
    });
  }

  disconnect(reason = "manual") {
    if (!this.connected) return;
    this.connected = false;
    this.emitEvent("disconnect", { reason });
  }
}

function createMockAdapter() {
  return new MockAdapter();
}

module.exports = { MockAdapter, createMockAdapter, EVENT_NAMES };
