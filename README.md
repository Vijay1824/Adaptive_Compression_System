# Adaptive Compression System

Adaptive Compression System is a full-stack project that analyzes text files, extracts statistical features, recommends the best compression algorithm using an ML model, benchmarks multiple algorithms, and supports round-trip compression/decompression.

It includes:
- A FastAPI backend for file analysis, algorithm benchmarking, ML recommendation, and training endpoints.
- A Next.js frontend for uploading files, viewing metrics, compressing/decompressing data, and retraining the model.

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
- [Run Commands](#run-commands)
- [Model Training Workflow](#model-training-workflow)
- [Testing and Quality Checks](#testing-and-quality-checks)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)

## Project Overview

The system evaluates uploaded text by computing features such as entropy, repetition score, token statistics, and character ratios. It then:
1. Predicts a recommended compression algorithm (ML model with heuristic fallback).
2. Benchmarks all supported algorithms.
3. Returns compression metrics and the best-performing algorithm.
4. Allows generating compression artifacts and restoring original text via decompression.

Supported algorithms:
- `rle`
- `huffman`
- `lzw`
- `lz78`
- `shannon_fano`

## Key Features

- Upload and analyze `text/plain` and `text/csv` files.
- Extract rich text statistics for recommendation.
- Compare algorithm performance side by side.
- Compress text and return a reusable compression artifact.
- Decompress artifacts back to original text.
- View ML training metrics in the frontend training dashboard.
- Retrain the recommendation model from API/UI.
- Handles large files by analyzing the first 300,000 characters for responsiveness.

## Tech Stack

### Backend
- Python
- FastAPI
- Uvicorn
- scikit-learn
- pandas / numpy
- joblib
- pytest

### Frontend
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- ESLint

## Project Structure

```text
adaptive-compression-system/
  backend/
    app/
      api/routes/          # upload, compression, training routes
      compression/         # compression algorithm implementations
      ml/                  # predictor, trainer, metrics
      schemas/             # request/response contracts
      services/            # file, feature, compression, codec helpers
      utils/               # entropy/stats utilities
    training_data/         # generated/synthetic datasets
    requirements.txt
  frontend/
    app/                   # pages (main + training)
    components/            # UI modules
    services/api.ts        # backend API client
    types/                 # TypeScript interfaces
```

## API Endpoints

Base URL (local): `http://127.0.0.1:8000`

- `GET /`  
  Service metadata.
- `GET /health`  
  Basic health check.
- `GET /algorithms`  
  Returns supported algorithms and notes.
- `POST /upload`  
  Upload text/csv file and receive features, recommendation, confidence, benchmark results.
- `POST /compress`  
  Compress raw text with a chosen algorithm.
- `POST /decompress`  
  Decompress a previously returned compression artifact payload.
- `GET /training/metrics`  
  Return training metrics and analytics.
- `POST /training/retrain`  
  Retrain the model and reload it.

## Getting Started

## Prerequisites

- Python 3.10+
- Node.js 18+
- npm 9+

## 1) Clone Repository

```bash
git clone <your-repo-url>
cd adaptive-compression-system
```

## 2) Backend Setup

### Windows PowerShell

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### macOS/Linux

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend docs (Swagger):
- `http://127.0.0.1:8000/docs`

## 3) Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Optional environment variable:

```bash
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Frontend app:
- `http://localhost:3000`

## Run Commands

### Backend

```bash
# from backend/
uvicorn app.main:app --reload
```

### Frontend

```bash
# from frontend/
npm run dev      # development
npm run build    # production build
npm run start    # run built app
npm run lint     # lint checks
```

## Model Training Workflow

You can retrain in two ways:

1. From frontend: open `/training` page and click **Retrain Model**.
2. From API:

```bash
curl -X POST http://127.0.0.1:8000/training/retrain
```

Or directly from backend code:

```bash
# from backend/
python -m app.ml.trainer
```

Training outputs:
- Model file: `backend/app/ml/compression_model.pkl`
- Metrics file: `backend/app/ml/training_metrics.json`

Dataset expected by trainer:
- `backend/training_data/generated_dataset.csv`

## Testing and Quality Checks

### Backend tests

```bash
# from backend/
pytest
```

### Frontend quality checks

```bash
# from frontend/
npm run lint
npm run build
```

## Troubleshooting

- Backend does not start: verify virtual environment is active and dependencies are installed.
- CORS/frontend API errors: ensure backend is running on `127.0.0.1:8000` or set `NEXT_PUBLIC_API_URL` correctly.
- Upload rejected: only `text/plain` and `text/csv` are accepted.
- Empty or very large files: empty files are rejected; large files are truncated to first 300,000 characters for analysis.
- Missing model file: system falls back to heuristic recommendation until model is retrained.

## Future Improvements

- Add automated tests for route-level and integration scenarios.
- Add Docker setup for one-command local startup.
- Add CI pipeline for lint/test/build.
- Add support for more file formats and larger-scale dataset management.
