"use strict";

const { createGoatFCA } = require("../");

async function main() {
  const fca = createGoatFCA();

  fca.listen({
    message: (event) => console.log("Message simulé :", event.message.text),
    all: (event) => console.log("Événement :", event.type)
  });

  fca.adapter.simulateIncoming({
    senderId: "utilisateur-demo",
    text: "Bonjour GOAT-FCA"
  });

  const result = await fca.client.sendText(
    "utilisateur-demo",
    "Réponse de démonstration"
  );
  console.log("Envoi simulé :", result);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
