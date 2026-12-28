"use strict";

// Point d'entree public de GOAT-FCA.
// Cette version utilise actuellement l'adaptateur officiel Meta Messenger
// pour les Pages. Elle ne gere pas les sessions personnelles fbstate.

const clientModule = require("./src/client");
const webhookModule = require("./src/webhook");
const { createGoatBotBridge } = require("./src/goatbot-bridge");

/**
 * Cree une instance GOAT-FCA avec le transport configure.
 * Pour la version actuelle, fournir pageAccessToken ou PAGE_ACCESS_TOKEN.
 */
function createGoatFCA(options = {}) {
  const client = clientModule.createClient(options);

  return {
    client,
    createGoatBotBridge: (bridgeOptions = {}) =>
      createGoatBotBridge({ ...bridgeOptions, client })
  };
}

module.exports = {
  // Client Messenger
  createClient: clientModule.createClient,
  MessengerClient: clientModule.MessengerClient,

  // Facade principale
  createGoatFCA,

  // Webhooks et evenements
  createWebhookRouter: webhookModule.createWebhookRouter,
  verifyWebhook: webhookModule.verifyWebhook,
  verifySignature: webhookModule.verifySignature,
  parseWebhookEvents: webhookModule.parseWebhookEvents,

  // Liaison avec GOATBOT V3
  createGoatBotBridge
};
