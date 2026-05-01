import { AnalysisResult } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardSummaryProps {
    results: AnalysisResult[];
}

export function DashboardSummary({ results }: DashboardSummaryProps) {
    const total = results.length;
    const positive = results.filter(r => r.label === "POSITIVE").length;
    const negative = results.filter(r => r.label === "NEGATIVE").length;
    const neutral = results.filter(r => r.label === "NEUTRAL").length;

    const avgScore = total > 0
        ? (results.reduce((acc, curr) => acc + curr.score, 0) / total) * 100
        : 0;

    return (
        <div className="grid gap-4 md:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{total}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-green-600">Positive</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{positive}</div>
                    <p className="text-xs text-muted-foreground">
                        {((positive / total) * 100).toFixed(0)}% of total
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-red-600">Negative</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{negative}</div>
                    <p className="text-xs text-muted-foreground">
                        {((negative / total) * 100).toFixed(0)}% of total
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Avg Confidence</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{avgScore.toFixed(0)}%</div>
                </CardContent>
            </Card>
        </div>
    );
}
