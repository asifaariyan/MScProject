
import Sentiment from "sentiment";

// Initialize local sentiment analyzer
const sentiment = new Sentiment();

const HF_API_URL =
    "https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english";

export type SentimentResult = {
    label: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
    score: number; // 0 to 1
    source: "huggingface" | "local";
};

export async function analyzeSentiment(text: string): Promise<SentimentResult> {
    const apiKey = process.env.HF_API_KEY;

    // Use Hugging Face API if key is present
    if (apiKey) {
        try {
            const response = await fetch(HF_API_URL, {
                headers: { Authorization: `Bearer ${apiKey}` },
                method: "POST",
                body: JSON.stringify({ inputs: text }),
            });

            if (response.ok) {
                const data = await response.json() as any;

                // Check for HF specific errors first
                if (data.error) {
                    console.warn("HF API Warning:", data.error);
                } else if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
                    // HF returns [[{label: 'POSITIVE', score: 0.99}, ...]]
                    const scores = data[0];
                    const best = scores.reduce((prev: any, current: any) => (prev.score > current.score) ? prev : current);

                    return {
                        label: best.label.toUpperCase() as "POSITIVE" | "NEGATIVE",
                        score: best.score,
                        source: "huggingface"
                    };
                }
            }
        } catch (error) {
            console.error("Hugging Face API failed, falling back to local.", error);
        }
    }

    // Local Fallback (Sentiment library)
    const analysis = sentiment.analyze(text);
    const { score, comparative } = analysis;

    let label: "POSITIVE" | "NEGATIVE" | "NEUTRAL" = "NEUTRAL";
    let confidence = 0.5;

    if (score > 0) {
        label = "POSITIVE";
        confidence = 0.5 + (Math.min(Math.abs(score), 5) / 10);
    } else if (score < 0) {
        label = "NEGATIVE";
        confidence = 0.5 + (Math.min(Math.abs(score), 5) / 10);
    }

    return {
        label,
        score: confidence,
        source: "local",
    };
}
