# @agentkeys-io/sdk

TypeScript SDK for [AgentKeys](https://agentkeys.io) — proxy API calls through a secure credential vault. Your agent never sees the real API keys.

## Install

```bash
npm install @agentkeys-io/sdk
```

## Usage

### With API key (recommended — access all credentials by name)

```typescript
import { AgentKeys } from "@agentkeys-io/sdk";

const ak = new AgentKeys({
  token: "ak_ws_your_key...",
  proxyUrl: "https://proxy.agentkeys.io",
});

// Proxy a request through the "resend" credential
const response = await ak.proxy("resend", {
  url: "https://api.resend.com/emails",
  method: "POST",
  body: {
  },
});

console.log(await response.json());
```

### With proxy token (single credential)

```typescript
const ak = new AgentKeys({ token: "pxr_resend_abc123..." });

const response = await ak.proxy("ignored", {
  url: "https://api.resend.com/emails",
  method: "POST",
  body: { "from": "hi@example.com", "to": "user@example.com", "subject": "Hello", "text": "Sent via AgentKeys"},
});
```

### Scoped client

```typescript
const resend = ak.for("resend");
const stripe = ak.for("stripe");

await resend.post("https://api.resend.com/emails", {
  from: "hi@example.com",
  to: "user@example.com",
  subject: "Hello",
  text: "Sent via AgentKeys",
});

const balance = await stripe.get("https://api.stripe.com/v1/balance");
```

## Links

- [Dashboard](https://app.agentkeys.io)
- [Docs](https://agentkeys.io/docs)
- [Support](mailto:support@agentkeys.io)
