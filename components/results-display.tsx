import { AnalysisResult } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Trash2, Download, CheckCircle, AlertCircle, MinusCircle, Grip } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface ResultsDisplayProps {
    results: AnalysisResult[];
    onClear: () => void;
}

export function ResultsDisplay({ results, onClear }: ResultsDisplayProps) {

    const getBadgeConfig = (label: string) => {
        switch (label) {
            case "POSITIVE": return { variant: "default", icon: CheckCircle, color: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-green-200 dark:border-green-500/50" };
            case "NEGATIVE": return { variant: "destructive", icon: AlertCircle, color: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 border-red-200 dark:border-red-500/50" };
            default: return { variant: "secondary", icon: MinusCircle, color: "bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400 border-gray-200 dark:border-gray-500/50" };
        }
    };

    const copyToClipboard = () => {
        const text = results.map(r => `[${r.label}] ${r.text}`).join("\n");
        navigator.clipboard.writeText(text);
    };

    const downloadCSV = () => {
        const headers = ["Review", "Sentiment", "Confidence", "Source"];
        const rows = results.map(r => [`"${r.text.replace(/"/g, '""')}"`, r.label, r.score.toFixed(4), r.source]);
        const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "sentiment_results.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center glass p-4 rounded-xl border border-white/20 dark:border-white/5">
                <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                    Analysis Results <span className="text-muted-foreground text-sm font-normal ml-2">({results.length})</span>
                </h2>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={copyToClipboard} title="Copy to Clipboard" className="hover:bg-primary/10">
                        <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={downloadCSV} title="Download CSV" className="hover:bg-primary/10">
                        <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={onClear} className="text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20">
                        <Trash2 className="h-4 w-4 mr-2" /> Clear
                    </Button>
                </div>
            </div>

            <div className="grid gap-4">
                <AnimatePresence mode="popLayout">
                    {results.map((result, index) => {
                        const { icon: Icon, color } = getBadgeConfig(result.label);
                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3, delay: index * 0.05 }}
                            >
                                <Card className="overflow-hidden border-0 glass-card hover:shadow-2xl transition-all duration-300 group">
                                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${result.label === "POSITIVE" ? "bg-green-500" :
                                        result.label === "NEGATIVE" ? "bg-red-500" : "bg-gray-500"
                                        }`} />
                                    <CardContent className="p-5 pl-7 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                                        <div className="flex-1 space-y-2">
                                            <p className="text-base text-card-foreground group-hover:text-primary transition-colors">
                                                {result.text}
                                            </p>
                                            <div className="text-xs text-muted-foreground flex items-center gap-3">
                                                <Badge variant="outline" className="border-border bg-background/50 text-muted-foreground">
                                                    {result.source === 'huggingface' ? 'AI Model' : 'Local Lib'}
                                                </Badge>
                                                <span>Confidence: <span className="text-foreground/80 font-mono">{(result.score * 100).toFixed(1)}%</span></span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 shrink-0">
                                            <div className="flex flex-col items-end gap-1">
                                                <Badge className={cn("px-3 py-1 flex items-center gap-1.5 border", color)}>
                                                    <Icon className="w-3.5 h-3.5" />
                                                    {result.label}
                                                </Badge>
                                            </div>
                                        </div>
                                    </CardContent>
                                    <div className="absolute inset-0 border border-white/20 dark:border-white/5 rounded-lg pointer-events-none group-hover:border-primary/20 transition-colors" />
                                </Card>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
}
