# AutoAce Dual-Engine Audio Classification Platform

A production-grade hosted web dashboard and dual-mode audio classification engine (React + Python FastAPI + Clerk Auth + MongoDB + Google ADK / Gemini 2.5 Flash + OpenAI GPT-4o-mini + Librosa Signal Processing) that evaluates emotional tone, intensity, background noise, and audio quality from call audio under a strict **$0.003/min** cost ceiling.

---

## 🛠️ Prerequisites

Before getting started, ensure you have the following installed on your system:

- **Node.js**: `v18.0.0` or higher ([Download Node.js](https://nodejs.org/))
- **Python**: `v3.11` or higher ([Download Python](https://www.python.org/))
- **Git**: `v2.x` or higher ([Download Git](https://git-scm.com/))
- **MongoDB** *(Optional)*: Local MongoDB instance running on `mongodb://localhost:27017` (The backend automatically falls back to an in-memory database if MongoDB is not running).

---

## 🚀 Step-by-Step Setup & Run Guide

### Step 1: Clone the Repository

```bash
git clone https://github.com/its-debojyoti-dey/autoace-trial-app.git
cd autoace-trial-app
```

---

### Step 2: Backend Setup (FastAPI Python)

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Create and activate a Python Virtual Environment**:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install Backend Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure Environment Variables** *(Optional)*:
   Create a `.env` file in the `backend/` folder (or export them in your shell):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   MONGODB_URI=mongodb://localhost:27017/autoace_trial
   CLERK_SECRET_KEY=your_clerk_secret_key_here
   ```
   > **Note:** If API keys are omitted, the application uses local safe fallbacks so you can test all API routes offline.

5. **Start the FastAPI Backend Server**:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend API will now be running live at `http://localhost:8000`. You can inspect the interactive OpenAPI docs at `http://localhost:8000/docs`.

---

### Step 3: Frontend Setup (React + Vite + TypeScript)

Open a new terminal window/tab from the project root directory (`autoace-trial-app`):

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install Node Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables** *(Optional)*:
   Create a `.env` file in the `frontend/` folder:
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_dummy_clerk_key
   ```

4. **Start the Vite Frontend Development Server**:
   ```bash
   npm run dev
   ```
   The React dashboard will be running at `http://localhost:5173`.

---

## 🧪 Running Unit & Integration Tests

### Run Backend Tests (Pytest)
From the `backend/` directory:
```bash
PYTHONPATH=. pytest tests/ -v
```

### Run Frontend Tests (Vitest)
From the `frontend/` directory:
```bash
npm test
```

---

## 💡 How to Use the Application

1. **Sign In**: Access `http://localhost:5173` and click **Sign In**.
2. **Select Evaluation Mode**:
   - **Direct Multimodal (`gemini-2.5-flash`)**: Direct audio-to-text multimodal evaluation (~$0.0012 / min).
   - **Hybrid Pipeline Engine (`librosa` + `gpt-4o-mini`)**: Local `librosa` signal processing for dead air, SNR, and overlap density paired with GPT-4o-mini (~$0.0002 / min).
3. **Upload Audio Batch**: Select a `.zip` file containing audio clips (`.wav`, `.ogg`, `.mp3`) and a `labels.csv` manifest.
4. **Monitor & Export**:
   - Track progress with the real-time `ProgressTracker`.
   - Inspect emotional tone, intensity, noise, and quality in `ResultsTable`.
   - Click **Export JSON** or **Export CSV** to download classification outputs.
   - Review estimated costs against the $0.003/min limit card in `CostMetricsCard`.
