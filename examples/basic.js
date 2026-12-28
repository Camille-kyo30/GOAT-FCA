"use strict";

const { createClient } = require("../");

const api = createClient({
  pageAccessToken: process.env.PAGE_ACCESS_TOKEN,
  graphApiVersion: process.env.GRAPH_API_VERSION
});

async function main() {
  const recipientId = process.env.RECIPIENT_ID;
  if (!recipientId) throw new Error("Set RECIPIENT_ID before running this example.");

  const result = await api.sendMessage(recipientId, "Hello from GOAT-FCA!");
  console.log("Message accepted by Meta:", result);
}

main().catch((error) => {
  console.error("GOAT-FCA error:", error.message);
  process.exitCode = 1;
});
