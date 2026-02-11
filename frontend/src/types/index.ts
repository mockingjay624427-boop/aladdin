export interface ScoreBreakdown {
  category: string;
  score: number;
  weight: number;
}

export interface ScoringResponse {
  entity_id: string;
  entity_name: string;
  provider: string;
  overall_score: number;
  risk_level: "low" | "medium" | "high" | "critical";
  breakdown: ScoreBreakdown[];
  deterministic_hash: string;
}

export interface ScoringRequest {
  entity_id: string;
  entity_name: string;
  provider?: string;
  parameters?: Record<string, string | number>;
}

export interface ProviderInfo {
  name: string;
  description: string;
  version: string;
  deterministic: boolean;
}

export interface HealthResponse {
  status: string;
  app: string;
  version: string;
}
