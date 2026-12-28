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

GOAT-FCA currently uses Node.js built-in `fetch`; no HTTP dependency is required.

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

GOAT-FCA provides normalized events. Connect those events to your bot's existing command handler rather than assuming a specific GOATBOT V3 internal function:

```js
const { createWebhookRouter } = require("./");
const express = require("express");

const app = express();

app.use("/webhook", createWebhookRouter(express, {
  verifyToken: process.env.VERIFY_TOKEN,
  appSecret: process.env.META_APP_SECRET,
  onEvent: async (event) => {
    if (!event.message || !event.senderId) return;

    const text = event.message.text || "";
    if (!text) return;

    // Replace this callback with the message-handler interface
    // that your GOATBOT V3 project actually exposes.
    await goatbotMessageHandler({
      senderId: event.senderId,
      text,
      reply: (answer) => api.sendText(event.senderId, answer)
    });
  }
}));

```

The `goatbotMessageHandler` and `api` identifiers above must be connected to your real GOATBOT V3 code; they are intentionally not guessed by this library.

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

## Important

- Use only recipients and conversations permitted by Meta's Messenger Platform policies.
- Messaging availability, recipient identifiers, permissions, and message windows are controlled by Meta.
- Check Meta's current Graph API version before deployment and set `GRAPH_API_VERSION` accordingly.
- This is an early development release. Run tests and validate it with a development Page before production use.

## License

MIT
