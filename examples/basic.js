"use strict";

const { createGoatFCA } = require("../");

async function main() {
  const fca = createGoatFCA();
  fca.adapter.on("sent", (message) => console.log("Action simulée :", message));

  await fca.client.sendText("utilisateur-test", "Bonjour depuis GOAT-FCA !");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
