import { z } from 'zod';
import type { UponAI } from '@upon-ai/sdk';

const key = z.string().regex(/^[\w-]{1,160}$/);
const variable = z.string().regex(/^[A-Za-z_][\w]*$/);
const step = z.object({
  type: z.literal('object'),
  required: z.array(z.string()).optional(),
  properties: z.record(z.string(), z.object({ type: z.string() }).catchall(z.json()))
}).strict();
export const actionLookup = z.object({
  workspaceId: z.int().positive(),
  connectionId: key,
  app_tool_template_name: key,
  parameters: z.array(step).max(5).default([])
}).strict();

const action = z.object({
  name: key.max(64), app_id: key, provider: key, app_tool_template_name: key,
  description: z.string().max(1000).optional(),
  parameters: z.array(step).max(5),
  execution_status_variable: variable.optional(),
  response_variables: z.record(variable, z.string().min(1)).optional(),
  output_selection: z.object({ mode: z.literal('subset'), fields: z.array(z.string().min(1)).min(1) }).strict().optional(),
  speak_before_execution: z.boolean().optional(), speak_during_execution: z.boolean().optional(),
  speak_after_execution: z.boolean().optional(), enable_typing_sound: z.boolean().optional(),
  execution_message_type: z.enum(['prompt','static_text']).optional(),
  execution_message_description: z.string().max(1000).optional()
}).strict();
const draft = { workspaceId: z.int().positive(), version: z.int().nonnegative(), confirm: z.literal(true), action };
export const addLlmAction = z.object({ ...draft, llmId: key }).strict();
export const addFlowAction = z.object({ ...draft, conversationFlowId: key, tool_id: key }).strict();

// Return only structural information. Omit prompts, response values and account-specific options.
function fields(schema: any, depth = 0): unknown {
  if (!schema?.properties || depth > 5) return undefined;
  return Object.entries(schema.properties).slice(0,100).map(([name, field]: [string, any]) => ({
    name: name.slice(0,160), type: typeof field?.type === 'string' ? field.type.slice(0,24) : undefined,
    required: Array.isArray(schema.required) && schema.required.includes(name),
    literalRequired: field?.require_literal_const === true, literalForbidden: field?.forbid_literal_const === true,
    fields: fields(field, depth + 1)
  }));
}
export function projectActionSchema(result: any) {
  return { complete: result?.complete === true, inputs: fields(result?.input_schema), outputs: fields(result?.response_schema) };
}

type AddRequest = z.infer<typeof addLlmAction> | z.infer<typeof addFlowAction>;
export async function appendAction(api: UponAI, input: AddRequest) {
  const { workspaceId, version, action } = input;
  const query = { workspaceId, version };
  const tool = { type: 'integration_app' as const, ...action };
  if (tool.speak_before_execution && tool.speak_during_execution) throw Error('Choose one speech mode');
  if ('llmId' in input) {
    const path = { llmId: input.llmId };
    const current = await api.getLlm({path, query});
    const tools = current.general_tools ?? [];
    if (current.llm_id !== path.llmId || current.version !== version || current.is_published !== false ||
        !Array.isArray(tools) || tools.some(t => t.name === tool.name)) throw Error('Invalid draft or duplicate function');
    return api.updateLlm({path, query: {version}, body: {workspaceId, general_tools: [...tools, tool]}});
  }
  const path = { conversationFlowId: input.conversationFlowId };
  const current = await api.getConversationFlow({path, query});
  const tools = current.tools ?? [];
  if (current.conversation_flow_id !== path.conversationFlowId || current.version !== version || current.is_published !== false ||
      !Array.isArray(tools) || tools.some(t => t.tool_id === input.tool_id || t.name === tool.name)) throw Error('Invalid draft or duplicate function');
  return api.updateConversationFlow({path, query: {version}, body: {workspaceId, tools: [...tools, {...tool, tool_id: input.tool_id}]}});
}
