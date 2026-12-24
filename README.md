# TicketRouter — Intelligent Customer Support Ticket Routing

TicketRouter is an end-to-end machine learning application that
automatically classifies customer support tickets and routes them to the
appropriate support queue. It combines a FastText-inspired PyTorch text
classifier, a FastAPI backend, a React frontend, experiment tracking,
automated testing, and Docker-based deployment.

## Table of contents

- [Problem statement](#problem-statement)
- [Key features](#key-features)
- [System architecture](#system-architecture)
- [Machine learning architecture](#machine-learning-architecture)
- [Dataset](#dataset)
- [Model performance](#model-performance)
- [Backend architecture](#backend-architecture)
- [API endpoints](#api-endpoints)
- [Frontend](#frontend)
- [MLOps and deployment](#mlops-and-deployment)
- [Testing](#testing)
- [Installation and setup](#installation-and-setup)
- [Model release](#model-release)
- [Limitations and future
  improvements](#limitations-and-future-improvements)

## Problem statement

Organizations receive large numbers of customer support requests.
Manually reading and assigning each ticket is time-consuming and can
lead to incorrect routing and delayed responses.

TicketRouter predicts the most appropriate support category from the
ticket’s subject and description. It also supports a manual-review
workflow when the prediction confidence is below the configured
threshold.

## Key features

- Automatic classification into six support categories.
- Confidence-based ticket routing.
- Manual review for uncertain predictions.
- Customer ticket creation and retrieval.
- Support queue and reporting endpoints.
- Interactive React dashboard.
- FastAPI-based REST API.
- PyTorch FastText-inspired text classifier.
- MLflow experiment tracking.
- Automated backend and frontend validation.
- Docker image publishing and runtime verification.
- Versioned model artifacts.

## System architecture

``` mermaid
flowchart TD
    U[Customer / Support Agent]
    UI[React + Vite Frontend]
    API[FastAPI Backend]
    V[Input Validation]
    P[Ticket Predictor]
    F[Text Featurizer]
    M[FastText PyTorch Model]
    R{Confidence >= 0.60?}
    Q[Predicted Support Queue]
    H[Manual Review Queue]
    DB[(Ticket Storage)]
    REP[Reporting API]

    U --> UI
    UI -->|HTTP / JSON| API
    API --> V
    V --> P
    P --> F
    F --> M
    M -->|Label + Confidence| R
    R -->|Yes| Q
    R -->|No| H
    Q --> DB
    H --> DB
    DB --> REP
    REP --> UI
```

### Request flow

1.  A customer enters a subject, description, name, email and priority.
2.  The frontend sends the ticket to the FastAPI backend.
3.  FastAPI validates the request.
4.  The backend combines the subject and description.
5.  The featurizer converts the text into numerical feature IDs.
6.  The FastText model calculates class scores.
7.  The highest-scoring category is selected.
8.  The confidence threshold determines automatic routing or manual
    review.
9.  The ticket and routing information are stored.
10. The dashboard retrieves ticket and reporting information.

## Support categories

| Category              | Typical request                                   |
|-----------------------|---------------------------------------------------|
| Billing and Payments  | Refunds, duplicate charges and invoices           |
| Customer Service      | Account access and general customer assistance    |
| IT Support            | Wi-Fi, devices and network problems               |
| Product Support       | Product functionality and usage questions         |
| Returns and Exchanges | Damaged products and replacement requests         |
| Technical Support     | Application errors, crashes and software failures |

## Machine learning architecture

The deployed model is a **FastText-inspired neural classifier
implemented in PyTorch**. It is not the official Facebook fastText
binary. It uses word features and hashed word bigrams to represent
ticket text.

``` mermaid
flowchart LR
    A[Raw ticket text] --> B[Lowercase]
    B --> C[Regex tokenization]
    C --> D[Word vocabulary IDs]
    C --> E[Hashed word bigram IDs]
    D --> F[Combined feature IDs]
    E --> F
    F --> G[EmbeddingBag: mean pooling]
    G --> H[50-dimensional representation]
    H --> I[Linear classifier]
    I --> J[6 class logits]
    J --> K[Softmax]
    K --> L[Predicted class and confidence]
```

### Example

Input:

> My laptop cannot connect to WiFi.

Word tokens:

``` text
my, laptop, cannot, connect, to, wifi
```

Example word bigrams:

``` text
my laptop
laptop cannot
cannot connect
connect to
to wifi
```

The actual model receives integer feature IDs rather than the words
themselves.

### Model components

| Component           | Description                                    |
|---------------------|------------------------------------------------|
| Tokenization        | Lowercase text and extract alphanumeric tokens |
| Word vocabulary     | Maps known tokens to integer IDs               |
| Unknown token       | Uses a reserved unknown-token ID               |
| N-grams             | Word unigrams and bigrams                      |
| Hashing             | Uses CRC32 hashing for bigram features         |
| Hash buckets        | 200,000                                        |
| Embedding layer     | PyTorch `EmbeddingBag`                         |
| Pooling             | Mean pooling                                   |
| Embedding dimension | 50                                             |
| Classifier          | Fully connected linear layer                   |
| Output classes      | 6                                              |
| Loss function       | Weighted cross-entropy                         |
| Optimizer           | SGD                                            |
| Learning rate       | 0.5                                            |
| Batch size          | 32                                             |
| Training epochs     | 30                                             |
| Class weighting     | Enabled                                        |

### Mathematical representation

Given feature embeddings (e_1, e_2, …, e_n), mean pooling produces:

\[ h = \_{i=1}^{n}e_i \]

The classifier computes:

\[ z = Wh+b \]

Softmax converts the logits into class probabilities:

\[ p_i = \]

The predicted class is the class with the highest probability. These
probabilities are used as confidence scores, but are not necessarily
calibrated.

### Why class weighting?

The dataset contains fewer examples for some classes, especially Returns
and Exchanges. Class weighting increases the training loss contribution
of underrepresented classes so the model pays more attention to them.

## Dataset

The project uses customer ticket descriptions and category labels.

| Item                         |  Value |
|------------------------------|-------:|
| Total records                | 21,283 |
| Training and validation pool | 17,026 |
| Test records                 |  4,257 |
| Training records             | 13,620 |
| Validation records           |  3,406 |
| Number of classes            |      6 |
| Missing train/test text      |      0 |
| Unique descriptions          | 21,283 |

### Data preprocessing

- Check required text and label columns.
- Check missing values.
- Normalize text during feature extraction.
- Build the vocabulary from training data.
- Generate word bigram features.
- Convert labels into class indices.
- Use separate training, validation and test partitions.
- Apply class weights during training.

## Model performance

### FastText experiments

| Model                                  |   Accuracy |   Macro F1 |
|----------------------------------------|-----------:|-----------:|
| Baseline FastText                      |     55.53% |     0.5356 |
| Unweighted FastText, extended training |     60.47% |     0.5952 |
| Class-weighted FastText                | **60.93%** | **0.6036** |
| DistilBERT experiment                  |     63.24% |     0.6257 |

DistilBERT achieved higher experimental test performance, but the
production backend uses the FastText model. DistilBERT is not integrated
into the deployed inference service.

### Selected production model: class-weighted FastText

| Metric                   |  Value |
|--------------------------|-------:|
| Test accuracy            | 60.93% |
| Macro F1                 | 0.6036 |
| Weighted F1              | 0.6090 |
| Best validation epoch    |     29 |
| Best validation macro F1 | 0.6009 |

### Per-class performance

| Category              | F1 score |
|-----------------------|---------:|
| Billing and Payments  |   0.8276 |
| Customer Service      |   0.5288 |
| IT Support            |   0.5770 |
| Product Support       |   0.5521 |
| Returns and Exchanges |   0.4927 |
| Technical Support     |   0.6433 |

The main classification difficulty is distinguishing semantically
similar categories, such as Product Support and Technical Support.

## Backend architecture

The backend is implemented using FastAPI. It loads the model artifacts
during application startup and provides ticket-management and reporting
endpoints.

``` mermaid
flowchart TD
    A[HTTP Request] --> B[FastAPI]
    B --> C[Pydantic Request Validation]
    C --> D[Ticket Creation Service]
    D --> E[TicketPredictor]
    E --> F[Featurizer]
    F --> G[PyTorch Model]
    G --> H[Confidence Routing]
    H --> I[(Ticket Storage)]
    I --> J[JSON Response]
```

### Main backend responsibilities

- Validate incoming ticket data.
- Load the model, featurizer and configuration.
- Predict the support category.
- Calculate prediction confidence.
- Route low-confidence tickets to manual review.
- Create and retrieve tickets.
- Generate summary and queue reports.
- Expose health and OpenAPI endpoints.

### Example ticket request

``` json
{
  "subject": "Laptop WiFi issue",
  "description": "My laptop cannot connect to WiFi.",
  "customer_name": "Demo User",
  "customer_email": "demo@example.com",
  "priority": "Medium"
}
```

### API endpoints

| Method | Endpoint                   | Purpose                               |
|--------|----------------------------|---------------------------------------|
| GET    | `/health`                  | Application and model health          |
| POST   | `/api/tickets`             | Create and classify a ticket          |
| GET    | `/api/tickets`             | List tickets                          |
| GET    | `/api/tickets/{ticket_id}` | Retrieve a ticket                     |
| GET    | `/api/reports/summary`     | Ticket summary                        |
| GET    | `/api/reports/queues`      | Queue-level reporting                 |
| GET    | `/docs`                    | Interactive Swagger API documentation |
| GET    | `/openapi.json`            | OpenAPI schema                        |

### Confidence-based routing

``` text
Prediction confidence >= 0.60
    → Assign predicted support queue

Prediction confidence < 0.60
    → Assign Manual Review
```

The threshold is a routing policy, not proof that predictions above it
are correct.

## Frontend

The frontend is built with React and Vite and provides an interface for
interacting with the backend.

### Technology stack

- React
- Vite
- JavaScript
- CSS
- ESLint

### Frontend responsibilities

- Collect customer ticket information.
- Submit tickets to the backend.
- Display ticket and routing information.
- Retrieve ticket lists and individual tickets.
- Display reporting information.
- Validate and build frontend code during CI.

## MLOps and deployment

``` mermaid
flowchart TD
    D[Ticket Dataset] --> T[Training]
    T --> ML[MLflow Experiment Tracking]
    T --> A[Model Artifacts]
    A --> REL[Versioned Model Release]
    SRC[Source Code] --> GH[GitHub]
    GH --> CI[GitHub Actions CI]
    REL --> CI
    CI --> TEST[Backend and Frontend Tests]
    TEST --> DOCKER[Build Docker Image]
    DOCKER --> GHCR[GitHub Container Registry]
    GHCR --> RT[Runtime Verification]
    RT --> HEALTH[Health Check]
    RT --> PRED[Real Ticket Prediction]
```

### MLflow

MLflow records experiment information such as:

- Hyperparameters.
- Training runs.
- Validation metrics.
- Test metrics.
- Model configuration.
- Experiment identifiers.

The class-weighted FastText experiment is the selected production
candidate.

### Model artifact structure

The release ZIP contains the canonical filenames expected by the
backend:

``` text
ticketrouter-model-v1.zip
├── config.json
├── featurizer.json
└── model.pt
```

| File              | Purpose                                             |
|-------------------|-----------------------------------------------------|
| `config.json`     | Model parameters, labels and training configuration |
| `featurizer.json` | Vocabulary and text feature configuration           |
| `model.pt`        | Trained PyTorch model checkpoint                    |

### GitHub Actions

The CI pipeline performs:

1.  Backend dependency installation.
2.  Backend compilation and import validation.
3.  Backend unit and API tests.
4.  Frontend dependency installation.
5.  Frontend linting.
6.  Frontend production build.
7.  Model artifact retrieval.
8.  Docker image build.
9.  Container image publishing.

A separate runtime workflow verifies:

1.  Container image pull.
2.  Container startup.
3.  Health endpoint.
4.  OpenAPI schema.
5.  Real ticket creation and classification.

### Docker

The production application is packaged as a Docker image. Container
image repository names are lowercase.

Example image format:

``` text
ghcr.io/<github-owner>/<lowercase-repository>:<commit-sha>
```

Using a commit-specific tag makes it possible to identify the exact
source version used to build an image.

## Testing

The project includes backend feature/model tests and API tests, as well
as frontend lint and build validation.

The original project history verified 11 backend tests and successful
frontend lint/build. Its runtime workflow also successfully classified a
laptop Wi-Fi ticket as IT Support.

These results apply to the previously verified project version. The
newly created replacement repository must run its own CI and deployment
checks before equivalent status can be claimed.

### Example runtime verification

``` text
Input:
My laptop cannot connect to WiFi.

Expected category:
IT Support

Previously verified prediction:
IT Support
```

## Installation and setup

### Prerequisites

- Python
- Node.js and npm
- Git
- Docker, for container execution
- Access to the model release artifacts

### Clone the repository

``` bash
git clone https://github.com/thakurswetan200-dotcom/Ticketcounter-fasttext-new.git
cd Ticketcounter-fasttext-new
```

### Backend setup

Create and activate a virtual environment:

``` bash
python -m venv .venv
```

Linux/macOS:

``` bash
source .venv/bin/activate
```

Windows PowerShell:

``` powershell
.venv\Scripts\Activate.ps1
```

Install the backend dependencies:

``` bash
pip install -r requirements-serve.txt
```

Place the verified model files in the directory expected by the backend
before starting the application.

Start the backend:

``` bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Open:

``` text
http://localhost:8000/docs
```

### Frontend setup

Open another terminal:

``` bash
cd frontend
npm install
npm run dev
```

Vite normally starts on:

``` text
http://localhost:5173
```

Configure the frontend to communicate with the backend at the
appropriate API URL.

### Backend tests

``` bash
python -m pytest -q
```

### Frontend validation

``` bash
cd frontend
npm run lint
npm run build
```

## Model release

Release name:

``` text
model-v1.0.0
```

Artifact:

``` text
ticketrouter-model-v1.zip
```

Verified SHA-256 checksum from the original release:

``` text
f7fd440bbf202740d63590bd39fcc181c45751586371bd39b7b8270db87958e1
```

The replacement repository needs its own release publication and
checksum verification before its release link is advertised.

## Technology stack

| Layer                    | Technology                   |
|--------------------------|------------------------------|
| Language                 | Python, JavaScript           |
| Machine learning         | PyTorch                      |
| Text model               | FastText-inspired classifier |
| Experimental transformer | DistilBERT                   |
| Backend                  | FastAPI                      |
| Frontend                 | React, Vite                  |
| Experiment tracking      | MLflow                       |
| Version control          | Git, GitHub                  |
| CI/CD                    | GitHub Actions               |
| Containerization         | Docker                       |
| Container registry       | GHCR                         |
| Development environment  | Google Colab                 |

## Limitations and future improvements

- Improve accuracy for overlapping support categories.
- Calibrate prediction confidence.
- Expand and balance training data.
- Evaluate spelling-error robustness.
- Compare FastText with transformer-based models under consistent
  conditions.
- Add monitoring for production data drift.
- Track inference latency and queue-specific errors.
- Evaluate the manual-review threshold on held-out data.
- Add production deployment verification to the replacement repository.
- Maintain clear attribution and comply with applicable source-code and
  dataset licenses.

## Project scope

TicketRouter demonstrates the integration of machine learning, backend
engineering, frontend development and MLOps into a customer support
automation system. Its current production candidate prioritizes a
lightweight inference architecture and confidence-based manual
escalation.

------------------------------------------------------------------------
