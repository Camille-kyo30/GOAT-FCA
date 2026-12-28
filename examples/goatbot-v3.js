"use strict";

const express = require("express");
const { createClient, createWebhookRouter, createGoatBotBridge } = require("../");

const api = createClient({
  pageAccessToken: process.env.PAGE_ACCESS_TOKEN,
  graphApiVersion: process.env.GRAPH_API_VERSION
});

// Replace this function body with the actual message handler
// exported by your GOATBOT V3 project.
async function goatbotV3MessageHandler(message) {
  if (message.text.toLowerCase() === "ping") {
    await message.reply("Pong depuis GOAT-FCA !");
  }
}

const handleEvent = createGoatBotBridge({
  client: api,
  onMessage: goatbotV3MessageHandler
});

const app = express();
app.use("/webhook", createWebhookRouter(express, {
  verifyToken: process.env.VERIFY_TOKEN,
  appSecret: process.env.META_APP_SECRET,
  onEvent: handleEvent,
  onError: (error) => console.error("GOAT-FCA:", error)
}));

app.listen(process.env.PORT || 3000, () => {
  console.log("GOAT-FCA webhook ready.");
});
