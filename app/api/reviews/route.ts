
import { NextRequest, NextResponse } from "next/server";
import { INITIAL_REVIEWS, Review } from "@/lib/data";
import { analyzeSentiment } from "@/lib/sentiment";
import { v4 as uuidv4 } from 'uuid';

// In-memory storage for reviews (Note: This will reset on server restart)
let reviews: Review[] = [...INITIAL_REVIEWS];

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const productName = searchParams.get("productName");

    if (productName) {
        const productReviews = reviews.filter(r => r.productName === productName);
        return NextResponse.json({ reviews: productReviews });
    }

    return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { productName, author, content, rating } = body;

        if (!productName || !content) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Analyze sentiment
        const sentimentResult = await analyzeSentiment(content);

        const newReview: Review = {
            id: uuidv4(),
            productName,
            author: author || "Anonymous",
            content,
            rating: rating || 3,
            date: new Date().toISOString().split('T')[0],
            sentiment: sentimentResult.label,
            confidence: sentimentResult.score
        };

        reviews.unshift(newReview);

        return NextResponse.json({ review: newReview });
    } catch (error) {
        console.error("Error submitting review:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
