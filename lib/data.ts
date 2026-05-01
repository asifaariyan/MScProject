
export interface Review {
    id: string;
    productName: string; // Changed from productId to productName for flexibility
    author: string;
    content: string;
    rating: number; // 0-5
    date: string;
    sentiment?: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
    confidence?: number;
}

export const INITIAL_REVIEWS: Review[] = [
    {
        id: "r1",
        productName: "Quantum Headphones",
        author: "AudioPhile99",
        content: "The sound quality is incredible, but the battery life could be better.",
        rating: 4,
        date: "2023-10-25",
        sentiment: "POSITIVE",
        confidence: 0.85
    },
    {
        id: "r2",
        productName: "Quantum Headphones",
        author: "TravelerJoe",
        content: "Best investment for flights. I can't hear the engine noise at all.",
        rating: 5,
        date: "2023-11-02",
        sentiment: "POSITIVE",
        confidence: 0.98
    }
];
