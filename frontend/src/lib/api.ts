import type {
  HealthResponse,
  ProviderInfo,
  ScoringRequest,
  ScoringResponse,
} from "@/types";

const BASE_URL = "/api/v1";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `API error: ${res.status}`);
  }

  return res.json();
}

export const api = {
  health: () => request<HealthResponse>("/health"),

  scoring: {
    score: (data: ScoringRequest) =>
      request<ScoringResponse>("/scoring/score", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    providers: () => request<ProviderInfo[]>("/scoring/providers"),
  },
};
