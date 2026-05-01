
"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface BulkUploadProps {
    onAnalysisComplete: (results: any, summary: any) => void;
}

export function BulkUpload({ onAnalysisComplete }: BulkUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type === "text/csv") {
            setFile(droppedFile);
            setError(null);
        } else {
            setError("Please upload a CSV file.");
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setError(null);
        }
    };

    const processFile = async () => {
        if (!file) return;

        setUploading(true);
        // Reset progress and error
        setProgress(10);
        setError(null);

        Papa.parse(file, {
            complete: async (results) => {
                const rows = results.data as string[][];

                // Robust extraction: Look for a column that looks like a review (longest string?)
                // For now, simpler: Try column 0, then column 1 if col 0 is short/ID
                const reviews = rows
                    .map(row => {
                        // If row has multiple columns, try to find the text column
                        // Simple heuristic: longest string not resembling an ID?
                        // Fallback: just take the first non-empty column
                        return row.find(cell => cell && cell.length > 3) || "";
                    })
                    .filter(text => text && text.length > 2) // Relaxed filter from 10 to 2 chars for testing
                    .slice(0, 100);

                console.log("Parsed reviews:", reviews);

                if (reviews.length === 0) {
                    setError("No valid reviews found in CSV. Please ensure the file has a text column.");
                    setUploading(false);
                    return;
                }

                setProgress(40);

                try {
                    const response = await fetch("/api/analyze-bulk", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ reviews }),
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.error || "Analysis failed on server.");
                    }

                    setProgress(100);
                    onAnalysisComplete(data.results, data.summary);
                } catch (err: any) {
                    console.error("Bulk upload error:", err);
                    setError(err.message || "Failed to analyze reviews.");
                } finally {
                    setUploading(false);
                }
            },
            header: false, // Set to true if you want to use auto-detection, but false is safer for variable formats
            skipEmptyLines: true
        });
    };

    return (
        <div className="w-full max-w-xl mx-auto space-y-4">
            <div
                className={cn(
                    "border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer",
                    isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50",
                    file ? "bg-secondary/50" : ""
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                />

                <div className="flex flex-col items-center gap-4">
                    <div className="p-4 bg-background rounded-full shadow-sm">
                        {file ? <FileText className="w-8 h-8 text-primary" /> : <Upload className="w-8 h-8 text-muted-foreground" />}
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg">{file ? file.name : "Upload Review CSV"}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            {file ? `${(file.size / 1024).toFixed(1)} KB` : "Drag & drop or click to browse"}
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 dark:bg-red-900/10 p-3 rounded-lg">
                    <AlertCircle className="w-4 h-4" /> {error}
                </div>
            )}

            {file && !uploading && progress !== 100 && (
                <Button onClick={(e) => { e.stopPropagation(); processFile(); }} className="w-full" size="lg">
                    Analyze Dataset
                </Button>
            )}

            {uploading && (
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span>Processing reviews...</span>
                        <span>{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>
            )}

            {progress === 100 && (
                <div className="bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-300 p-4 rounded-lg flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" /> Analysis Complete!
                </div>
            )}
        </div>
    );
}
