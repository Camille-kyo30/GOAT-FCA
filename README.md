# GOAT-FCA

**GOAT DEVELOPMENT TEAM** — lightweight JavaScript client for the official Meta Messenger Platform.

> GOAT-FCA targets Facebook Pages through Meta's official Messenger Platform. It is not a personal Facebook-account login library and does not automate personal accounts.

## Requirements

- Node.js 18 or newer
- A Facebook Page and a Meta app configured for Messenger
- A Page access token and the permissions/review required by Meta
- A public HTTPS webhook URL to receive events

## Development install

```bash
git clone https://github.com/Camille-kyo30/GOAT-FCA.git
cd GOAT-FCA
npm install
```

GOAT-FCA uses Node.js built-in `fetch`; no HTTP dependency is required.

## Quick start

```js
const { createClient } = require("./");

const api = createClient({
  pageAccessToken: process.env.PAGE_ACCESS_TOKEN,
  graphApiVersion: process.env.GRAPH_API_VERSION || "v23.0"
});

api.sendText("RECIPIENT_PSID", "Hello from GOAT-FCA!")
  .then(console.log)
  .catch(console.error);
```

Never commit Page access tokens, app secrets, passwords, cookies, or other credentials to GitHub.

## Sending messages

```js
await api.sendText(recipientId, "Hello!");
await api.sendAttachment(recipientId, "image", "https://example.com/image.jpg");
await api.sendAction(recipientId, "typing_on");
await api.markSeen(recipientId);
```

Attachment URLs must be public HTTPS URLs. Supported attachment types: `image`, `audio`, `video`, and `file`.

## Webhook

Install Express in the application that hosts your webhook:

```bash
npm install express
```

```js
const express = require("express");
const { createWebhookRouter } = require("./");

const app = express();

app.use("/webhook", createWebhookRouter(express, {
  verifyToken: process.env.VERIFY_TOKEN,
  appSecret: process.env.META_APP_SECRET,
  onEvent: async (event) => {
    console.log("Event:", event.senderId, event.message?.text);
  },
  onError: console.error
}));

app.listen(process.env.PORT || 3000);
```

The router verifies the webhook challenge and, when `META_APP_SECRET` is configured, validates Meta's `X-Hub-Signature-256` signature using the raw request body. Do not add another JSON parser before this router on the same route, because signature verification needs the raw body.

## GOATBOT V3 bridge

GOAT-FCA exports `createGoatBotBridge({ client, onMessage, onEvent? })`. It converts incoming webhook messages into a simple object with `senderId`, `text`, and a `reply(answer)` function.

```js
const {
  createClient,
  createWebhookRouter,
  createGoatBotBridge
} = require("./");
const express = require("express");

const api = createClient({ pageAccessToken: process.env.PAGE_ACCESS_TOKEN });

// Connect this callback to the real message/command handler in your GOATBOT V3 fork.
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
  onError: console.error
}));
app.listen(process.env.PORT || 3000);
```

The example handler is a demonstration. The exact integration point must be connected to the actual GOATBOT V3 command handler; different forks use different internal interfaces. See `examples/goatbot-v3.js`.

## Tests

Run the built-in test suite with:

```bash
npm test
```

## Public API

- `createClient({ pageAccessToken, graphApiVersion, fetch })`
- `client.sendMessage(recipientId, message, options?)`
- `client.sendText(recipientId, text, options?)`
- `client.sendAttachment(recipientId, type, httpsUrl, options?)`
- `client.sendAction(recipientId, action)`
- `client.markSeen(recipientId)`
- `client.getUserInfo(userId, fields?)`
- `createWebhookRouter(express, options)`
- `verifyWebhook(mode, token, expectedToken, challenge)`
- `verifySignature(rawBody, signatureHeader, appSecret)`
- `parseWebhookEvents(body)`
- `createGoatBotBridge({ client, onMessage, onEvent? })`

## Important

- Use only recipients and conversations permitted by Meta's Messenger Platform policies.
- Messaging availability, recipient identifiers, permissions, and message windows are controlled by Meta.
- Check Meta's current Graph API version before deployment and set `GRAPH_API_VERSION` accordingly.
- This is an early development release. Run tests and validate it with a development Page before production use.

## License

MIT
