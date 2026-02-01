import streamDeck, { action, KeyAction, KeyDownEvent, SingletonAction, WillAppearEvent, WillDisappearEvent } from "@elgato/streamdeck";
import { Emitter, Subscription } from "@mnasyrov/pubsub";
import { CreateMessage, IsConnected, Message } from "../server";


@action({ UUID: "gay.crimew.vendeckcord.deafen" })
export class Deafen extends SingletonAction {
    pubsub: Emitter<Message>;
    subscription!: Subscription;

    override onWillAppear(ev: WillAppearEvent) {
        this.subscription = this.pubsub.subscribe(message => {
            if (message.type == "deafen" && message.origin == "discord") {
                let value = JSON.parse(message.value);
                (<KeyAction>ev.action).setState(value);
            }
        })
    }

    override async onKeyDown(ev: KeyDownEvent) {
        if (!IsConnected()) {
            await ev.action.setState(ev.payload.state == 1 ? 0 : 1);
            return ev.action.showAlert();
        }
        if (ev.payload.isInMultiAction) {
            return this.pubsub.emit(CreateMessage("deafen", JSON.stringify(ev.payload.userDesiredState)));
        }
        return this.pubsub.emit(CreateMessage("deafen", JSON.stringify(ev.payload.state)));
    }

    // keep things clean
    override onWillDisappear(ev: WillDisappearEvent) {
        this.subscription.unsubscribe();
    }

    constructor(pubsub: Emitter<Message>) {
        super();
        this.pubsub = pubsub;
    }
}