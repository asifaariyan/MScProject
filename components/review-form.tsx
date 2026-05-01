
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Send } from "lucide-react";
import { Review } from "@/lib/data";

interface ReviewFormProps {
    productName: string;
    onReviewSubmitted: (review: Review) => void;
}

export function ReviewForm({ productName, onReviewSubmitted }: ReviewFormProps) {
    const [author, setAuthor] = useState("");
    const [content, setContent] = useState("");
    const [rating, setRating] = useState(5);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;

        setLoading(true);
        try {
            const res = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productName: productName, // Sending name directly
                    author: author || "Anonymous",
                    content,
                    rating
                }),
            });

            if (res.ok) {
                const data = await res.json();
                onReviewSubmitted(data.review);
                setContent("");
                setAuthor("");
                setRating(5);
            } else {
                console.error("Failed to submit review");
            }
        } catch (error) {
            console.error("Error submitting review:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-6 glass rounded-xl border border-white/10 shadow-sm bg-white/50 dark:bg-black/20">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <span className="w-1 h-6 bg-primary rounded-full"></span>
                Add New Analysis Data
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="author">Source / Author (Optional)</Label>
                    <Input
                        id="author"
                        placeholder="e.g. Amazon Customer, Tweet Author"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="bg-background/50"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="rating">Sentiment Score (Optional)</Label>
                    <select
                        id="rating"
                        className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                    >
                        <option value="5">5 - Highly Positive</option>
                        <option value="4">4 - Positive</option>
                        <option value="3">3 - Neutral</option>
                        <option value="2">2 - Negative</option>
                        <option value="1">1 - Highly Negative</option>
                    </select>
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="review">Text to Analyze</Label>
                <Textarea
                    id="review"
                    placeholder="Paste review text or comment here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={4}
                    className="resize-none bg-background/50"
                />
            </div>

            <Button type="submit" disabled={loading || !content.trim()} className="w-full">
                {loading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing via AI Engine...
                    </>
                ) : (
                    <>
                        <Send className="mr-2 h-4 w-4" /> Run Analysis
                    </>
                )}
            </Button>
        </form>
    );
}
