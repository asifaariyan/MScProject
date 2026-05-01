export type AnalysisResult = {
    label: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
    score: number;
    source: "huggingface" | "local";
    text: string;
};

export type HistoryItem = {
    id: string;
    timestamp: number;
    results: AnalysisResult[];
    type: 'single' | 'batch';
};
