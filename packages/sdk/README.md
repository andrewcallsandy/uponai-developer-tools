# @upon-ai/sdk

Typed Node.js client for the UponAI customer API. MIT © 2026 UponAI.
Requires Node >=22.14. ESM package; CommonJS consumers can use dynamic `import()`.

## Install

```sh
npm install @upon-ai/sdk@0.1.10
```

```ts
import { UponAI, UponAIError } from '@upon-ai/sdk';

const client = new UponAI({ apiKey: process.env.UPONAI_API_KEY! });
const workspaces = await client.listWorkspaces();
const agents = await client.listAgents({ query: { workspaceId: 123, limit: 20 } });
const agent = await client.getAgent({
  path: { agentId: 'agent_example' },
  query: { workspaceId: 123 },
});
```

Keep the API key on your server. Do not embed customer credentials in browser
bundles. Each client keeps its own credential; an async `apiKey` callback can
supply a rotated token. There are no global credentials or privileged header overrides.

All 137 reviewed public operations have named methods. Inputs use `path`, `query`
and `body` groups matching the public OpenAPI contract. Types include
`OperationInput`, `OperationOutput`, `operations` and `components`.
Multipart bodies use native `FormData`; binary endpoints return `Blob`.
JSON responses retain the API's native shape, without invented pagination fields.

```ts
const controller = new AbortController();
try {
  await client.getAgent(
    { path: { agentId: 'agent_example' }, query: { workspaceId: 123 } },
    { signal: controller.signal, timeoutMs: 15_000 },
  );
} catch (error) {
  if (error instanceof UponAIError) {
    console.error(error.status, error.requestId);
  }
}
```

Default timeout is 30 seconds. Only GET requests retry HTTP 429/502/503/504,
up to twice with bounded backoff. Writes and network failures are not automatically
retried. Redirects are rejected. Responses are capped at 5 MiB; JSON requests
are capped at 5 MiB. The server applies its own multipart upload limits.

For pagination, `client.paginate({ operation, input, items, next, maxPages })`
accepts callbacks for the particular endpoint's documented page shape. `next`
returns the next operation input or `undefined`; repeated inputs and excessive
pages fail instead of looping indefinitely. No universal cursor format is assumed.

Use `baseUrl` only for a trusted HTTPS API origin, such as your staging deployment.
The optional injected `fetch` is trusted application code, primarily for tests.
Types describe the reviewed contract; responses are not runtime schema-validated.

## Agent webhook settings

The contract types all eight voice events and three chat events. Use
`updateAgent` or `updateChatAgent` with `body.workspaceId`, `body.webhook_url`, and
`body.webhook_events`; set `query.version` to the editable version when changing
subscriptions. The platform saves the customer destination and routes delivery
through its proxy. Omitted fields are preserved. `webhook_url: null` clears the
destination; `webhook_events: []` disables customer event delivery. Read back with
`getAgent` or `getChatAgent` to verify the current saved customer settings.
Subscription changes on published versions return 409; publish the edited draft
separately to activate.

```ts
await client.updateAgent({
  path: { agentId: 'agent_example' },
  query: { version: 3 },
  body: { workspaceId: 123, webhook_events: ['transcript_updated', 'transfer_ended'] },
});
```

## Agent environment tags

Each voice and chat agent has built-in `prod` and `staging` tags and can have up
to 10 tags in total. A tag points to one published version, or to none, and
carries dynamic variable values for calls or chats that use the tag. Tag values
override the agent's default dynamic variables, so a blank string replaces a
default. Omit a variable to keep the agent default.

`detectAgentDynamicVariables` lists the variables a version expects. In
`updateAgentEnvironmentTag`, `dynamicVariables` replaces the tag's whole map.
Read the current tag first if you only want to change one value. `version: null`
unassigns the tag, and `create: true` adds a custom tag. Publishing a version does
not move tags unless you pass `environmentTags`. The publish succeeds even if a
tag move fails; check `environmentTagUpdate.failed` in the response. You cannot
delete a version while a tag points at it (HTTP 409). Chat agents use the
matching `*ChatAgent*` methods.

```ts
const { variables } = await client.detectAgentDynamicVariables({
  path: { agentId: 'agent_example' },
  query: { workspaceId: 123, version: 5 },
});
const published = await client.publishAgentVersion({
  path: { agentId: 'agent_example', version: 5 },
  body: { workspaceId: 123, environmentTags: ['staging'] },
});
console.log(published.environmentTagUpdate?.failed);
await client.updateAgentEnvironmentTag({
  path: { agentId: 'agent_example', tagName: 'prod' },
  body: { workspaceId: 123, version: 5, dynamicVariables: { transfer_number: '+15550001' } },
});
```

## Workspace integrations

```js
const connections = await client.listIntegrations({ query: { workspaceId: 123 } });
const crm = await client.getIntegrationCrmConfig({ query: { workspaceId: 123 } });
```

Integration methods manage credential-based connections and revision-aware CRM mappings. Credentials are write-only. Use the dashboard for browser sign-in and connected-document selection. Inbound mappings retain phone number; outbound mappings omit it.

### Configure a native function

```typescript
const query = { workspaceId: 123 };
const catalog = await client.listIntegrationActions({ query });
const step = await client.resolveIntegrationActionSchema({
  query, path: { connectionId: 'app_example' },
  body: { app_tool_template_name: 'get_ghl_contact', parameters: [] }
});
```

Match a saved connection's provider to a catalog entry. Configure each returned input schema in order, including the last one when complete. Resolve again while incomplete. Supply the resulting steps as `parameters` on an `IntegrationActionTool`. Read the current draft before appending to `updateLlm`'s `general_tools` or `updateConversationFlow`'s `tools` array. Submitted arrays replace existing entries. Flow and component definitions require a unique `tool_id` referenced from the corresponding node.
