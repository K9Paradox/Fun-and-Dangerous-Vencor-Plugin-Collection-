# 👻 GhostTyper

**Fun, useful, and lowkey-exploitable typing pranks for Vencord.**

GhostTyper makes Discord think you're typing all the time — and lets you abuse
the typing indicator in ways Discord never lets you do on your own.

## Features

### 🟢 Ghost pulse
Periodically fires a **real** typing indicator in the channel you're currently
in, so people see *"K9Paradox is typing…"* forever. You never actually send
anything. Great for:
- pretending you were about to reply and "changed your mind" (repeatedly),
- keeping a DM "on the hook" while you ignore it,
- watching someone get progressively more frustrated that the message never lands.

### 🕵️ Stealth
**Hide your own typing indicator locally while everyone else still sees it.**

Normally there is *no way* to cancel your own typing indicator once it's shown
to other people. GhostTyper reverses that: it lets you suppress the indicator
*on your side only*. You never see it; they never stop seeing it. Pure
asymmetric-privilege energy.

### 🤺 Duel (typing chicken)
The moment someone else starts typing in the channel, GhostTyper types back at
them. Discord throttles rapid re-triggering, so it lands as a one-time "oh you're
typing? ME TOO" standoff — then you both stare at each other's bubbles.

### 💨 Vanish (self-deleting messages)
Send a message that deletes itself ~half a second later. It flashes in the
channel and is gone — a message that was there, and now it isn't. Includes a
few built-in troll phrases, or supply your own text.

## Usage

### Chat bar button
A little ghost icon appears in the chat bar. Click it to turn Ghost pulse
on/off instantly.

### Slash command
`/ghosttyper` with optional options:

| Option     | Type    | What it does                                          |
|------------|---------|-------------------------------------------------------|
| `enable`   | boolean | Turn ghost typing on/off                              |
| `interval` | number  | Seconds between pulses (min 2)                        |
| `duel`     | boolean | Type back whenever someone else starts typing         |
| `stealth`  | boolean | Hide your own indicator while others still see it     |
| `vanish`   | string  | Send a self-deleting message (empty = random phrase)  |

Examples:

```
/ghosttyper enable:true interval:4
/ghosttyper stealth:true duel:true
/ghosttyper vanish:"hear me out"
```

### Settings panel
Everything is also configurable under **Settings → Vencord → Plugins → GhostTyper**,
including `randomize` (adds random jitter so the pulses feel organic instead of
robotic).

## How it works

- **Real typing**: it calls Discord's actual typing module (`startTyping`) which
  sends the indicator to the server — so *everyone* sees it, not just you.
- **Stealth**: immediately dispatches the local stop event after firing, so the
  indicator is hidden only on your own screen.
- **Vanish**: sends a message then deletes it right away.

None of this touches Discord's servers beyond what normal typing/messaging does.
It's client-side mischief, not a cheat or a ToS-bypassing exploit of anything
server-side.

## Install

Drop this folder into your Vencord `src/userplugins/` directory, rebuild, and
enable **GhostTyper** in Settings → Plugins. See the repo's top-level
[README](../../../README.md) for full instructions.
