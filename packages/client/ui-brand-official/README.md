---
description: "Brand sidebar occupants for official client builds."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-official

English | [中文](README.zh.md)

Fills the sidebar brand slots with the product's glyph mark and latin wordmark when the client build selects the `official` profile.

## What it does

The plugin registers two occupants: `sidebar.brand.mark` renders the typographic mark, and `sidebar.brand.name` renders the `AI-APS` wordmark. Both come from [`@deepseek-ai/dsh-client-ui-primitives`](../ui-primitives/README.md), so the identity is live text that follows the surrounding font and ink color rather than shipped outlines.

Local builds leave the slots on their fallback, which reads the same localized product name from the locale seat.

## Install

The shipped Web and Desktop compositions already mount this plugin. Nothing else is required; other build profiles keep their own branding.

## Behavior

| Surface | Occupant |
|---|---|
| `sidebar.brand.mark` | Glyph mark sized by the slot owner |
| `sidebar.brand.name` | Latin wordmark without the mark |

Both registrations ride one declaration-aware `ctx.slots.inject()` chain: they work whether the plugin activates before or after the declarer, withdraw together when the declaration collapses, and never leave a partial brand mix during HMR.

The blank-session hero is not branded here — `conversation.hero.brand.mark` keeps its declaring fallback so a product build can occupy it.

## Related

- [Client UI conversation](../ui-conversation/README.md) owns the hero slots.
- [Client UI sidebar](../ui-sidebar/README.md) owns the sidebar slots.
- The browser half is [`src/client/index.ts`](src/client/index.ts); the node half is an empty Loader seat.
