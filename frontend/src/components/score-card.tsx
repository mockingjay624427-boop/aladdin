import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ScoringResponse } from "@/types";

const riskColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  low: "default",
  medium: "secondary",
  high: "destructive",
  critical: "destructive",
};

function formatCategory(cat: string): string {
  return cat
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function ScoreCard({ data }: { data: ScoringResponse }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{data.entity_name}</CardTitle>
            <CardDescription>ID: {data.entity_id}</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{data.overall_score}</div>
            <Badge variant={riskColors[data.risk_level] ?? "outline"}>
              {data.risk_level.toUpperCase()}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.breakdown.map((item) => (
            <div key={item.category} className="flex items-center gap-3">
              <span className="w-40 text-sm text-muted-foreground">
                {formatCategory(item.category)}
              </span>
              <div className="flex-1">
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className="h-2 rounded-full bg-primary transition-all"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
              <span className="w-12 text-right text-sm font-medium">
                {item.score}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Provider: {data.provider} &middot; Hash: {data.deterministic_hash}
        </p>
      </CardContent>
    </Card>
  );
}
