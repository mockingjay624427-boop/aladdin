"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ScoreCard } from "@/components/score-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { HealthResponse, ScoringResponse } from "@/types";

const DEMO_ENTITIES = [
  { entity_id: "ENT-001", entity_name: "Acme Corporation" },
  { entity_id: "ENT-002", entity_name: "Globex Industries" },
  { entity_id: "ENT-003", entity_name: "Initech LLC" },
];

export function Dashboard() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [scores, setScores] = useState<ScoringResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [healthRes, ...scoreResults] = await Promise.all([
          api.health(),
          ...DEMO_ENTITIES.map((e) => api.scoring.score(e)),
        ]);
        setHealth(healthRes);
        setScores(scoreResults);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to connect to API");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Ensure the backend is running on port 8000.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {health && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>System Status</CardTitle>
              <Badge variant="default">{health.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {health.app} v{health.version}
            </p>
          </CardContent>
        </Card>
      )}

      <h2 className="text-lg font-semibold">Entity Scores</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {scores.map((s) => (
          <ScoreCard key={s.entity_id} data={s} />
        ))}
      </div>
    </div>
  );
}
