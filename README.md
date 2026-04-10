# Digital Twin — Eben's Personal Assistant

An AI-powered digital twin for a personal website. Visitors can chat with a conversational assistant that responds as you, powered by Amazon Bedrock and grounded in your resume, notes, and personal context.

## Overview

The project consists of three parts:

- **Backend** — A FastAPI application that handles chat sessions, builds a rich system prompt from personal documents, and calls the Amazon Bedrock Converse API to generate responses.
- **Frontend** — A Next.js static site with a chat UI that sends messages to the backend API.
- **Infrastructure** — Terraform configuration that provisions the full AWS stack: Lambda, API Gateway, S3, CloudFront, and optional custom domain via Route53 and ACM.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.12, FastAPI, Uvicorn, boto3, Mangum |
| AI Model | Amazon Bedrock (Converse API) — default `eu.amazon.nova-lite-v1:0` |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Storage | S3 (conversation history in production), local JSON files (development) |
| Infrastructure | AWS Lambda, API Gateway HTTP API, CloudFront, S3, Terraform |
| Package Manager | `uv` (Python), `npm` (frontend) |

## Project Structure

```
twin/
├── backend/
│   ├── server.py           # FastAPI app — chat endpoint, session memory, Bedrock calls
│   ├── lambda_handler.py   # Mangum adapter for AWS Lambda
│   ├── context.py          # Builds the system prompt for the digital twin persona
│   ├── resources.py        # Loads resume, summary, style, and facts into context
│   ├── deploy.py           # Builds the Lambda deployment zip via Docker
│   └── data/
│       ├── resume.pdf      # Your resume (parsed into the system prompt)
│       ├── summary.txt     # Short bio / summary text
│       ├── style.txt       # Writing style and tone guidance
│       └── facts.json      # Structured facts about you
├── frontend/
│   ├── components/twin.tsx # Chat UI component
│   └── app/                # Next.js app directory
├── scripts/
│   ├── deploy.sh           # Full deploy: Lambda → Terraform → Frontend → S3
│   └── destroy.sh          # Tear down all infrastructure
├── terraform/
│   ├── main.tf             # S3, Lambda, API Gateway, CloudFront, optional DNS
│   ├── variables.tf
│   ├── outputs.tf
│   ├── terraform.tfvars    # Dev defaults
│   └── prod.tfvars         # Production overrides
├── memory/                 # Local conversation history
```

## Local Development

### Prerequisites

- Python 3.12+ and [`uv`](https://github.com/astral-sh/uv)
- Node.js 18+ and npm
- AWS credentials configured with access to Amazon Bedrock

### Backend

1. Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

2. Install dependencies and start the API server:

```bash
uv sync
uv run uvicorn backend.server:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `CORS_ORIGINS` | Comma-separated list of allowed origins | `http://localhost:3000` |
| `DEFAULT_AWS_REGION` | AWS region for Bedrock | `eu-central-1` |
| `BEDROCK_MODEL_ID` | Bedrock model ID | `eu.amazon.nova-2-lite-v1:0` |
| `USE_S3` | Use S3 for conversation storage | `false` |
| `S3_BUCKET` | S3 bucket name for conversation history | — |
| `MEMORY_DIR` | Local directory for conversation history | `../memory` |

**Frontend:**

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Health check / welcome |
| `GET` | `/health` | Health status |
| `POST` | `/chat` | Send a message; returns AI response |
| `GET` | `/conversation/{session_id}` | Retrieve conversation history for a session |

## Deployment

The `scripts/deploy.sh` script handles the full production deployment:

1. Builds the Lambda deployment zip (`backend/deploy.py` via Docker for Lambda-compatible wheels).
2. Runs `terraform apply` with the appropriate `.tfvars` file.
3. Writes `frontend/.env.production` with the API Gateway URL output from Terraform.
4. Builds the Next.js static site (`npm run build`).
5. Syncs the `out/` directory to the S3 frontend bucket.

```bash
# Deploy to production
./scripts/deploy.sh prod

# Deploy to dev
./scripts/deploy.sh
```

To tear down all infrastructure:

```bash
./scripts/destroy.sh prod
```

## Infrastructure

Terraform provisions the following AWS resources:

- **S3 (memory)** — Private bucket for per-session conversation history.
- **S3 (frontend)** — Static website hosting for the Next.js build.
- **Lambda** — Python 3.12 function running the FastAPI app via Mangum.
- **API Gateway HTTP API** — Routes `GET /`, `POST /chat`, and `GET /health` to Lambda.
- **CloudFront** — CDN for the frontend; maps 404s to `index.html` for SPA routing.

Terraform workspaces are used to separate `dev` and `prod` environments.

## Personalising the Twin

Update the files in `backend/data/` to reflect your own information:

- **`resume.pdf`** — Your CV; text is extracted automatically via pypdf.
- **`summary.txt`** — A short paragraph describing who you are.
- **`style.txt`** — Notes on your communication style and tone.
- **`facts.json`** — Structured key facts (skills, hobbies, contact info, etc.).

The system prompt is assembled in `backend/context.py` from these sources.
