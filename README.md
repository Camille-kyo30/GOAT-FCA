# GOAT-FCA

**GOAT DEVELOPMENT TEAM** — bibliothèque JavaScript modulaire pour développer et tester une interface Messenger avec GOATBOT V3.

## État actuel

GOAT-FCA dispose d'un client indépendant du transport, d'un adaptateur de simulation locale et d'un gestionnaire d'événements.

- `src/client.js` : fonctions communes du client.
- `src/adapters/mock.js` : adaptateur simulé et événements de test.
- `src/listener.js` : gestionnaire d'événements `listen()`.
- `src/goatbot-bridge.js` : liaison avec le gestionnaire de commandes GOATBOT V3.
- `index.js` : point d'entrée public.
- `test/core.test.js` : tests automatisés.

**Important :** l'adaptateur actuel est une simulation locale. Il ne se connecte pas à Facebook et n'envoie aucun vrai message. Aucun cookie ni fichier de session n'est chargé.

## Installation

Node.js 18+ est requis.

```bash
git clone https://github.com/Camille-kyo30/GOAT-FCA.git
cd GOAT-FCA
npm install
npm test
```

## Démarrage rapide

```js
const { createGoatFCA } = require("./");

const fca = createGoatFCA();

fca.client.sendText("utilisateur-test", "Bonjour !")
  .then(console.log);
```

Toutes les opérations de cet exemple sont simulées localement.

## Gestionnaire d'événements listen()

La méthode `listen()` permet d'associer facilement une fonction à chaque événement. Elle retourne une fonction `stop()` pour arrêter l'écoute.

```js
const { createGoatFCA } = require("./");

const fca = createGoatFCA();

const stop = fca.listen({
  message: (event) => {
    console.log("Message :", event.message.text);
  },
  message_reply: (event) => {
    console.log("Réponse au message :", event.text);
  },
  reaction: (event) => {
    console.log("Réaction :", event.reaction);
  },
  typing: (event) => {
    console.log("Écriture :", event.isTyping);
  },
  disconnect: (event) => {
    console.log("Déconnexion :", event.reason);
  },
  all: (event) => {
    console.log("Événement reçu :", event.type);
  }
});

// Pour arrêter l'écoute plus tard :
stop();
```

Le callback `all` est facultatif et reçoit chaque événement en plus du callback spécifique.

## Événements disponibles

- `message` : nouveau message simulé.
- `message_reply` : réponse simulée à un message.
- `reaction` : réaction simulée.
- `typing` : état de saisie simulé.
- `disconnect` : déconnexion de l'adaptateur simulé.

## Tester les événements

```js
const { createGoatFCA } = require("./");

const fca = createGoatFCA();
fca.listen({
  all: (event) => console.log("Événement :", event.type, event)
});

fca.adapter.simulateIncoming({ senderId: "utilisateur-test", text: "Bonjour" });
fca.adapter.simulateReply({ senderId: "utilisateur-test", messageId: "message-1", text: "Ma réponse" });
fca.adapter.simulateReaction({ senderId: "utilisateur-test", messageId: "message-1", reaction: "👍" });
fca.adapter.simulateTyping({ senderId: "utilisateur-test", isTyping: true });
fca.adapter.disconnect("fin du test");
```

## Connexion au gestionnaire GOATBOT V3

```js
const { createGoatFCA } = require("./");

const fca = createGoatFCA();

fca.connectGoatBot({
  onEvent: (event) => console.log("Événement reçu :", event.type),
  onMessage: async ({ senderId, text, reply }) => {
    if (text.toLowerCase() === "ping") {
      await reply("Pong depuis GOAT-FCA !");
    }
  }
});

fca.adapter.simulateIncoming({ senderId: "utilisateur-test", text: "ping" });
```

Le callback `onMessage` doit être raccordé au véritable gestionnaire de commandes de ta version GOATBOT V3.

## Créer un adaptateur

Tu peux injecter un adaptateur personnalisé qui fournit les méthodes de transport utilisées par `MessengerClient`. Les intégrations réelles doivent employer des interfaces et des mécanismes d'accès autorisés par le service concerné.

Ne publie jamais de mots de passe, cookies, jetons ou secrets dans le dépôt.

## API publique

- `createGoatFCA({ adapter? })`
- `fca.listen({ message?, message_reply?, reaction?, typing?, disconnect?, all? })` → fonction `stop()`
- `createClient({ adapter })`
- `client.sendText(recipientId, text)`
- `client.sendMessage(recipientId, message)`
- `client.sendAttachment(recipientId, type, httpsUrl)`
- `client.sendAction(recipientId, action)`
- `client.markSeen(recipientId)`
- `client.getUserInfo(userId)`
- `adapter.onMessage(callback)`
- `adapter.onAnyEvent(callback)`
- `adapter.simulateIncoming(data)`
- `adapter.simulateReply(data)`
- `adapter.simulateReaction(data)`
- `adapter.simulateTyping(data)`
- `adapter.disconnect(reason)`
- `fca.connectGoatBot({ onMessage, onEvent? })`

## Licence

MIT
