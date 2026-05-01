
import { NextRequest, NextResponse } from "next/server";
import { analyzeSentiment } from "@/lib/sentiment";
import { preprocessText, removeStopwords } from "@/lib/nlp";

export const maxDuration = 60; // Allow longer timeout for bulk processing

type BulkAnalysisRequest = {
    reviews: string[];
    modelType?: "basic" | "advanced";
};

export async function POST(req: NextRequest) {
    try {
        const { reviews, modelType } = await req.json() as BulkAnalysisRequest;

        if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
            return NextResponse.json(
                { error: "Invalid input. 'reviews' must be an array of strings." },
                { status: 400 }
            );
        }

        if (reviews.length > 1000) {
            return NextResponse.json(
                { error: "Batch size limit exceeded. Max 1000 reviews per request." },
                { status: 400 }
            );
        }

        // Process reviews in parallel but with concurrency limit if needed (simplified here)
        const results = await Promise.all(reviews.map(async (originalText) => {
            // NLP Pipeline
            const cleanText = preprocessText(originalText);

            // Note: For actual sentiment models (especially Transformers), 
            // removing stopwords *can* sometimes hurt context (e.g., "not good").
            // We'll keep stopwords for the sentiment analysis itself, 
            // but use the preprocessed text for other NLP tasks if we added them (like keyword extraction).

            const sentimentResult = await analyzeSentiment(originalText);

            return {
                text: originalText,
                cleanText: cleanText,
                ...sentimentResult
            };
        }));

        // Calculate Summary Statistics
        const summary = {
            total: results.length,
            positive: results.filter(r => r.label === "POSITIVE").length,
            negative: results.filter(r => r.label === "NEGATIVE").length,
            neutral: results.filter(r => r.label === "NEUTRAL").length,
            avgConfidence: results.reduce((acc, r) => acc + r.score, 0) / results.length
        };

        return NextResponse.json({ results, summary });

    } catch (error) {
        console.error("Bulk Analysis Error:", error);
        return NextResponse.json(
            { error: "Internal Server Error during bulk analysis" },
            { status: 500 }
        );
    }
}
