# Changelog

## 0.1.10 — 2026-12-17

- Discover native workspace actions with `listIntegrationActions` and resolve connection-specific inputs with `resolveIntegrationActionSchema`.
- Configure typed functions in LLMs, conversation flows, subagents and local components. The SDK now includes 137 public methods.
- Add two read-only MCP tools for catalog and field metadata. The optional `addLlmIntegrationAction` and `addFlowIntegrationAction` tools append one function to an unpublished version with explicit confirmation.
- Include the custom transfer hold music support prepared for 0.1.9 and refresh the public contract and dependency lockfile.

## 0.1.9 — prepared 2026-11-16, included in 0.1.10

- SDK: upload and list workspace-scoped custom transfer hold music using
  `createHoldMusic` (FormData) and `listHoldMusic`.
- Transfer types include custom hold music and its asset identifier.
- MCP: updated SDK dependency and contract; curated tool permissions are unchanged.


## 0.1.8 — 2026-11-11

- Add ordered locale arrays to voice and chat agent inputs and response types.
- Preserve language arrays in MCP summaries and add opt-in agent language tools.

- Session detail response types include nullable per-run diagnostics with safe
  failure guidance and separate bounded status-check retry counts.
- MCP session reads retain reviewed diagnostic fields while excluding raw
  transport responses, callback URLs and credentials.


## 0.1.7 — 2026-11-05

- Correct package-local installation examples to the integration-capable version and add release validation preventing stale package version pins.
- Coordinate SDK/MCP metadata, dependency pins and initialization version. Public API contract and runtime integration behavior are unchanged from 0.1.6.
- Refresh the live read-only verification script for the current 37-tool default MCP catalog.

## 0.1.6 — 2026-11-04

- Add 14 workspace integration SDK methods for connections, credential tests, dependency inspection, CRM field mappings and custom contact fields. Credentials remain write-only; revision checks protect shared CRM settings.
- Add four scoped MCP reads for integration provider discovery, connection summaries and usage inspection. Credential/CRM mutations, tenant URLs and configuration payloads remain outside model tools.
- Regenerate the reviewed 133-operation public contract and coordinate both package versions and dependency pins.

- Add agent and chat agent environment tag methods: `listAgentEnvironmentTags`, `detectAgentDynamicVariables`, `updateAgentEnvironmentTag`, `deleteAgentEnvironmentTag`, `listChatAgentEnvironmentTags`, `detectChatAgentDynamicVariables`, `updateChatAgentEnvironmentTag` and `deleteChatAgentEnvironmentTag`. Each agent has built-in `prod` and `staging` tags and up to 10 tags in total. Tags point only to published versions, and `version: null` unassigns a tag. `dynamicVariables` replaces the tag's whole variable map with string values, and a blank value overrides the agent default.
- `publishAgentVersion` and `publishChatAgentVersion` accept optional `environmentTags` and may return `environmentTagUpdate` (`moved`, `failed`). Deleting a version that a tag points at returns HTTP 409.
- MCP adds four scoped read tools for environment tags and detected dynamic variables. They return variable names only, without values or agent defaults. Two optional confirmed writes, `setAgentEnvironmentTagVersion` and `setChatAgentEnvironmentTagVersion`, move or unassign a tag pointer. Variable replacement, tag creation and deletion stay outside MCP.
- Coordinated with the production environment tags API release.
- `createLlm` and `updateLlm` document HTTP 409 for deprecated multi-prompt LLM states (no new multi-prompt LLMs from 12/15/2026, no state edits from 02/01/2027).
- Security: upgrade the MCP server's `zod` dependency to 4.6.7 and refresh `body-parser` and `fast-uri` to patched releases.

## 0.1.5 — 2026-10-23

- Add typed browser-call transport and ICE server connection settings.
- Expose pagination metadata through SDK response callbacks and paginator continuation callbacks while retaining flow-list arrays.
- MCP conversation-flow lists return safe items and continuation cursors. Workspace checks and credential filtering remain enforced.
- Document call update behavior for ongoing and completed calls.

## 0.1.4 — 2026-10-21

- Add `createCallMonitorSession` for single-use live transcript WebSocket sessions with optional entitled live audio. Coordinated with the live call monitoring API release.
- MCP tool exposure is unchanged; monitoring credentials and streams remain outside model tool results.

## 0.1.3 — 2026-10-21

- Typed voice and chat webhook event selections for create, update and readback.
- Customer webhook destinations remain separate from platform proxy delivery.
- Optional confirmed MCP webhook-setting tools with workspace scoping and event validation.
- Agent MCP summaries show selected events and configured state without destination URLs or secrets.
- Includes voice simulation model display aliases and tiers in SDK types and safe MCP summaries.
- Coordinated with the production webhook persistence API release.

## 0.1.2 — 2026-10-17

- Optional `copy_project_id` on project creation duplicates the draft and active scenarios in the same workspace, with fresh run history and approvals.

- Native voice simulation SDK methods for projects, scenarios, estimates, sessions and improvement drafts.
- Typed simulation model choices for counterpart, scoring, scenario generation and improvement requests.
- Optional criterion evidence references for observed IVR and tool events, duration and call termination.
- Scoped MCP simulation summaries and optional estimate, launch and cancellation capabilities.
- Release coordinated with the production voice simulation API.

- Added ten candidate operations for IVR recording generation/download and approval-budgeted improvement runs, including typed review fingerprints and cumulative budgets.
- Added two scoped MCP improvement-run reads and an opt-in confirmed Stop action; approval and prompt content remain outside summary-only tools.

- recurring voice improvement schedule read/approve/pause SDK methods,
calendar and call-count trigger types, scoped MCP schedule summaries, and an
explicitly enabled pause tool.

- voice simulation projects expose `automation_mode` (`automated` or
`manual`); creation accepts it and the new `updateVoiceSimulationProject` SDK
method switches it. MCP project summaries include the mode; mode changes are not
an MCP write capability.

- version-2 voice simulation draft/proposal types, approved improvement
categories, hosted-handler definitions and example-test evidence, and session
configuration fingerprints. MCP summaries include fingerprints and approved
categories; handler code, configuration and endpoint-management writes remain
excluded.


## 0.1.1 — 2026-10-14

- Published through GitHub Actions with npm trusted publishing and build provenance.
- No API or runtime behavior changes from 0.1.0.

## 0.1.0 — 2026-10-14

- Typed SDK for 75 explicitly approved customer API operations.
- Scoped MCP with read-only defaults, filtered summaries, and explicit write capabilities.
- Local stdio and operator-managed single-principal HTTP transports.
- MIT licensing, package checks, clean-install checks, and protected publishing workflow.

Authenticated SDK and MCP read checks passed. Initial bootstrap uploads were
accepted by npm from the authorized server; GitHub release assets were installed
and live-tested. The bootstrap artifacts have no GitHub build provenance.
