import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { FullEconomicSimulation } from './src/engine/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/integrations/status', (_req, res) => {
  const hasGeminiKey = Boolean(
    process.env.GEMINI_API_KEY?.trim() &&
      process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
  );
  const hasTrueFoundry = Boolean(process.env.TRUEFOUNDRY_API_KEY?.trim());
  const hasFastApi = Boolean(process.env.FASTAPI_BACKEND_URL?.trim());

  res.json({
    gemini: {
      configured: hasGeminiKey,
      model: 'gemini-4-hydrogen',
      mode: hasGeminiKey ? 'Live Server-Side SDK' : 'Deterministic Fallback (API key not configured)',
    },
    truefoundryGateway: {
      configured: hasTrueFoundry,
      mode: hasTrueFoundry ? 'Connected' : 'Mock Integration Adapter (Credentials Not Provisioned)',
      contractEndpoint: process.env.TRUEFOUNDRY_GATEWAY_URL || 'https://<tenant>.truefoundry.cloud/api/llm/v1',
    },
    mcpGateway: {
      configured: false,
      mode: 'Mock Integration Adapter (Tool Schema Ready)',
      toolsRegistered: [
        'statutory_tariff_lookup',
        'landed_cost_simulator',
        'farmer_impact_engine',
        'consumer_cpi_engine',
        'trade_hhi_analyzer',
      ],
    },
    trueForgeWorkflow: {
      configured: false,
      mode: 'Orchestration Contract Ready (Local Deterministic Graph Active)',
    },
    pythonFastApiBackend: {
      configured: hasFastApi,
      mode: hasFastApi ? 'Connected' : 'Prototype TypeScript Engine (FastAPI/Pandas Contract Ready)',
      targetUrl: process.env.FASTAPI_BACKEND_URL || 'http://localhost:8000/api/v1/simulate',
    },
  });
});

app.post('/api/agents/synthesize', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets to enable live Gemini qualitative synthesis. Deterministic multi-agent analysis remains fully active.',
    });
    return;
  }

  const simulation = req.body?.simulation as FullEconomicSimulation | undefined;
  if (!simulation || !simulation.scenario || !simulation.statutory) {
    res.status(400).json({ error: 'Missing deterministic simulation payload.' });
    return;
  }

  if (!simulation.statutory.available) {
    res.status(400).json({
      error:
        'Cannot run qualitative synthesis on an unverified commodity with unavailable statutory tariff data.',
    });
    return;
  }

  const deterministicBrief = {
    commodity: simulation.commodity.commodityName,
    hsCode: simulation.statutory.hsCode,
    originCountry: simulation.scenario.originCountry,
    simulationPeriod: simulation.scenario.simulationPeriod,
    statutoryDutyPct: simulation.statutory.effectiveStatutoryPct,
    proposedDutyPct: simulation.statutory.proposedEffectivePct,
    tariffDeltaPp: simulation.statutory.deltaPercentagePoints,
    cifUsdPerMt: simulation.scenario.globalCifUsdPerMt,
    fxInrPerUsd: simulation.scenario.fxInrPerUsd,
    landedCostBaselineInrL: simulation.landedCost.baselineLandedInrPerLitre,
    landedCostProposedInrL: simulation.landedCost.proposedLandedInrPerLitre,
    landedCostDeltaPct: simulation.landedCost.landedCostDeltaPct,
    importBillBaselineUsdM: simulation.landedCost.baselineImportBillUsdM,
    importBillProposedUsdM: simulation.landedCost.proposedImportBillUsdM,
    importBillDeltaPct: simulation.landedCost.importBillDeltaPct,
    farmerLinkedCrop: simulation.farmer.linkedCrop,
    farmerMspInrQtl: simulation.farmer.mspInrPerQuintal,
    farmerProjectedMandiInrQtl: simulation.farmer.projectedMandiInrPerQuintal,
    farmerIncomeDeltaPct: simulation.farmer.farmerIncomeDeltaPct,
    consumerRetailBaselineInrL: simulation.consumer.baselineRetailInrPerLitre,
    consumerRetailProjectedInrL: simulation.consumer.projectedRetailInrPerLitre,
    consumerRetailDeltaPct: simulation.consumer.retailPriceDeltaPct,
    cpiContributionBps: simulation.consumer.cpiContributionBps,
    bplMonthlySpendDeltaInr: simulation.consumer.segments[0]?.monthlySpendDeltaInr ?? 0,
    supplierHhiScore: simulation.tradeMacro.supplierHhiScore,
    originSharePct: simulation.tradeMacro.originSharePct,
    netFiscalImpactInrCr: simulation.tradeMacro.netFiscalImpactInrCr,
    selfRelianceBaselinePct: simulation.tradeMacro.selfRelianceRatioBaselinePct,
    selfRelianceProjectedPct: simulation.tradeMacro.selfRelianceRatioProjectedPct,
    targetedPdsSubsidyCr: simulation.scenario.targetedPdsSubsidyCr ?? 0,
    domesticSupportCr: simulation.scenario.domesticProductionSupportCr ?? 0,
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Synthesize a crisp, rigorous Indian tariff policy debate among five specialised economic policy agents (Farmer Agent, Consumer Agent, Trade Agent, Economic Agent, Self-Reliance Agent) strictly using ONLY the deterministic economic figures provided below. NEVER invent, alter, or extrapolate new economic statistics, notifications, or probabilities.\n\nDeterministic Simulation Output:\n${JSON.stringify(deterministicBrief, null, 2)}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are the Central Policy Orchestrator of Tariff-ArthaDrishti, an economic intelligence platform for India. Produce concise, institutional-grade qualitative reasoning grounded exclusively in the supplied deterministic metrics. Preserve genuine policy trade-offs and minority dissent. Never fabricate numbers, citations, or probabilities. Keep each agent statement to 2 concise sentences.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            agentArguments: {
              type: Type.OBJECT,
              properties: {
                farmer: { type: Type.STRING },
                consumer: { type: Type.STRING },
                trade: { type: Type.STRING },
                economic: { type: Type.STRING },
                selfReliance: { type: Type.STRING },
              },
              required: ['farmer', 'consumer', 'trade', 'economic', 'selfReliance'],
            },
            counterarguments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  statement: { type: Type.STRING },
                },
                required: ['speaker', 'statement'],
              },
            },
            minorityOpinionSummary: { type: Type.STRING },
            minorityRiskIfIgnored: { type: Type.STRING },
            executiveSynthesis: { type: Type.STRING },
            conditionsForSuccess: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'agentArguments',
            'counterarguments',
            'minorityOpinionSummary',
            'minorityRiskIfIgnored',
            'executiveSynthesis',
            'conditionsForSuccess',
          ],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);

    res.json({
      model: 'gemini-4-hydrogen',
      synthesizedAt: new Date().toISOString(),
      data: parsed,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown Gemini API error';
    console.error('Gemini synthesis error:', message);
    res.status(502).json({
      error: `Gemini qualitative synthesis failed: ${message}. Deterministic multi-agent analysis remains available.`,
    });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tariff-ArthaDrishti server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
