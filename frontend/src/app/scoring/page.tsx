"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { ScoreCard } from "@/components/score-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { ScoringResponse } from "@/types";

export default function ScoringPage() {
  const [entityId, setEntityId] = useState("");
  const [entityName, setEntityName] = useState("");
  const [result, setResult] = useState<ScoringResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!entityId.trim() || !entityName.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await api.scoring.score({
        entity_id: entityId.trim(),
        entity_name: entityName.trim(),
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scoring request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Score an Entity</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="entityId" className="text-sm font-medium">
                    Entity ID
                  </label>
                  <Input
                    id="entityId"
                    placeholder="e.g. ENT-001"
                    value={entityId}
                    onChange={(e) => setEntityId(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="entityName" className="text-sm font-medium">
                    Entity Name
                  </label>
                  <Input
                    id="entityName"
                    placeholder="e.g. Acme Corporation"
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Scoring..." : "Compute Score"}
                </Button>
              </form>
              {error && (
                <p className="mt-4 text-sm text-destructive">{error}</p>
              )}
            </CardContent>
          </Card>

          {result && <ScoreCard data={result} />}
        </div>
      </main>
    </div>
  );
}
