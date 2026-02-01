import streamDeck from "@elgato/streamdeck";

import { Mute } from "./actions/mute";
import { Deafen } from "./actions/deafen";
import { startWS } from "./server";

// Start Websocket server and get pubsub
let pubsub = startWS();

// Debug logging
pubsub.subscribe(message => {
    streamDeck.logger.debug(message);
});

// register actions
streamDeck.actions.registerAction(new Mute(pubsub));
streamDeck.actions.registerAction(new Deafen(pubsub));

// Finally, connect to the Stream Deck.
streamDeck.connect();
