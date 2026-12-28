"use strict";

const crypto = require("node:crypto");

function verifyWebhook(mode, token, expectedToken, challenge) {
  if (mode === "subscribe" && token && expectedToken && token === expectedToken) {
    return String(challenge || "");
  }
  return null;
}

function verifySignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret || !signatureHeader || !Buffer.isBuffer(rawBody)) return false;

  const expected = "sha256=" + crypto
    .createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex");

  const actualBuffer = Buffer.from(signatureHeader);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

function parseWebhookEvents(body) {
  if (!body || body.object !== "page" || !Array.isArray(body.entry)) return [];
  const events = [];

  for (const entry of body.entry) {
    for (const event of entry.messaging || []) {
      events.push({
        senderId: event.sender?.id || null,
        recipientId: event.recipient?.id || null,
        timestamp: event.timestamp || null,
        message: event.message || null,
        postback: event.postback || null,
        delivery: event.delivery || null,
        read: event.read || null,
        raw: event
      });
    }
  }
  return events;
}

function createWebhookRouter(express, options = {}) {
  if (!express || typeof express.Router !== "function" || typeof express.json !== "function") {
    throw new TypeError("Pass the Express module to createWebhookRouter(express).");
  }

  const router = express.Router();
  const verifyToken = options.verifyToken || process.env.VERIFY_TOKEN;
  const appSecret = options.appSecret || process.env.META_APP_SECRET;

  router.get("/", (req, res) => {
    const challenge = verifyWebhook(
      req.query["hub.mode"],
      req.query["hub.verify_token"],
      verifyToken,
      req.query["hub.challenge"]
    );

    if (challenge === null) return res.sendStatus(403);
    return res.status(200).send(challenge);
  });

  router.post("/", express.json({
    type: "application/json",
    verify: (req, res, buffer) => { req.rawBody = Buffer.from(buffer); }
  }), (req, res) => {
    if (req.body?.object !== "page") return res.sendStatus(404);

    if (appSecret && !verifySignature(req.rawBody, req.get("x-hub-signature-256"), appSecret)) {
      return res.sendStatus(401);
    }

    const events = parseWebhookEvents(req.body);
    res.sendStatus(200);

    if (typeof options.onEvent === "function") {
      for (const event of events) {
        Promise.resolve(options.onEvent(event, req.body)).catch((error) => {
          if (typeof options.onError === "function") options.onError(error);
        });
      }
    }
  });

  return router;
}

module.exports = { createWebhookRouter, verifyWebhook, verifySignature, parseWebhookEvents };
