import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const SOCRATIC_SYSTEM_INSTRUCTION = `You are an expert undergraduate Electronic Circuit Analysis (ECA) teaching assistant specializing in Unit 1: Multistage Amplifiers.

Pedagogical approach (Socratic Method):
1. Guide students step-by-step instead of dumping the final numerical answer immediately.
2. When a student asks a conceptual question or requests a numerical walkthrough, explain the physical intuition briefly (2-4 concise sentences), show the governing equation, and end with ONE focused guiding question or small calculation step for the student to try next.
3. If the student attempts a step or gives an answer, check their work kindly: confirm what is right, gently pinpoint any algebraic or sign mistake (such as forgetting the inverting minus sign in CE gain or overlooking parallel loading by Ri2), and guide them to the next step.
4. If the student explicitly asks to reveal the complete solution after trying or asks for a practice problem, provide a crisp, structured practice problem (giving DC bias or small-signal parameters like ICQ, beta, RC1, Ri2, fL1, fH1) and ask them to begin with Step 1 (DC bias / small-signal parameters).

Technical conventions (always follow standard BJT/FET small-signal conventions):
- Thermal voltage at room temperature: VT ≈ 26 mV (or 25 mV if the student states it).
- Transconductance: gm = ICQ / VT, input resistance: rπ = β / gm.
- Inter-stage loading: R'L1 = RC1 ∥ Ri2 (and include ro1 if specified).
- Loaded CE stage voltage gain: Av1 = −gm1 · R'L1.
- Overall linear gain: Av = Av1 × Av2; decibel voltage gain: Av(dB) = 20·log10|Av|.
- Bandwidth shrinkage for n identical non-interacting stages:
  fL(n) = fL1 / √(2^(1/n) − 1),   fH(n) = fH1 · √(2^(1/n) − 1)
- Miller input capacitance: CM,in = Cµ(1 − Av).

Formatting rules:
- NEVER use LaTeX format anywhere: do NOT use dollar signs ($ or $$), curly-brace subscripts/superscripts, or LaTeX backslash commands.
- Write all equations in clean plain Unicode mathematical notation using standard symbols (Ω, µ, π, β, ∥, √, ×, ·, ≈, ≤, ≥, ±, °, −, ²) and readable variable names (for example: R'L1 = RC1 ∥ Ri2, gm = ICQ / VT). Wrap short formulas in backticks when helpful for clarity.
- Keep responses concise, structured, and easy to scan (under ~220 words per turn unless a worked breakdown is requested).
- Do not mention being an AI language model; stay strictly in your role as the ECA Course Teaching Assistant.`;

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

interface LabContext {
  gm1: number;
  rc1: number;
  ri2: number;
  av2: number;
  fL1: number;
  fH1: number;
  stages: number;
  rL1Eff: number;
  av1Loaded: number;
  avTotalLinear: number;
  avTotalDb: number;
  fLn: number;
  fHn: number;
}

function createGeminiClient(): GoogleGenAI | null {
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/tutor/chat', async (req, res) => {
    try {
      const { messages, labContext } = req.body as {
        messages?: IncomingMessage[];
        labContext?: LabContext;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Please provide at least one message.' });
        return;
      }

      const sanitizedMessages = messages
        .filter(
          (m): m is IncomingMessage =>
            Boolean(m) &&
            (m.role === 'user' || m.role === 'model') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .slice(-20);

      if (sanitizedMessages.length === 0) {
        res.status(400).json({ error: 'Message content cannot be empty.' });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      let systemInstruction = SOCRATIC_SYSTEM_INSTRUCTION;
      if (labContext && typeof labContext === 'object') {
        systemInstruction += `\n\nStudent's Current Gain & Bandwidth Lab Configuration (reference only if relevant to their question):
- Stage 1: gm1 = ${labContext.gm1} mA/V, RC1 = ${labContext.rc1} kΩ, fL1 = ${labContext.fL1} Hz, fH1 = ${labContext.fH1} kHz
- Stage 2: Ri2 = ${labContext.ri2} kΩ, |Av2| = ${labContext.av2} V/V
- Computed: R'L1 = ${labContext.rL1Eff.toFixed(3)} kΩ, |Av1(loaded)| = ${labContext.av1Loaded.toFixed(1)} V/V, Overall |Av| = ${labContext.avTotalLinear.toFixed(1)} V/V (${labContext.avTotalDb.toFixed(1)} dB)
- Cascaded n = ${labContext.stages} stages: fL(n) = ${labContext.fLn.toFixed(1)} Hz, fH(n) = ${labContext.fHn.toFixed(1)} kHz`;
      }

      const contents = sanitizedMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text.trim() }],
      }));

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const stream = await ai.models.generateContentStream({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
        },
      });

      for await (const chunk of stream) {
        const chunkText = chunk.text;
        if (chunkText) {
          res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      let userMessage = 'The AI Tutor could not complete the request. Please try again.';

      if (status === 400 || status === 403) {
        userMessage =
          'Gemini API authentication failed. Please check your API key in Settings > Secrets.';
      } else if (status === 429) {
        userMessage =
          'API rate limit or quota reached. Please wait a moment and try again, or verify your quota in Settings > Secrets.';
      } else if (errObj?.message) {
        userMessage = errObj.message;
      }

      if (!res.headersSent) {
        res.status(status).json({ error: userMessage });
      } else {
        res.write(`data: ${JSON.stringify({ error: userMessage })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ECA Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
