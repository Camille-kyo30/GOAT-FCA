"use strict";

const crypto = require("node:crypto");

function verifyWebhook(mode, token, expectedToken, challenge) {
  if (mode === "subscribe" && token && expectedToken && token === expectedToken) {
    return String(challenge || "");
  }
  return null;
}

function createWebhookRouter(express, options = {}) {
  if (!express || typeof express.Router !== "function") {
    throw new TypeError("Pass the Express module to createWebhookRouter(express).");
  }

  const router = express.Router();
  const verifyToken = options.verifyToken || process.env.VERIFY_TOKEN;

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

  router.post("/", express.json({ type: "application/json" }), (req, res) => {
    if (req.body?.object !== "page") return res.sendStatus(404);

    res.sendStatus(200);
    if (typeof options.onEvent === "function") {
      Promise.resolve(options.onEvent(req.body)).catch((error) => {
        if (typeof options.onError === "function") options.onError(error);
      });
    }
  });

  return router;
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

module.exports = { createWebhookRouter, verifyWebhook, verifySignature };
