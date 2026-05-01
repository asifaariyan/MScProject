
// NLP Utilities for Commerce Critic
// Handles text preparation before sentiment analysis

const STOPWORDS = new Set([
    "a", "an", "the", "and", "or", "but", "if", "because", "as", "what",
    "when", "where", "how", "who", "which", "this", "that", "these", "those",
    "am", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "having", "do", "does", "did", "doing",
    "i", "me", "my", "myself", "we", "our", "ours", "ourselves",
    "you", "your", "yours", "yourself", "yourselves",
    "he", "him", "his", "himself", "she", "her", "hers", "herself",
    "it", "its", "itself", "they", "them", "their", "theirs", "themselves",
    "to", "of", "in", "for", "on", "with", "at", "from", "by", "about"
]);

export function preprocessText(text: string): string {
    if (!text) return "";

    // 1. Lowercase
    let processed = text.toLowerCase();

    // 2. Remove URLs
    processed = processed.replace(/https?:\/\/[^\s]+/g, "");

    // 3. Remove Special Characters & Punctuation (keep simple sentence structure for now)
    processed = processed.replace(/[^a-z0-9\s]/g, " ");

    // 4. Remove Extra Whitespace
    processed = processed.replace(/\s+/g, " ").trim();

    return processed;
}

export function removeStopwords(text: string): string {
    return text
        .split(" ")
        .filter(word => !STOPWORDS.has(word))
        .join(" ");
}

export function tokenize(text: string): string[] {
    return text.split(" ").filter(t => t.length > 0);
}

export function getNlpStats(text: string) {
    const cleanText = preprocessText(text);
    const textWithoutStopwords = removeStopwords(cleanText);
    const tokens = tokenize(textWithoutStopwords);

    return {
        originalLength: text.length,
        cleanLength: cleanText.length,
        tokenCount: tokens.length,
        tokens: tokens.slice(0, 5) // Preview
    };
}
