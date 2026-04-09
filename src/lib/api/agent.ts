import { fetchJson } from '@/lib/api/fetchJson';

export type AgentChatRequest = {
  message: string;
  debug?: boolean;
};

export type AgentCandidate = {
  user_id: string;
  full_name?: string | null;
  score?: number | null;
  distance_km?: number | null;
  reasons?: string[] | null;
  shared_interests?: string[] | null;
  shared_traits?: Array<{ key: string; score?: number | null }> | null;
};

export type ToolStep = {
  tool_call_id: string;
  tool_name: string;
  ok: boolean;
  output?: unknown;
  error?: string | null;
};

export type ToolCall = {
  tool_name: string;
  args: unknown;
  tool_call_id: string;
};

export type AgentChatResponse = {
  type: string;
  run_id: string;
  message: string;
  candidates?: AgentCandidate[];
  tool_calls?: ToolCall[];
  steps?: ToolStep[];
};

export async function agentChat(body: AgentChatRequest) {
  return await fetchJson<AgentChatResponse>('/api/v1/agent/chat', { method: 'POST', body });
}

