import { fetchJson } from "@/lib/api/fetchJson";

export type CreateMatchRequestBody = {
  target_id: string;
  note?: string | null;
};

export type MatchRequest = {
  request_id: string;
  requester_id: string;
  target_user_id: string;
  status: string;
  note?: string | null;
  created_at?: string;
  expires_at?: string | null;
  responded_at?: string | null;
};

export async function createMatchRequest(body: CreateMatchRequestBody) {
  return await fetchJson<MatchRequest>("/api/v1/matches/requests", { method: "POST", body });
}

export type RespondBody = { action: "accept" | "reject" };

export async function respondToMatchRequest(requestId: string, body: RespondBody) {
  return await fetchJson<MatchRequest>(`/api/v1/matches/requests/${requestId}/respond`, {
    method: "POST",
    body,
  });
}

export type ListRequestsResponse = { items: MatchRequest[] };

export async function listMatchRequests() {
  return await fetchJson<ListRequestsResponse>("/api/v1/matches/requests");
}

export type Match = {
  id: string;
  user_a_id: string;
  user_b_id: string;
  accepted_at?: string | null;
  chat_expires_at?: string | null;
  closed_at?: string | null;
  closed_reason?: string | null;
};

export type ListMatchesResponse = { matches: Match[] };

export async function listMatches() {
  return await fetchJson<ListMatchesResponse>("/api/v1/matches");
}

export type MatchMessage = {
  id: string;
  match_id: string;
  sender_user_id: string;
  body: string;
  created_at: string;
};

export type ListMessagesResponse = { messages: MatchMessage[]; next_cursor?: string | null };

export async function listMatchMessages(matchId: string, cursor?: string | null) {
  const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return await fetchJson<ListMessagesResponse>(`/api/v1/matches/${matchId}/messages${qs}`);
}

export type SendMessageBody = { body: string };

export async function sendMatchMessage(matchId: string, body: SendMessageBody) {
  return await fetchJson<MatchMessage>(`/api/v1/matches/${matchId}/messages`, { method: "POST", body });
}
