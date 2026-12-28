"use strict";

const { createClient, MessengerClient } = require("./src/client");
const {
  createWebhookRouter,
  verifyWebhook,
  verifySignature,
  parseWebhookEvents
} = require("./src/webhook");

module.exports = {
  createClient,
  MessengerClient,
  createWebhookRouter,
  verifyWebhook,
  verifySignature,
  parseWebhookEvents
};
