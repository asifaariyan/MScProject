# CommerceCritic - AI Sentiment Analyzer

CommerceCritic is a web application for analyzing the sentiment of text reviews. It leverages AI (Hugging Face Inference API) to classify reviews as Positive, Negative, or Neutral with high accuracy, falling back to a local sentiment analysis library when necessary.


## Features

-   **Deep Sentiment Analysis**: Uses state-of-the-art NLP models (DistilBERT) for accurate classification.
-   **Dual Mode**:
    -   **Single Review**: Real-time analysis for individual feedback.
    -   **Batch Processing**: Upload CSVs or paste multiple lines to analyze hundreds of reviews at once.
-   **Visual Dashboard**: Instant metrics on sentiment distribution and confidence scores.
-   **Export Ready**: Download results as CSV for further analysis.
-   **Responsive & Accessible**: Fully responsive UI built with ShadCN and Tailwind CSS, featuring Dark Mode support.

## Tech Stack

-   **Framework**: Next.js 14 (App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **UI Components**: ShadCN-like architecture
-   **Analysis**:
    -   Primary: Hugging Face Inference API (`distilbert-base-uncased-finetuned-sst-2-english`)
    -   Fallback: `sentiment` (Node.js library)

## Getting Started

### Prerequisites

-   Node.js 18+
-   npm

### Installation

1.  Clone the repository:
    ```bash
    
    cd commercecritic
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up Environment Variables:
    -   Rename `.env.example` to `.env.local`
    -   (Optional) Add your Hugging Face API Key for better accuracy:
        ```bash
        HF_API_KEY=hf_your_token_here
        ```
    -   *Note: The app works without an API key using the local fallback method.*

4.  Run the development server:
    ```bash
    npm run dev
    ```

5.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Vercel (Recommended)
   
1.  Push your code to GitHub.
2.  Import the project into Vercel.
3.  Add `HF_API_KEY` to Vercel Environment Variables.
4.  Deploy!

### Docker

Build the container:
```bash
docker build -t commercecritic .
docker run -p 3000:3000 commercecritic
```

## Project Structure

```
├── app
│   ├── api/analyze/route.ts  # API Handler
│   ├── page.tsx              # Main Page
│   └── layout.tsx            # Root Layout
├── components
│   ├── ui/                   # Reusable UI components
│   ├── sentiment-analyzer.tsx# Main Feature Wrapper
│   └── ...                   # Feature components
├── lib                       # Utilities
└── styles                    # Global styles
```

## License

MIT
