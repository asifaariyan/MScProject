"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Play } from "lucide-react";

interface SingleReviewFormProps {
    onAnalyze: (reviews: string[]) => void;
    loading: boolean;
}

export function SingleReviewForm({ onAnalyze, loading }: SingleReviewFormProps) {
    const [text, setText] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        onAnalyze([text]);
    };

    const handleSample = () => {
        setText("The product quality is amazing and I absolutely love the customer service!");
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <label htmlFor="review" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Your Review
                </label>
                <Textarea
                    id="review"
                    placeholder="Type your review here..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={5}
                    className="resize-none"
                />
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>{text.length} characters</span>
                    <button type="button" onClick={handleSample} className="hover:text-primary transition-colors">
                        Fill with sample
                    </button>
                </div>
            </div>
            <Button type="submit" disabled={loading || !text.trim()} className="w-full">
                {loading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                    </>
                ) : (
                    <>
                        <Play className="mr-2 h-4 w-4" /> Analyze Sentiment
                    </>
                )}
            </Button>
        </form>
    );
}
