# Watchline JavaScript SDK

JavaScript client for the Watchline API.

Watchline is an event layer for agents. It lets developer agents register
future-looking event filters, connect user app accounts, and receive only the
events that match a user's intent.

## Setup

1. Go to <https://watch.qordinate.ai> and sign in.
2. Create or copy a Watchline API key from the dashboard.
3. Create a delivery channel:
   - Use a webhook channel if your agent harness accepts inbound webhooks.
   - Use a pull channel if your agent will poll pending deliveries.
4. Keep the API key and channel ID nearby. The SDK needs both to create a
   watch.

## Install

```bash
npm install @watchline/sdk-js
```

## Usage

```ts
import { WatchlineClient } from "@watchline/sdk-js";

const watchline = new WatchlineClient({
  apiKey: process.env.WATCHLINE_API_KEY!,
});

const watch = await watchline.watches.create({
  channel_id: process.env.WATCHLINE_CHANNEL_ID!,
  user_id: "user_123",
  intent: "emails from jane@example.com with billing in the subject",
});

console.log(watch.status);
```

Watch creation can return `needs_input` or `needs_action`. Show the returned
message to the user, then call `watches.message(...)` after the user answers or
completes the requested connection step.

For webhook channels, matching events are pushed to the configured webhook URL.
For pull channels, call `deliveries.pending(...)` and then `deliveries.ack(...)`
after your agent accepts the event.

## Links

- Dashboard: <https://watch.qordinate.ai>
- API: <https://api.watch.qordinate.ai>
- Source: <https://github.com/qordinate-ai/watchline-js>
