
import { useState, useMemo } from "react";
import { Review } from "@/lib/data";
import { ReviewForm } from "@/components/review-form";
import { ReviewList } from "@/components/review-list";
import { BulkUpload } from "@/components/bulk-upload";
import { ChartWrapper } from "@/components/chart-wrapper";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText, Zap, TrendingUp, Activity, BarChart2 } from "lucide-react";
import Papa from "papaparse";
import { motion } from "framer-motion";

export function EcommerceDashboard() {
    const [productReviews, setProductReviews] = useState<Review[]>([]);

    // Derived Stats
    const stats = useMemo(() => {
        const total = productReviews.length;
        if (total === 0) return { positive: 0, neutral: 0, negative: 0, total: 0, score: 0 };

        const positive = productReviews.filter(r => r.sentiment === 'POSITIVE').length;
        const negative = productReviews.filter(r => r.sentiment === 'NEGATIVE').length;
        const neutral = productReviews.filter(r => r.sentiment === 'NEUTRAL').length;

        // Simple Sentiment Score: (Positive - Negative) normalized to 0-100 scale roughly
        // Or just % Positive? Let's use % Positive for simplicity as "Satisfaction Score"
        const score = Math.round((positive / total) * 100);

        return { positive, negative, neutral, total, score };
    }, [productReviews]);

    const handleReviewSubmitted = (newReview: Review) => {
        setProductReviews(prev => [newReview, ...prev]);
    };

    const handleBulkAnalysisComplete = (results: any[], summary: any) => {
        const bulkReviews: Review[] = results.map((r: any, i: number) => ({
            id: `bulk-${Date.now()}-${i}`,
            productName: "Bulk Import",
            author: "Imported User",
            content: r.text,
            rating: 0,
            date: new Date().toISOString().split('T')[0],
            sentiment: r.label,
            confidence: r.score
        }));
        setProductReviews(prev => [...bulkReviews, ...prev]);
    };

    const downloadCSV = () => {
        const csv = Papa.unparse(productReviews.map(r => ({
            Content: r.content,
            Sentiment: r.sentiment,
            Confidence: r.confidence?.toFixed(2),
            Date: r.date
        })));

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `analysis_report.csv`);
        link.click();
    };

    const pieData = [
        { name: 'Positive', value: stats.positive, color: '#22c55e' },
        { name: 'Neutral', value: stats.neutral, color: '#94a3b8' },
        { name: 'Negative', value: stats.negative, color: '#ef4444' },
    ].filter(d => d.value > 0);

    const barData = [
        { name: 'Positive', value: stats.positive, color: '#22c55e' },
        { name: 'Neutral', value: stats.neutral, color: '#94a3b8' },
        { name: 'Negative', value: stats.negative, color: '#ef4444' },
    ];

    return (
        <div className="w-full max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-8 px-4">

            {/* 1. High-Impact Header / Scoreboard */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <motion.div
                    initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                    className="md:col-span-2 glass p-8 rounded-2xl border border-primary/20 bg-gradient-to-br from-background/50 to-primary/5 relative overflow-hidden flex flex-col justify-center items-center text-center group"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Activity className="w-32 h-32" />
                    </div>

                    <h2 className="text-xl font-medium text-muted-foreground mb-2 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-500" /> Live Sentiment Score
                    </h2>

                    <div className="relative">
                        <span className="text-7xl font-bold tracking-tighter text-foreground">
                            {stats.total > 0 ? stats.score : "--"}
                        </span>
                        <span className="text-xl text-muted-foreground absolute -top-2 -right-6">%</span>
                    </div>

                    <div className="mt-4 flex gap-2">
                        {stats.score >= 70 ? (
                            <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-600 text-sm font-bold border border-green-500/20">Excellent</span>
                        ) : stats.score >= 40 ? (
                            <span className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-600 text-sm font-bold border border-yellow-500/20">Neutral</span>
                        ) : stats.total > 0 ? (
                            <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-600 text-sm font-bold border border-red-500/20">Critical</span>
                        ) : (
                            <span className="text-sm text-muted-foreground">Waiting for data...</span>
                        )}
                    </div>
                </motion.div>

                <div className="glass p-6 rounded-2xl border border-border flex flex-col justify-center gap-2">
                    <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Total Analyzed</span>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-bold">{stats.total}</span>
                        <span className="text-sm text-muted-foreground mb-1">reviews</span>
                    </div>
                    <div className="h-1.5 w-full bg-secondary rounded-full mt-2 overflow-hidden">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: '100%' }} />
                    </div>
                </div>

                <div className="glass p-6 rounded-2xl border border-border flex flex-col justify-center items-center text-center gap-4">
                    <Button variant="outline" className="w-full h-full flex flex-col gap-2 hover:border-primary/50 hover:bg-primary/5" onClick={downloadCSV} disabled={stats.total === 0}>
                        <Download className="w-8 h-8 text-primary" />
                        <span className="font-semibold">Export Report</span>
                    </Button>
                </div>
            </div>

            {/* 2. Visualizations Area */}
            {stats.total > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
                    <div className="glass p-6 rounded-xl border border-border">
                        <h3 className="font-semibold mb-6 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary" /> Sentiment Distribution
                        </h3>
                        <div className="h-[250px]">
                            <ChartWrapper data={pieData} type="pie" />
                        </div>
                    </div>
                    <div className="glass p-6 rounded-xl border border-border">
                        <h3 className="font-semibold mb-6 flex items-center gap-2">
                            <BarChart2 className="w-4 h-4 text-primary" /> Volume Analysis
                        </h3>
                        <div className="h-[250px]">
                            <ChartWrapper data={barData} type="bar" />
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Interaction Area */}
            <div className="glass p-1 rounded-xl bg-secondary/30 backdrop-blur-sm border border-border/50">
                <Tabs defaultValue="live" className="w-full">
                    <TabsList className="w-full grid grid-cols-2 p-1 bg-background/50 rounded-lg mb-6">
                        <TabsTrigger value="live" className="data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all duration-300">
                            Live Stream & Input
                        </TabsTrigger>
                        <TabsTrigger value="bulk" className="data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all duration-300">
                            Bulk Import (CSV)
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="live" className="space-y-8 px-4 pb-4">
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                            <div className="lg:col-span-2">
                                <ReviewForm
                                    productName="Live Analysis"
                                    onReviewSubmitted={handleReviewSubmitted}
                                />
                            </div>
                            <div className="lg:col-span-3 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-bold flex items-center gap-2 text-lg">
                                        <FileText className="w-5 h-5 text-primary" />
                                        Recent Insights
                                    </h3>
                                    <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-md">Real-time</span>
                                </div>
                                <div className="h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                    <ReviewList reviews={productReviews} />
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="bulk" className="px-4 pb-8">
                        <div className="max-w-2xl mx-auto text-center space-y-4 mb-8">
                            <h2 className="text-2xl font-bold">Mass Intelligence</h2>
                            <p className="text-muted-foreground">
                                Upload a CSV dataset to instantly process thousands of customer touchpoints.
                            </p>
                        </div>
                        <div className="max-w-xl mx-auto">
                            <BulkUpload onAnalysisComplete={handleBulkAnalysisComplete} />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
