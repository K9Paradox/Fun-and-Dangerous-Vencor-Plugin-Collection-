/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 K9Paradox
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// GhostTyper — "fun, lowkey-exploitable" typing pranks.
//
//  - Ghost pulse : periodically fire a REAL typing indicator so people in the
//                  channel think you're about to send something. You never send it.
//  - Stealth     : hide your OWN typing indicator locally while everyone else
//                  still sees it. The classic asymmetric-privilege exploit.
//  - Duel        : the moment someone else starts typing, type back at them.
//  - Vanish      : fire-and-forget self-deleting messages (flash a message then it's gone).

import { ChatBarButton, ChatBarButtonFactory } from "@api/ChatButtons";
import { ApplicationCommandInputType, ApplicationCommandOptionType, findOption, sendBotMessage } from "@api/Commands";
import { definePluginSettings } from "@api/Settings";
import { Logger } from "@utils/Logger";
import definePlugin, { IconComponent, OptionType } from "@utils/types";
import { findByPropsLazy } from "@webpack";
import { FluxDispatcher, MessageActions, React, SelectedChannelStore, UserStore } from "@webpack/common";

// Discord's typing module. Calling .startTyping(channelId) is what actually
// tells the server "I'm typing", which everyone else in the channel sees.
// Matching on both startTyping AND stopTyping pins down the right module.
const TypingActions = findByPropsLazy("startTyping", "stopTyping");

const logger = new Logger("GhostTyper");

const settings = definePluginSettings({
    enabled: {
        type: OptionType.BOOLEAN,
        default: false,
        description: "Ghost-type in the current channel (people see you 'typing…' forever but nothing arrives)",
    },
    interval: {
        type: OptionType.NUMBER,
        default: 9,
        description: "Base seconds between typing pulses",
    },
    randomize: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Randomize the interval (x1–x2) so it feels organic instead of robotic",
    },
    stealth: {
        type: OptionType.BOOLEAN,
        default: false,
        description: "Hide your own typing indicator locally — everyone else still sees it",
    },
    duel: {
        type: OptionType.BOOLEAN,
        default: false,
        description: "When someone else starts typing, instantly type back at them (typing chicken)",
    },
});

const VANISH_PHRASES = [
    "ok so basically",
    "wait let me think",
    "actually nevermind",
    "oh no",
    "hear me out",
    "bro.",
    "so funny story",
    "💀",
    "watch this",
    "im deleting this in 3 seconds",
];

let pulseTimer: ReturnType<typeof setTimeout> | null = null;

function currentChannelId(): string {
    return SelectedChannelStore.getChannelId() ?? "";
}

/** Fire a real typing indicator (and, if stealth, immediately hide it from our own eyes). */
function fireTyping(channelId: string) {
    if (!TypingActions?.startTyping) return;
    try {
        TypingActions.startTyping(channelId);
        if (settings.store.stealth) {
            FluxDispatcher.dispatch({ type: "TYPING_STOP_LOCAL", channelId });
        }
    } catch (e) {
        logger.error("Failed to fire typing indicator", e);
    }
}

function nextDelay() {
    const base = Math.max(2, settings.store.interval) * 1000;
    if (!settings.store.randomize) return base;
    return base + Math.random() * base;
}

/** Always-running loop; only fires when `enabled` is on, so toggling is instant. */
function loop() {
    const channelId = currentChannelId();
    if (settings.store.enabled && channelId) fireTyping(channelId);
    pulseTimer = setTimeout(loop, nextDelay());
}

function onTypingStart(data: { channelId?: string; userId?: string; guildId?: string }) {
    if (!settings.store.duel) return;
    const myId = UserStore.getCurrentUser()?.id;
    if (!data?.channelId || data.userId === myId) return;
    if (data.channelId !== currentChannelId()) return;
    // Type right back at them. Discord throttles this, so we only really
    // "respond" the first time — perfect for a standoff.
    fireTyping(data.channelId);
}

function randomVanishText() {
    return VANISH_PHRASES[Math.floor(Math.random() * VANISH_PHRASES.length)];
}

