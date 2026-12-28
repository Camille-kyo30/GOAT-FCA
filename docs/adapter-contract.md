# Contrat des adaptateurs GOAT-FCA

GOAT-FCA sépare les fonctions communes du client de la couche de transport. Un adaptateur est injecté dans `createGoatFCA({ adapter })`.

## Méthodes

Méthodes de base :

- `sendText(recipientId, text, options)`
- `onAnyEvent(callback)` pour recevoir les événements normalisés.

Méthodes facultatives :

- `sendMessage(recipientId, message, options)`
- `sendAttachment(recipientId, type, httpsUrl, options)`
- `sendAction(recipientId, action)`
- `getUserInfo(userId)`

## Événements normalisés

Les noms exposés actuellement sont `message`, `message_reply`, `reaction`, `typing` et `disconnect`.

Chaque événement contient `type`, ses champs propres et un horodatage. Les adaptateurs doivent normaliser les données avant de les transmettre au client.

## Erreurs du bridge

Les erreurs rejetées par un gestionnaire asynchrone connecté via `connectGoatBot()` sont émises sur `bridge:error` par l'adaptateur lorsqu'il expose `emit()`. Ajoute un écouteur pour journaliser ces erreurs.

## Sécurité et limites

- Ne stocke pas de mot de passe, cookie, jeton ou session dans le dépôt.
- Ne journalise pas les secrets ni les en-têtes d'autorisation.
- Ne désactive pas la vérification TLS.
- Toute intégration réseau doit utiliser les mécanismes d'accès et autorisations prévus par le service concerné.
- L'adaptateur livré par défaut est une simulation locale : il ne se connecte à aucun compte et n'envoie aucun message réel.
