# GOAT-FCA

**GOAT DEVELOPMENT TEAM** — lightweight JavaScript client for the official Meta Messenger Platform.

> GOAT-FCA is designed for Facebook Pages using Meta's official Messenger Platform APIs. It is not a personal Facebook-account login library and does not automate personal accounts.

## Requirements

- Node.js 18 or newer
- A Facebook Page and a Meta app configured for Messenger
- A Page access token and the permissions/review required by Meta for your use case
- A public HTTPS webhook URL for receiving events

## Installation

When published:

```bash
npm install goat-fca
```

For development from this repository:

```bash
npm install
```

## Quick start

```js
const { createClient } = require("goat-fca");

const api = createClient({
  pageAccessToken: process.env.PAGE_ACCESS_TOKEN,
  graphApiVersion: process.env.GRAPH_API_VERSION || "v23.0"
});

api.sendMessage("RECIPIENT_PSID", "Hello from GOAT-FCA!")
  .then(console.log)
  .catch(console.error);
```

Set secrets as environment variables. Never commit Page access tokens, app secrets, passwords, cookies, or other credentials to GitHub.

## Webhook

Install Express in your application:

```bash
npm install express
```

Then mount the router:

```js
const express = require("express");
const { createWebhookRouter } = require("goat-fca");

const app = express();

app.use("/webhook", createWebhookRouter(express, {
  verifyToken: process.env.VERIFY_TOKEN,
  onEvent: async (body) => {
    for (const entry of body.entry || []) {
      for (const event of entry.messaging || []) {
        console.log("Messenger event received:", event);
      }
    }
  },
  onError: (error) => console.error("Webhook handler error:", error)
}));

app.listen(process.env.PORT || 3000);
```

Configure the same webhook path and verify token in your Meta app dashboard. Subscribe the Page to the events your app needs.

## API

- `createClient({ pageAccessToken, graphApiVersion })`
- `client.sendMessage(recipientId, message, options?)`
- `client.getUserInfo(userId, fields?)`
- `createWebhookRouter(express, options)`
- `verifyWebhook(mode, token, expectedToken, challenge)`
- `verifySignature(rawBody, signatureHeader, appSecret)`

## Important notes

- Use only recipients and conversations permitted by Meta's Messenger Platform policies.
- Messaging availability, recipient identifiers, permissions, and message windows are controlled by Meta.
- Check Meta's current Graph API version before deployment and set `GRAPH_API_VERSION` accordingly.
- This project is an early development release; test in a development Page before production use.

## License

MIT