/** Send a message and delete it moments later. */
async function vanish(channelId: string, text?: string) {
    const msg = await MessageActions.sendMessage(channelId, {
        content: text ?? randomVanishText(),
    });
    if (!msg) return;
    setTimeout(() => {
        try {
            MessageActions.deleteMessage(channelId, msg.id);
        } catch (e) {
            logger.error("Failed to delete vanished message", e);
        }
    }, 600);
}

const GhostIcon: IconComponent = ({ height = 20, width = 20, className }) => (
    <svg width={width} height={height} className={className} viewBox="0 0 24 24" fill="none">
        <path
            fill="currentColor"
            d="M12 2C7 2 3 6 3 11v8a1 1 0 0 0 1.6.8L6.6 18l2 2a1 1 0 0 0 1.4 0l1-1 1 1a1 1 0 0 0 1.4 0l2-2 2 2a1 1 0 0 0 1.6-.8v-8C21 6 17 2 12 2Zm-4.5 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"
        />
    </svg>
);

const ToggleButton: ChatBarButtonFactory = ({ isMainChat }) => {
    const { enabled } = settings.use(["enabled"]);
    if (!isMainChat) return null;

    return (
        <ChatBarButton
            tooltip={enabled ? "GhostTyper: stop haunting this channel" : "GhostTyper: start haunting this channel"}
            onClick={() => settings.store.enabled = !settings.store.enabled}
        >
            <GhostIcon />
        </ChatBarButton>
    );
};

export default definePlugin({
    name: "GhostTyper",
    description: "Make people think you're about to type something… forever. Hide your own indicator, type-duel your friends, and flash self-deleting messages.",
    authors: [{ name: "K9Paradox", id: 0n }],
    tags: ["Chat", "Fun", "Privacy"],
    settings,

    start() {
        FluxDispatcher.subscribe("TYPING_START", onTypingStart);
        loop();
    },

    stop() {
        FluxDispatcher.unsubscribe("TYPING_START", onTypingStart);
        if (pulseTimer) clearTimeout(pulseTimer);
        pulseTimer = null;
    },

    chatBarButton: {
        icon: GhostIcon,
        render: ToggleButton,
    },

    commands: [{
        name: "ghosttyper",
        description: "Toggle and configure GhostTyper pranks",
        inputType: ApplicationCommandInputType.BUILT_IN,
        options: [
            {
                name: "enable",
                description: "Turn ghost typing on/off",
                required: false,
                type: ApplicationCommandOptionType.BOOLEAN,
            },
            {
                name: "interval",
                description: "Seconds between typing pulses (min 2)",
                required: false,
                type: ApplicationCommandOptionType.NUMBER,
            },
            {
                name: "duel",
                description: "Type back whenever someone else starts typing",
                required: false,
                type: ApplicationCommandOptionType.BOOLEAN,
            },
            {
                name: "stealth",
                description: "Hide your own typing indicator while others still see it",
                required: false,
                type: ApplicationCommandOptionType.BOOLEAN,
            },
            {
                name: "vanish",
                description: "Send a self-deleting message (leave empty for a random one)",
                required: false,
                type: ApplicationCommandOptionType.STRING,
            },
        ],
        execute: (args, ctx) => {
            const enable = findOption<boolean>(args, "enable");
            if (enable !== undefined) settings.store.enabled = enable;

            const interval = findOption<number>(args, "interval");
            if (interval !== undefined) settings.store.interval = Math.max(2, Math.floor(interval));

            const duel = findOption<boolean>(args, "duel");
            if (duel !== undefined) settings.store.duel = duel;

            const stealth = findOption<boolean>(args, "stealth");
            if (stealth !== undefined) settings.store.stealth = stealth;

            const vanishText = findOption<string>(args, "vanish");
            if (vanishText !== undefined) vanish(ctx.channel.id, vanishText || undefined);

            const status = [
                settings.store.enabled ? "👻 ghost typing **ON**" : "ghost typing **off**",
                `interval ~${settings.store.interval}s${settings.store.randomize ? "+jitter" : ""}`,
                `duel: ${settings.store.duel ? "on" : "off"}`,
                `stealth: ${settings.store.stealth ? "on" : "off"}`,
            ].join(" · ");

            sendBotMessage(ctx.channel.id, { content: status });
        },
    }],
});
