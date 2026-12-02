# YouTube Content Analyzer

A full-stack multilingual NLP platform for extracting, processing, and
analyzing YouTube video content. The application combines transcript
analysis, morphological processing, statistical language modeling,
summarization, keyword extraction, topic classification, and audience
comment analytics in a single dashboard.

## Table of Contents

-   [Overview](#overview)
-   [Features](#features)
-   [System Architecture](#system-architecture)
-   [Technology Stack](#technology-stack)
-   [Project Structure](#project-structure)
-   [Prerequisites](#prerequisites)
-   [Getting Started](#getting-started)
    -   [1. Clone the Repository](#1-clone-the-repository)
    -   [2. Configure the Backend](#2-configure-the-backend)
    -   [3. Configure the Frontend](#3-configure-the-frontend)
-   [Environment Variables](#environment-variables)
-   [Running the Application](#running-the-application)
-   [API Endpoints](#api-endpoints)
-   [NLP Methodology](#nlp-methodology)
-   [Testing](#testing)
-   [Troubleshooting](#troubleshooting)
-   [Limitations](#limitations)
-   [Security Notes](#security-notes)
-   [Future Improvements](#future-improvements)
-   [License](#license)

## Overview

YouTube Content Analyzer transforms publicly accessible YouTube video
information, transcripts, and comments into structured insights. Users
can submit a YouTube URL and explore linguistic patterns, summaries,
keywords, named entities, topic categories, and audience sentiment
through a React dashboard.

The project is designed as an educational and analytical platform for
exploring practical NLP techniques, including multilingual text
preprocessing, morphological analysis, n-gram probability estimation,
extractive summarization, and heuristic sentiment analysis.

## Features

### 1. Multilingual Text Preprocessing

-   Cleans and normalizes text, including URLs, HTML tags, email
    addresses, emojis, and control characters.
-   Separates English text from supported Indian-language scripts.
-   Supports script-level identification for Devanagari (Hindi/Marathi),
    Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Gurmukhi
    (Punjabi), and Odia.
-   Applies English stopword filtering separately so regional-language
    tokens are not removed by English stopword lists.

> Script identification is not the same as full language identification.
> Some scripts, including Devanagari, are shared by multiple languages.

### 2. Stemming and Lemmatization

-   Uses NLTK Porter stemming for English.
-   Uses WordNet lemmatization with part-of-speech mapping for English.
-   Applies rule-based suffix reduction and a curated lemma dictionary
    for selected Hindi and Marathi words.
-   Displays morphological details such as token, root/lemma, stem,
    suffix, and detected script/language group where available.

### 3. Bigram and Trigram Language Modeling

-   Calculates empirical Maximum Likelihood Estimation (MLE)
    probabilities for bigrams and trigrams.
-   Highlights frequent n-grams and likely token transitions.
-   Provides frequency distributions for exploring recurring phrases.

Bigram probability:

\[ P(w_i `\mid `{=tex}w\_{i-1}) =
`\frac{C(w_{i-1}, w_i)}{C(w_{i-1})}`{=tex} \]

Trigram probability:

\[ P(w_i `\mid `{=tex}w\_{i-2}, w\_{i-1}) =
`\frac{C(w_{i-2}, w_{i-1}, w_i)}{C(w_{i-2}, w_{i-1})}`{=tex} \]

### 4. Extractive Summarization

-   Generates short, medium, and detailed summaries.
-   Ranks sentences using keyword frequency, title-term overlap, and
    sentence position.
-   Produces key-point bullets and summary compression metrics.

### 5. Keyword Extraction and Hashtags

-   Extracts important terms using term frequency and TF-IDF-based
    methods.
-   Generates hashtag suggestions from selected keywords.
-   Supports copying hashtag results from the dashboard.

### 6. Named Entity Recognition and Topic Classification

-   Identifies supported entity types such as people, organizations,
    locations, dates, and products, subject to the configured extraction
    method.
-   Classifies video content into predefined topic categories.
-   Displays category confidence scores to help interpret classification
    results.

### 7. Audience Sentiment and Spam Heuristics

-   Aggregates available comments into positive, neutral, and negative
    sentiment groups.
-   Flags potentially suspicious comments using heuristic signals such
    as promotional links, duplicate text, excessive repetition, and
    unusual capitalization.
-   Provides reason labels for flagged comments where available.

Sentiment and spam results are heuristic estimates, not definitive
judgments about a user's intent.

### 8. Analysis History

-   Stores analysis records in SQLite.
-   Allows users to revisit previous analyses.
-   Supports retrieving and deleting saved history records.
-   Provides JSON export where implemented by the application.

## System Architecture

``` mermaid
flowchart TD
    A[User submits YouTube URL] --> B[FastAPI API]
    B --> C[Video metadata extraction]
    B --> D[Transcript extraction]
    B --> E[Comment retrieval]
    C --> F[Text preprocessing pipeline]
    D --> F
    E --> G[Comment sentiment and spam analysis]
    F --> H[Language and script separation]
    H --> I[Stemming and lemmatization]
    I --> J[N-gram analysis]
    I --> K[Extractive summarization]
    I --> L[Keyword and hashtag extraction]
    I --> M[Entity recognition and topic classification]
    J --> N[Structured analysis response]
    K --> N
    L --> N
    M --> N
    G --> N
    N --> O[React dashboard]
    N --> P[(SQLite analysis history)]
```

## Technology Stack

  -----------------------------------------------------------------------
  Layer                               Technologies
  ----------------------------------- -----------------------------------
  Frontend                            React 18, TypeScript, Vite,
                                      Tailwind CSS, Recharts, Lucide
                                      React

  Backend                             Python, FastAPI, Uvicorn, Pydantic

  NLP                                 NLTK, scikit-learn

  YouTube extraction                  YouTube Data API v3, `yt-dlp`,
                                      `youtube-transcript-api`

  Database                            SQLite

  Testing                             Pytest, FastAPI TestClient
  -----------------------------------------------------------------------

## Project Structure

The exact structure may vary slightly by implementation. The main
application areas are:

``` text
NLP Project/
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── services/
│   └── tests/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

-   Python 3.10 or newer (Python 3.12 was used during testing)
-   Node.js 18 or newer
-   npm
-   Git (if cloning the repository)
-   A Google Cloud API key with **YouTube Data API v3** enabled, if you
    want to retrieve public comments through that API

## Getting Started

### 1. Clone the Repository

``` bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_REPOSITORY_DIRECTORY>
```

If the project is already on your computer, navigate to the project root
instead.

### 2. Configure the Backend

Create and activate a virtual environment (recommended).

**Windows PowerShell**

``` powershell
cd "F:\NLP Project"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r backend\requirements.txt
```

**Linux / macOS**

``` bash
cd "/path/to/NLP Project"
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r backend/requirements.txt
```

### 3. Configure the Frontend

Open a second terminal:

``` bash
cd frontend
npm install
```

## Environment Variables

Create a file named `.env` in the project root. You can start from
`.env.example` if it exists.

``` env
# Optional: required for YouTube Data API comment retrieval
YOUTUBE_API_KEY=your_google_cloud_api_key_here

# SQLite database
DATABASE_URL=sqlite:///./youtube_analyzer.db

# Frontend origin used by backend CORS configuration
FRONTEND_ORIGIN=http://localhost:5173

# Backend server settings
HOST=127.0.0.1
PORT=8000
DEBUG=True
```

**Important:** - Replace the placeholder with your own API key; do not
commit the real key to GitHub. - Keep `.env` in `.gitignore`. - The API
key must remain on the backend. Do not place it in frontend environment
variables such as `VITE_YOUTUBE_API_KEY`. - YouTube API quota, key
restrictions, video availability, and comment settings may affect
retrieval. - If comment retrieval is unavailable, other analysis
features may still work depending on the video and configured fallback
methods.

## Running the Application

Run the backend and frontend in separate terminals.

### Terminal 1: Backend

From the project root:

``` bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Backend base URL: `http://127.0.0.1:8000`

Interactive API documentation: `http://127.0.0.1:8000/docs`

### Terminal 2: Frontend

From the project root:

``` bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### Verify Backend Health

Open:

``` text
http://127.0.0.1:8000/api/health
```

If the health endpoint reports API-key configuration, verify that the
reported value matches your local setup. Never share the actual API key
in screenshots, logs, issues, or public repositories.

## API Endpoints

  Method     Endpoint              Description
  ---------- --------------------- ------------------------------------------
  `GET`      `/api/health`         Backend health and service configuration
  `POST`     `/api/analyze`        Analyze a submitted YouTube video
  `GET`      `/api/history`        List saved analysis records
  `GET`      `/api/history/{id}`   Retrieve a saved analysis record
  `DELETE`   `/api/history/{id}`   Delete a saved analysis record
  `GET`      `/docs`               Interactive Swagger API documentation

Use `/docs` to inspect the request schema and response format for the
currently running backend.

## NLP Methodology

  -----------------------------------------------------------------------
  Component                           Method
  ----------------------------------- -----------------------------------
  Text normalization                  Rule-based cleaning and token
                                      normalization

  English stemming                    NLTK PorterStemmer

  English lemmatization               WordNetLemmatizer with POS mapping

  Regional processing                 Unicode script checks, suffix
                                      rules, and curated Hindi/Marathi
                                      lemma mappings

  N-gram modeling                     Bigram and trigram Maximum
                                      Likelihood Estimation

  Summarization                       Extractive sentence scoring using
                                      term importance, title overlap, and
                                      position

  Keywords                            Term frequency and TF-IDF-based
                                      extraction

  Topic classification                Rule-based or configured category
                                      scoring, depending on
                                      implementation

  Sentiment                           Lexicon-based polarity scoring

  Spam detection                      Heuristic rules for links,
                                      duplication, repetition, and
                                      capitalization
  -----------------------------------------------------------------------

## Testing

From the project root, run:

``` bash
python -m pytest backend/tests/ -v
```

The reported test suite contains 21 tests covering areas such as API
endpoints, URL handling, NLP processing, n-gram calculations,
summarization, classification, sentiment, and comment-retrieval error
handling.

To build the frontend:

``` bash
cd frontend
npm run build
```

Run these commands in your own environment to confirm the current code
and dependencies pass. Test counts and build results can change as the
project evolves.

## Troubleshooting

### YouTube API key is not detected

1.  Confirm the file is named `.env`, not `.env.example` or `.env.txt`.
2.  Place `.env` in the project root expected by the backend
    configuration.
3.  Confirm the variable name is exactly `YOUTUBE_API_KEY`.
4.  Stop and restart the backend after changing the file.
5.  In Google Cloud Console, confirm YouTube Data API v3 is enabled and
    the key's restrictions allow the backend request.
6.  Never print or share the key when debugging.

### Comments are unavailable

-   Some videos have comments disabled or restricted.
-   The YouTube Data API has quota limits.
-   Invalid API keys or restrictive key settings can prevent comment
    retrieval.
-   A video may remain analyzable even when comments cannot be
    retrieved.

### Transcript is unavailable

-   A video may not have captions or transcripts accessible through the
    configured extraction method.
-   Captions may be disabled, restricted, or unavailable in the
    requested language.
-   Try another public video with captions enabled.

### Frontend cannot connect to the backend

-   Confirm the backend is running on port `8000`.
-   Confirm the frontend is running on port `5173`.
-   Check the backend CORS configuration and `FRONTEND_ORIGIN`.
-   Review the browser console and backend terminal for errors. Redact
    secrets before sharing logs.

## Limitations

-   Regional-language processing is script-aware and primarily
    rule/dictionary based; it is not a full linguistic or neural
    morphological parser.
-   Devanagari is shared by Hindi and Marathi, so script detection alone
    cannot reliably distinguish them.
-   N-gram probabilities use unsmoothed MLE. Unseen sequences receive
    zero probability.
-   Sentiment analysis and spam detection use lexicons and heuristics;
    sarcasm, context, mixed-language comments, and nuanced intent may be
    misclassified.
-   Entity recognition and topic classification depend on the configured
    extraction/classification implementation and may not be reliable for
    every video.
-   YouTube metadata, transcripts, and comments depend on video
    availability, API permissions, quotas, and platform restrictions.

## Security Notes

-   Never commit `.env`, API keys, tokens, or other credentials.
-   Keep secrets in backend environment variables, never in client-side
    code.
-   If an API key is accidentally published, revoke or rotate it in
    Google Cloud Console.
-   Avoid logging request headers, credentials, or secret configuration
    values.
-   Follow YouTube API terms and applicable privacy requirements when
    retrieving or analyzing content.

## Future Improvements

Potential extensions include:

-   More robust language identification for code-mixed Indian languages.
-   Expanded regional-language dictionaries and morphology rules.
-   Smoothed n-gram models and model evaluation metrics.
-   Improved multilingual sentiment analysis.
-   Configurable classification models and evaluation datasets.
-   Exportable reports and richer analysis visualizations.


