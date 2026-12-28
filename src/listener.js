"use strict";

const { EVENT_NAMES } = require("./adapters/mock");

function createListener(adapter) {
  if (!adapter || typeof adapter.onAnyEvent !== "function") {
    throw new Error("GOAT-FCA listen() nécessite un adaptateur avec onAnyEvent().");
  }

  return function listen(handlers = {}) {
    if (!handlers || typeof handlers !== "object" || Array.isArray(handlers)) {
      throw new TypeError("listen() attend un objet de fonctions de rappel.");
    }

    for (const [name, handler] of Object.entries(handlers)) {
      if (name !== "all" && !EVENT_NAMES.includes(name)) {
        throw new Error(`Événement inconnu : ${name}`);
      }
      if (typeof handler !== "function") {
        throw new TypeError(`Le gestionnaire "${name}" doit être une fonction.`);
      }
    }

    const unsubscribe = adapter.onAnyEvent((event) => {
      const handler = handlers[event.type];
      if (handler) handler(event);
      if (handlers.all) handlers.all(event);
    });

    let active = true;
    return function stopListening() {
      if (!active) return;
      active = false;
      if (typeof unsubscribe === "function") unsubscribe();
    };
  };
}

module.exports = { createListener };
