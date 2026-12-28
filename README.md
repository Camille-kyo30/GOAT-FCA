# GOAT-FCA

**GOAT DEVELOPMENT TEAM** — bibliothèque JavaScript modulaire pour développer et tester une interface Messenger avec GOATBOT V3.

## État actuel

GOAT-FCA utilise maintenant une architecture indépendante du transport :

- `src/client.js` : fonctions communes du client.
- `src/adapters/mock.js` : adaptateur simulé pour les tests locaux.
- `src/goatbot-bridge.js` : liaison entre les événements entrants et le gestionnaire de commandes GOATBOT V3.
- `index.js` : point d'entrée public.

**Important :** l'adaptateur fourni est une simulation locale. Il ne se connecte pas à Facebook, n'envoie pas de vrais messages et ne charge aucun fichier de session ou cookie. Aucun mécanisme de connexion à un compte personnel n'est inclus.

## Prérequis

- Node.js 18 ou plus récent
- Git

## Installation

```bash
git clone https://github.com/Camille-kyo30/GOAT-FCA.git
cd GOAT-FCA
npm install
```

## Démarrage rapide

```js
const { createGoatFCA } = require("./");

const fca = createGoatFCA();

// Message simulé : rien n'est envoyé sur Facebook.
fca.client.sendText("utilisateur-test", "Bonjour !")
  .then(console.log)
  .catch(console.error);
```

## Tester la réception d'un message

```js
const { createGoatFCA } = require("./");

const fca = createGoatFCA();

fca.adapter.onMessage((event) => {
  console.log("Message reçu :", event.message.text);
});

fca.adapter.simulateIncoming({
  senderId: "utilisateur-test",
  text: "Bonjour GOATBOT"
});
```

## Relier le bridge à GOATBOT V3

```js
const { createGoatFCA } = require("./");

const fca = createGoatFCA();

fca.connectGoatBot({
  onMessage: async ({ senderId, text, reply }) => {
    if (text.toLowerCase() === "ping") {
      await reply("Pong depuis GOAT-FCA !");
    }
  }
});

// Simule un message entrant pour vérifier le branchement.
fca.adapter.simulateIncoming({
  senderId: "utilisateur-test",
  text: "ping"
});
```

Le callback `onMessage` doit ensuite être raccordé au gestionnaire réel de commandes de ta version GOATBOT V3.

## Adaptateurs

Un adaptateur est un objet qui fournit les méthodes de transport utilisées par `MessengerClient`, par exemple `sendText()`. Tu peux injecter ton propre adaptateur :

```js
const { createGoatFCA } = require("./");

const adapter = {
  async sendText(recipientId, text) {
    // Implémentation du transport autorisé de ton application.
    return { ok: true, recipientId, text };
  }
};

const fca = createGoatFCA({ adapter });
```

Le développement d'un adaptateur réel doit respecter les règles et les mécanismes d'accès autorisés par le service concerné. Ne place jamais de mot de passe, cookie, jeton ou secret dans le dépôt GitHub.

## Tests

```bash
npm test
```

## Fonctions publiques

- `createGoatFCA({ adapter? })`
- `createClient({ adapter })`
- `client.sendText(recipientId, text)`
- `client.sendMessage(recipientId, message)`
- `client.sendAttachment(recipientId, type, httpsUrl)`
- `client.sendAction(recipientId, action)`
- `client.markSeen(recipientId)`
- `client.getUserInfo(userId)`
- `adapter.onMessage(callback)`
- `adapter.simulateIncoming({ senderId, text })`
- `fca.connectGoatBot({ onMessage, onEvent? })`

## Licence

MIT
