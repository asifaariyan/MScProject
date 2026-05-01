"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SingleReviewForm } from "@/components/single-review-form";
import { BatchReviewForm } from "@/components/batch-review-form";
import { ResultsDisplay } from "@/components/results-display";
import { DashboardSummary } from "@/components/dashboard-summary";
import { HistoryDisplay } from "@/components/history-display";
import { motion } from "framer-motion";
import { Sparkles, FileText, Layers, History as HistoryIcon } from "lucide-react";
import { AnalysisResult, HistoryItem } from "@/lib/types";

export function SentimentAnalyzer() {
    const [results, setResults] = useState<AnalysisResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [activeTab, setActiveTab] = useState("single");

    // Load history on mount
    useEffect(() => {
        const saved = localStorage.getItem("sentiment_history");
        if (saved) {
            try {
                setHistory(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse history", e);
            }
        }
    }, []);

    // Save history whenever it changes
    useEffect(() => {
        localStorage.setItem("sentiment_history", JSON.stringify(history));
    }, [history]);

    const addToHistory = (newResults: AnalysisResult[], type: 'single' | 'batch') => {
        const newItem: HistoryItem = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            results: newResults,
            type
        };
        setHistory(prev => [newItem, ...prev].slice(0, 50)); // Keep last 50
    };

    const handleAnalyze = async (reviews: string[]) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reviews }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Analysis failed");
            }

            // Merge results with original text
            const mergedResults = data.results.map((res: any, idx: number) => ({
                ...res,
                text: reviews[idx],
            }));

            setResults(mergedResults);
            addToHistory(mergedResults, reviews.length > 1 ? 'batch' : 'single');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setResults([]);
        setError(null);
    };

    const handleRestoreHistory = (item: HistoryItem) => {
        setResults(item.results);
        // Switch to a view that shows results.
        // We might want to stay on History tab or switch to Single/Batch? 
        // Let's just scroll down or show results.
        // Actually, if we are on History tab, we see the list. 
        // Maybe we should just show the results below.
    };

    const handleClearHistory = () => {
        setHistory([]);
    };

    return (
        <div className="grid gap-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Card className="w-full glass-card border-0">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-2xl font-bold">
                            <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                            <span className="text-foreground">Sentiment Analyzer</span>
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Choose between single review analysis or batch processing using advanced AI models.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                            <TabsList className="grid w-full grid-cols-3 mb-6 bg-secondary/50 p-1 rounded-xl">
                                <TabsTrigger value="single" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all duration-300">
                                    <FileText className="h-4 w-4 mr-2" /> Single
                                </TabsTrigger>
                                <TabsTrigger value="batch" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all duration-300">
                                    <Layers className="h-4 w-4 mr-2" /> Batch
                                </TabsTrigger>
                                <TabsTrigger value="history" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all duration-300">
                                    <HistoryIcon className="h-4 w-4 mr-2" /> History
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value="single" className="mt-0">
                                <SingleReviewForm onAnalyze={handleAnalyze} loading={loading} />
                            </TabsContent>
                            <TabsContent value="batch" className="mt-0">
                                <BatchReviewForm onAnalyze={handleAnalyze} loading={loading} />
                            </TabsContent>
                            <TabsContent value="history" className="mt-0">
                                <HistoryDisplay history={history} onRestore={handleRestoreHistory} onClear={handleClearHistory} />
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </motion.div>

            {error && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive"
                    role="alert"
                >
                    <span className="font-semibold mr-2">Error:</span> {error}
                </motion.div>
            )}

            {results.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="space-y-8"
                >
                    <DashboardSummary results={results} />
                    <ResultsDisplay results={results} onClear={handleClear} />
                </motion.div>
            )}
        </div>
    );
}
