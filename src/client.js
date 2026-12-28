"use strict";

class MessengerClient {
  constructor(options = {}) {
    const pageAccessToken = options.pageAccessToken || process.env.PAGE_ACCESS_TOKEN;
    if (!pageAccessToken) {
      throw new Error("Missing PAGE_ACCESS_TOKEN. Provide pageAccessToken or set the environment variable.");
    }

    this.pageAccessToken = pageAccessToken;
    this.graphApiVersion = (options.graphApiVersion || process.env.GRAPH_API_VERSION || "v23.0").replace(/^\/+|\/+$/g, "");
    this.baseUrl = `https://graph.facebook.com/${this.graphApiVersion}`;
    this.fetch = options.fetch || globalThis.fetch;
    if (typeof this.fetch !== "function") throw new Error("Node.js fetch is required (Node 18+).");
  }

  async request(endpoint, { method = "GET", body, query = {} } = {}) {
    const url = new URL(`${this.baseUrl}/${endpoint.replace(/^\/+/, "")}`);
    url.searchParams.set("access_token", this.pageAccessToken);
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }

    const response = await this.fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      const error = new Error(data.error?.message || `Meta Graph API request failed: HTTP ${response.status}`);
      error.status = response.status;
      error.details = data.error || data;
      throw error;
    }
    return data;
  }

  async sendMessage(recipientId, message, options = {}) {
    if (!recipientId) throw new TypeError("recipientId is required.");
    const payload = typeof message === "string" ? { text: message } : message;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new TypeError("message must be a string or a Messenger message object.");
    }

    return this.request("me/messages", {
      method: "POST",
      body: {
        recipient: { id: recipientId },
        message: payload,
        messaging_type: options.messagingType || "RESPONSE",
        ...(options.notificationType ? { notification_type: options.notificationType } : {})
      }
    });
  }

  sendText(recipientId, text, options) {
    if (typeof text !== "string" || !text.trim()) throw new TypeError("text must be a non-empty string.");
    return this.sendMessage(recipientId, { text }, options);
  }

  sendAttachment(recipientId, type, url, options = {}) {
    const allowed = ["image", "audio", "video", "file"];
    if (!allowed.includes(type)) throw new TypeError(`type must be one of: ${allowed.join(", ")}.`);
    if (typeof url !== "string" || !/^https:\/\//i.test(url)) {
      throw new TypeError("Attachment URL must be a public HTTPS URL.");
    }

    return this.sendMessage(recipientId, {
      attachment: {
        type,
        payload: { url, is_reusable: options.isReusable !== false }
      }
    }, options);
  }

  sendAction(recipientId, action) {
    const allowed = ["typing_on", "typing_off", "mark_seen"];
    if (!allowed.includes(action)) throw new TypeError(`action must be one of: ${allowed.join(", ")}.`);
    return this.request("me/messages", {
      method: "POST",
      body: { recipient: { id: recipientId }, sender_action: action }
    });
  }

  markSeen(recipientId) {
    return this.sendAction(recipientId, "mark_seen");
  }

  async getUserInfo(userId, fields = ["first_name", "last_name", "profile_pic"]) {
    if (!userId) throw new TypeError("userId is required.");
    if (!Array.isArray(fields) || fields.some((field) => typeof field !== "string")) {
      throw new TypeError("fields must be an array of strings.");
    }
    return this.request(encodeURIComponent(userId), { query: { fields: fields.join(",") } });
  }
}

function createClient(options) {
  return new MessengerClient(options);
}

module.exports = { MessengerClient, createClient };
