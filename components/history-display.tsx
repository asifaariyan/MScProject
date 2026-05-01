import { HistoryItem } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, RotateCcw, Calendar, BarChart2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface HistoryDisplayProps {
    history: HistoryItem[];
    onRestore: (item: HistoryItem) => void;
    onClear: () => void;
}

export function HistoryDisplay({ history, onRestore, onClear }: HistoryDisplayProps) {

    if (history.length === 0) {
        return (
            <div className="text-center py-12 text-muted-foreground">
                <BarChart2 className="mx-auto h-12 w-12 opacity-20 mb-3" />
                <p>No history available yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Recent Analyses</h3>
                <Button variant="ghost" size="sm" onClick={onClear} className="text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20">
                    <Trash2 className="h-4 w-4 mr-2" /> Clear All
                </Button>
            </div>

            <div className="h-[500px] pr-4 overflow-y-auto custom-scrollbar">
                <div className="grid gap-3">
                    <AnimatePresence>
                        {history.map((item, index) => {
                            const positive = item.results.filter(r => r.label === "POSITIVE").length;
                            const negative = item.results.filter(r => r.label === "NEGATIVE").length;
                            const total = item.results.length;

                            return (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Card className="overflow-hidden glass-card hover:border-primary/50 transition-colors">
                                        <CardContent className="p-4 flex items-center justify-between">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <Badge variant={item.type === 'single' ? 'secondary' : 'default'} className="text-xs">
                                                        {item.type === 'single' ? 'Single' : 'Batch'}
                                                    </Badge>
                                                    <span className="text-xs text-muted-foreground flex items-center">
                                                        <Calendar className="h-3 w-3 mr-1" />
                                                        {new Date(item.timestamp).toLocaleString()}
                                                    </span>
                                                </div>
                                                <div className="text-sm font-medium">
                                                    {item.type === 'single' && item.results[0] ? (
                                                        <span className="line-clamp-1 max-w-[300px] text-foreground/80">
                                                            {item.results[0].text}
                                                        </span>
                                                    ) : (
                                                        <span>{total} items analyzed</span>
                                                    )}
                                                </div>
                                                <div className="flex gap-2 text-xs">
                                                    <span className="text-green-500">{positive} Pos</span>
                                                    <span className="text-muted-foreground">|</span>
                                                    <span className="text-red-500">{negative} Neg</span>
                                                </div>
                                            </div>

                                            <Button size="sm" variant="outline" onClick={() => onRestore(item)}>
                                                <RotateCcw className="h-4 w-4 mr-2" /> Restore
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
