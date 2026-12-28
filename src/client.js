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
  }

  async request(endpoint, { method = "GET", body } = {}) {
    const url = new URL(`${this.baseUrl}/${endpoint.replace(/^\/+/, "")}`);
    url.searchParams.set("access_token", this.pageAccessToken);

    const response = await fetch(url, {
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
    if (!payload || typeof payload !== "object") {
      throw new TypeError("message must be a string or a Messenger message object.");
    }

    return this.request("me/messages", {
      method: "POST",
      body: {
        recipient: { id: recipientId },
        message: payload,
        messaging_type: options.messagingType || "RESPONSE"
      }
    });
  }

  async getUserInfo(userId, fields = ["first_name", "last_name", "profile_pic"]) {
    if (!userId) throw new TypeError("userId is required.");
    const url = new URL(`${this.baseUrl}/${encodeURIComponent(userId)}`);
    url.searchParams.set("fields", fields.join(","));
    url.searchParams.set("access_token", this.pageAccessToken);

    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      const error = new Error(data.error?.message || `Meta Graph API request failed: HTTP ${response.status}`);
      error.status = response.status;
      error.details = data.error || data;
      throw error;
    }
    return data;
  }
}

function createClient(options) {
  return new MessengerClient(options);
}

module.exports = { MessengerClient, createClient };
