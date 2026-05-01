
import { Review } from "@/lib/data";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, CheckCircle, AlertCircle, MinusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface ReviewListProps {
    reviews: Review[];
}

export function ReviewList({ reviews }: ReviewListProps) {
    if (reviews.length === 0) {
        return (
            <div className="text-center py-10 text-muted-foreground">
                No reviews yet. Be the first to review!
            </div>
        );
    }

    const getSentimentBadge = (sentiment?: string) => {
        switch (sentiment) {
            case "POSITIVE": return { icon: CheckCircle, color: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-green-200 dark:border-green-500/50" };
            case "NEGATIVE": return { icon: AlertCircle, color: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 border-red-200 dark:border-red-500/50" };
            default: return { icon: MinusCircle, color: "bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400 border-gray-200 dark:border-gray-500/50" };
        }
    };

    return (
        <div className="space-y-4 mt-8">
            <h3 className="text-xl font-bold">Customer Reviews ({reviews.length})</h3>
            <div className="grid gap-4">
                <AnimatePresence mode="popLayout">
                    {reviews.map((review, index) => {
                        const { icon: Icon, color } = getSentimentBadge(review.sentiment);
                        return (
                            <motion.div
                                key={review.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Card className="overflow-hidden border-0 glass-card">
                                    <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
                                        <div className="flex flex-col">
                                            <span className="font-semibold">{review.author}</span>
                                            <div className="flex items-center text-amber-500 text-xs mt-1">
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={cn("w-3 h-3", i < review.rating ? "fill-current" : "text-muted-foreground")}
                                                    />
                                                ))}
                                                <span className="text-muted-foreground ml-2">{review.date}</span>
                                            </div>
                                        </div>
                                        {review.sentiment && (
                                            <Badge className={cn("px-2 py-0.5 flex items-center gap-1 border", color)}>
                                                <Icon className="w-3 h-3" />
                                                {review.sentiment}
                                                {review.confidence && <span className="text-[10px] opacity-70 ml-1">{(review.confidence * 100).toFixed(0)}%</span>}
                                            </Badge>
                                        )}
                                    </CardHeader>
                                    <CardContent className="p-4 pt-2">
                                        <p className="text-sm text-card-foreground">
                                            {review.content}
                                        </p>
                                    </CardContent>
                                    {review.sentiment && (
                                        <div className={`h-1 w-full ${review.sentiment === "POSITIVE" ? "bg-green-500/50" :
                                                review.sentiment === "NEGATIVE" ? "bg-red-500/50" : "bg-gray-500/50"
                                            }`} />
                                    )}

                                </Card>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
}
