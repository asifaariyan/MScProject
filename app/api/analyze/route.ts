import { NextRequest, NextResponse } from "next/server";
import { analyzeSentiment } from "@/lib/sentiment";

export async function POST(req: NextRequest) {
    try {
        const { reviews } = await req.json();

        if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
            return NextResponse.json(
                { error: "Invalid input. 'reviews' must be a non-empty array of strings." },
                { status: 400 }
            );
        }

        const results = await Promise.all(reviews.map(async (text: string) => {
            const result = await analyzeSentiment(text);
            return {
                text, // include original text in response for UI mapping
                ...result
            };
        }));

        return NextResponse.json({ results });
    } catch (error) {
        console.error("Analysis Error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
