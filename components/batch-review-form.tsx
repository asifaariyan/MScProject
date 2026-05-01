"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, Upload, FileType } from "lucide-react";

interface BatchReviewFormProps {
    onAnalyze: (reviews: string[]) => void;
    loading: boolean;
}

export function BatchReviewForm({ onAnalyze, loading }: BatchReviewFormProps) {
    const [text, setText] = useState("");
    const [fileName, setFileName] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;

        // Split by new lines and filter empty
        const reviews = text.split(/\r?\n/).filter(line => line.trim() !== "");
        onAnalyze(reviews);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFileName(file.name);

        Papa.parse(file, {
            complete: (results) => {
                const rows = results.data as string[][];
                if (!rows || rows.length === 0) return;

                // Heuristic: Find the column with the longest average string length
                // This helps distinguish between IDs (short) and Reviews (long)
                let bestColIndex = 0;
                let maxAvgLength = 0;
                const numCols = rows[0].length;

                for (let col = 0; col < numCols; col++) {
                    let totalLength = 0;
                    let count = 0;
                    // Check first 10 rows to decide
                    const limit = Math.min(rows.length, 10);
                    for (let row = 0; row < limit; row++) {
                        if (rows[row][col]) {
                            totalLength += rows[row][col].toString().length;
                            count++;
                        }
                    }
                    const avg = count > 0 ? totalLength / count : 0;
                    if (avg > maxAvgLength) {
                        maxAvgLength = avg;
                        bestColIndex = col;
                    }
                }

                // Check if the first row looks like a header
                // If the selected column in the first row is significantly shorter than the average,
                // or matches common header names, we skip it.
                const firstCell = rows[0][bestColIndex]?.toString().toLowerCase() || "";
                const commonHeaders = ["review", "text", "content", "body", "comment", "feedback"];
                let startIndex = 0;

                if (commonHeaders.some(h => firstCell.includes(h)) || (rows.length > 1 && rows[0][bestColIndex].length < maxAvgLength * 0.5)) {
                    startIndex = 1;
                }

                const extractedReviews = rows
                    .slice(startIndex)
                    .map(row => row[bestColIndex])
                    .filter(cell => cell && typeof cell === 'string' && cell.trim() !== "");

                if (extractedReviews.length > 0) {
                    setText(extractedReviews.join("\n"));
                }
            },
            header: false // Parse as array of arrays to handle any structure
        });
    };

    return (
        <div className="space-y-4">
            <div className="grid w-full max-w-sm items-center gap-1.5">
                <label htmlFor="csv" className="text-sm font-medium leading-none">
                    Upload CSV
                </label>
                <div className="flex gap-2">
                    <Input id="csv" type="file" accept=".csv" onChange={handleFileUpload} className="cursor-pointer" />
                </div>
                <p className="text-[0.8rem] text-muted-foreground">
                    Upload a CSV file with reviews in the first column.
                </p>
            </div>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or paste reviews</span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <Textarea
                    placeholder="Enter multiple reviews (one per line)..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={6}
                    className="resize-none font-mono text-sm"
                />
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>{text.split(/\r?\n/).filter(l => l.trim()).length} reviews detected</span>
                </div>

                <Button type="submit" disabled={loading || !text.trim()} className="w-full">
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing Batch...
                        </>
                    ) : (
                        <>
                            <Upload className="mr-2 h-4 w-4" /> Analyze Batch
                        </>
                    )}
                </Button>
            </form>
        </div>
    );
}
