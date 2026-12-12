# Tariff-ArthaDrishti

> **Smarter Tariff Decisions for a Balanced India**  
> *An Agentic AI-Powered Economic Intelligence and Import Tariff Decision Support System*

[![Track](https://img.shields.io/badge/Track-Agentic%20AI%20%C3%97%20TrueFoundry-4f46e5)]()
[![Domain](https://img.shields.io/badge/Domain-AI%20%E2%80%A2%20AgriTech%20%E2%80%A2%20GovTech-0ea5e9)]()
[![Event](https://img.shields.io/badge/Code%20Relay%205.0-IIT%20Bhubaneswar-7c3aed)]()

> *"Simulating the impact of import tariff policies before they affect farmers, consumers, and the Indian economy."*

---

## Problem Statement

**One tariff lever. Five competing objectives. No safe single answer.**

India meets **56.25%** of its edible-oil demand through imports (**15.66 MT** imported in 2023–24, with only **44%** met by domestic production). Because palm oil (primarily from Indonesia and Malaysia) is the largest imported edible oil, global price swings, currency moves, and export restrictions transmit directly into Indian markets:

- **Lower Tariff:** Brings cheaper cooking oil to consumers, but puts downward price pressure on domestic oilseed farmers.
- **Higher Tariff:** Protects domestic producers and MSP signals, but raises household cooking-oil expenditure and food inflation.

**Tariff-ArthaDrishti** acts as a virtual cabinet of AI experts grounded in deterministic economic calculations so policymakers can test counterfactual tariff scenarios, inspect trade-offs, stress-test shocks, and record human-approved decisions before issuing policy.

---

## Core Workflow: Connect → Simulate → Debate → Decide

1. **Connect:** Loads verified statutory tariff schedules, global CIF prices, import volumes, mandi/MSP benchmarks, retail oil prices, and FX indicators with explicit freshness timestamps and cached fallbacks.
2. **Simulate:** Runs a **6-module deterministic economic engine** to compute statutory duties, landed costs, farmer segment incomes, household CPI/expenditure impacts, trade concentration (HHI), and alternative policy packages.
3. **Debate:** Five specialised policy agents analyse the same deterministic output, challenge assumptions, surface conflicts, and preserve minority dissent through a bounded **Central Policy Orchestrator**.
4. **Decide:** Presents evidence-backed policy recommendations, minority opinions, and Black Swan stress-test results for **Human-in-the-Loop** approval and audit-trail logging.

---

## Five Specialised Policy Agents

| Agent | Mandate | Key Focus Areas |
| :--- | :--- | :--- |
| **Farmer Agent** | Protect oilseed farmer welfare | MSP realization, mandi prices, farm-size income segments, domestic crop protection |
| **Consumer Agent** | Protect household affordability | Retail ₹/L pass-through, CPI contribution (bps), BPL/rural/urban spend impact |
| **Trade Agent** | Guard supply & trade security | Import volumes, global CIF sensitivity, landed cost, supplier HHI concentration, crude–refined gap |
| **Economic Agent** | Guard macroeconomic stability | Import bill (USD/INR), customs revenue, net fiscal impact after PDS/production support |
| **Self-Reliance Agent** | Build long-term resilience | Import dependence reduction, domestic production share, Atmanirbhar oilseed trajectory |

Coordinated by the **Central Orchestrator**, which compares findings, forces cross-agent challenges, and preserves minority opinions instead of averaging away dissent.

---

## Key Features Implemented

- **Officer Authentication (`AuthPage`):** Glassmorphic Log In / Sign Up screen with local session persistence and quick demo officer access.
- **Policy Workspace:** Interactive tariff delta controls (`-25pp` to `+25pp`), commodity & origin selection, statutory duty breakdown (`BCD + AIDC + SWS`), India trade constellation map, and instant KPI readouts.
- **6-Module Deterministic Economic Engine:**
  1. Statutory Tariff Calculator
  2. Landed Cost Simulator
  3. Farmer Impact Engine (Marginal, Small, Medium, Large landholders)
  4. Consumer Impact Engine (BPL/Antyodaya, Rural, Urban Middle, Urban High)
  5. Trade & Macro Analysis Engine (HHI, forex, fiscal balance)
  6. Scenario & Policy Alternative Comparison Engine (tariff + targeted PDS subsidy + domestic support)
- **Multi-Agent Debate Room:** Structured 6-stage bounded debate with minority opinion preservation and optional live **Gemini (`@google/genai`)** qualitative synthesis grounded strictly in deterministic outputs.
- **Black Swan Stress Testing:** Simulate monsoon failure, supplier export bans, global CIF price spikes, INR depreciation, and shipping disruptions, with one-click mitigation loading.
- **Evidence Provenance & Audit Trail:** Honest data classification badges, cached snapshot freshness indicators, and Human-in-the-Loop approval/rejection modal logging to a filterable audit trail.
- **Modular Integration Status:** Server-side adapter status endpoint (`/api/integrations/status`) exposing contracts for Gemini, TrueFoundry AI Gateway, MCP Gateway, TrueForge workflows, and a Python/FastAPI backend.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Recharts, Lucide React
- **Backend / API Server:** Node.js, Express (`server.ts`), `tsx`
- **AI Synthesis:** Google GenAI SDK (`@google/genai`) via server-side `/api/agents/synthesize` with deterministic fallback
- **Target Production / Architecture Stack:** Python + FastAPI, LangGraph, Pandas / NumPy / Scikit-learn / SHAP, PostgreSQL, TrueFoundry AI Gateway, MCP Gateway & TrueForge (adapter contracts integrated in `server.ts` and `SettingsView`)

---

## Project Structure

```text
tariff-arthadrishti/
├── public/                     # Static public assets
├── src/
│   ├── components/
│   │   ├── AuthPage.tsx                # Login & Sign Up page
│   │   ├── PolicyWorkspaceView.tsx     # Main tariff control centre & KPIs
│   │   ├── EconomicInsightsView.tsx    # Farmer & household microsimulation charts
│   │   ├── AgentDebateView.tsx         # Multi-agent debate & minority opinion view
│   │   ├── PolicyExplorerView.tsx      # Policy packages & saved scenario benchmarking
│   │   ├── BlackSwanView.tsx           # Shock & tail-risk stress testing
│   │   ├── EvidenceAuditSettingsViews.tsx # Provenance, Audit Trail & Gateway status
│   │   ├── ApprovalModal.tsx           # Human-in-the-Loop policy sign-off modal
│   │   ├── AgentDetailModal.tsx        # Deep-dive agent inspection modal
│   │   ├── Sidebar.tsx & TopBar.tsx    # Navigation shell & profile/sign-out controls
│   │   └── VisualMotifs.tsx            # Brand logo, India Gate wireframe & trade map
│   ├── engine/
│   │   ├── economicEngine.ts           # 6 deterministic economic calculation modules
│   │   ├── agentOrchestrator.ts        # 5-agent analysis & bounded debate builder
│   │   ├── referenceData.ts            # Verified CBIC/CACP baseline commodity schedules
│   │   └── types.ts                    # Shared TypeScript domain models
│   ├── App.tsx                 # Application state, auth gating & view routing
│   ├── index.css               # Theme tokens & glassmorphic UI styles
│   └── main.tsx                # React entry point
├── server.ts                   # Express server + Vite middleware + Gemini proxy API
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Running Locally

### Prerequisites
- **Node.js** (v20+ recommended)

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```
*(Use `--legacy-peer-deps` to resolve the optional `esbuild` peer dependency conflict with `vite@8`, or run `bun install` if using Bun.)*

### 2. Configure Environment Variables (Optional)
Create a `.env.local` file in the project root (see `.env.example`):
```env
GEMINI_API_KEY="your_gemini_api_key"
```
> **Note:** `GEMINI_API_KEY` is optional. Without it, the platform runs completely using the deterministic economic engine and deterministic multi-agent debate fallback.

### 3. Start the Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

### Demo Officer Credentials
On the **Sign In** screen, you can register a new officer account or sign in immediately with the built-in demo account:
- **Email:** `analyst@commerce.gov.in`
- **Password:** `artha2026`
- Or click **Quick Demo Sign-In**.

---

## Deploying to Render

1. Push this repository to GitHub (excluding `node_modules/`, `dist/`, and `.env*`).
2. In **Render Dashboard**, create **New + → Web Service** and connect your repository.
3. Configure:
   - **Runtime:** `Node`
   - **Build Command:** `npm install --legacy-peer-deps && npm run build`
   - **Start Command:** `npx tsx server.ts`
4. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = `your_gemini_api_key` *(optional)*
5. Click **Deploy Web Service**.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express + Vite development server on port `3000` |
| `npm run build` | Build production frontend bundle into `dist/` |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run preview` | Preview the built Vite bundle |

---
