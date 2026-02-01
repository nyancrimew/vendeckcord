import { WebSocketServer } from 'ws';
import { Emitter } from '@mnasyrov/pubsub';
import streamDeck from '@elgato/streamdeck';

let connected = false;

export function IsConnected(): boolean {
    return connected;
}

export interface Message {
    type: string;
    value: string;
    origin: string;
}

export function CreateMessage(type: string, value: string): Message {
    return {type, value, origin: 'streamdeck'};
}

export function startWS(): Emitter<Message> {
    const pubsub = new Emitter<Message>();

    const server = new WebSocketServer({
        port: 6767
    });

    server.on('connection', (socket) => {
        streamDeck.logger.info('Vencord connected');
        connected = true;

        socket.on('message', (message) => {
            let msg: Message = JSON.parse(message.toString());
            pubsub.emit(msg);
        });

        const subscription = pubsub.subscribe(message => {
            if (message.origin == "streamdeck"){
                socket.send(JSON.stringify(message));
            }
        })

        socket.on('close', () => {
            streamDeck.logger.info('Vencord disconnected');
            connected = false;
            subscription.unsubscribe();
        });
    });

    return pubsub;
};