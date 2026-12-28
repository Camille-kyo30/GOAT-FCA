"use strict";

const { createGoatFCA } = require("../");

const fca = createGoatFCA();

fca.connectGoatBot({
  onMessage: async ({ text, reply }) => {
    if (text.toLowerCase() === "ping") {
      await reply("Pong depuis GOAT-FCA !");
    }
  }
});

fca.adapter.simulateIncoming({
  senderId: "utilisateur-test",
  text: "ping"
});
