# Fun & Dangerous Vencord Plugin Collection

A growing collection of fun, useful, and *lowkey exploitable* plugins for
[Vencord](https://github.com/Vendicated/Vencord) — the client mod that actually
lets you bend Discord to your will.

> ⚠️ **Disclaimer**: These plugins bend Discord's client behavior for fun and
> pranks. They do **not** modify Discord servers or bypass moderation. Use them
> on channels/servers you control or with friends who find it funny. Don't use
> them to annoy people into reporting you — that part is on you. 😄

## Plugin list

| Plugin      | What it does                                                                 |
|-------------|------------------------------------------------------------------------------|
| `GhostTyper`| Make people think you're constantly "typing…" without ever sending. Hide your own indicator, type-duel friends, and flash self-deleting messages. |

## Installing a plugin

Each plugin lives in `src/userplugins/<PluginName>/`. To install, drop the
plugin folder into your Vencord `src/userplugins/` directory:

1. **Download** the folder (e.g. `src/userplugins/GhostTyper/`) from this repo.
2. **Place** it in your Vencord checkout at `src/userplugins/GhostTyper/`.
3. **Build** Vencord (`npm run build` or `pnpm build`), or use `pnpm build` if
   you're on the standalone/dev flow.
4. **Enable** the plugin in Discord under **Settings → Vencord → Plugins**.

> `src/userplugins` is Vencord's official folder for user-made plugins — no
> source edits needed. Your plugins folder is preserved across Vencord updates.

## Contributing

This is a collection repo. Each plugin is self-contained, so adding a new one
is just a new folder under `src/userplugins/` plus a row in the table above.
Keep plugins GPL-3.0 (the Vencord license) and make sure they pass:

- `tsc --noEmit`
- `eslint`
- `npm run build`
