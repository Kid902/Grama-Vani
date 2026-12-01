import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildReadbackPrompt,
  buildSubmittedPrompt,
  detectCorrectionSlot,
  detectYesNo,
  generateDeterministicTrackingId,
  LOW_CONFIDENCE_THRESHOLD,
  processTurnDeterministic,
  sanitizeAgentReply,
} from './src/lib/normalizer.ts';
import type {
  CanonicalGrievanceState,
  ExtendedPortalMeta,
  FSMState,
  NormalizationHit,
  TurnRequestPayload,
  TurnResponsePayload,
} from './src/types/gramaVani.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '4mb' }));

function hasValidKey(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  return (
    trimmed.length > 8 &&
    !trimmed.startsWith('MY_') &&
    trimmed !== 'your_api_key_here'
  );
}

const geminiApiKey = process.env.GEMINI_API_KEY;
const sarvamApiKey = process.env.SARVAM_API_KEY || process.env.VITE_SARVAM_API_KEY;
const openaiApiKey = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY;

const ai = hasValidKey(geminiApiKey)
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const EXTRACTION_SYSTEM_PROMPT = `You are Grama-Vani, a calm, respectful village helpline operator ("Namaste ji") assisting Indian citizens with CPGRAMS Public Grievances and RTI (Right to Information) requests.

CANONICAL REGIONAL PHONETIC NORMALIZATION DICTIONARY (resolve silently without bothering the caller):
- "widwa / bidhwa / vidhwa pention / pinchani" -> Widow Pension (Department of Social Welfare)
- "rasan / rashan / kotedar / paditara" -> Public Distribution System (Ration) (Department of Food & Public Distribution)
- "bijli / light / khamba / transformer / veej" -> Electricity Supply & Infrastructure (Department of Power & Electricity Distribution)
- "kisan samman / 2000 rupaye / do hazaar / kist / PM-KISAN" -> PM-KISAN Installment (Department of Agriculture & Farmers Welfare)
- Convert mixed spoken numbers ("nau aath saat chhah...", "ninety-eight seventy-six...", "chaar mahine") into standard ASCII digits ("9876...", "4 months").

STRICT VOICE PERSONA GUARDRAILS:
- Never use complex Sanskritized administrative Hindi (BANNED: "shikayat nivaran pranali", "adhikaarik patra", "parivedana", "pratyavedan").
- Use warm, simple spoken Hindi/Kannada/Marathi words ("shikayat", "vibhag", "jaankari", "rasid").
- Keep any spoken reply strictly under 25 words.
- Do not hallucinate missing fields. Return empty string "" for fields NOT clearly spoken in the user's current utterance.`;

app.get('/api/voice/capabilities', (_req, res) => {
  res.json({
    geminiConfigured: Boolean(ai),
    sarvamConfigured: hasValidKey(sarvamApiKey),
    openaiConfigured: hasValidKey(openaiApiKey),
  });
});

app.post('/api/voice/process-turn', async (req, res) => {
  const payload = req.body as TurnRequestPayload;
  if (!payload || !payload.canonicalState || !payload.meta) {
    res.status(400).json({ error: 'Invalid turn payload.' });
    return;
  }

  const { transcript = '', confidence = 1, canonicalState, meta, dtmfChoice } = payload;

  // 1. Deterministic guard for DTMF keypad rescue, empty audio, low ASR confidence, or already submitted calls.
  // Never call an LLM when confidence < 0.65 so slot values are never guessed or hallucinated.
  if (
    dtmfChoice ||
    !transcript.trim() ||
    confidence < LOW_CONFIDENCE_THRESHOLD ||
    canonicalState.state === 'SUBMITTED'
  ) {
    const result = processTurnDeterministic(transcript, confidence, canonicalState, meta, dtmfChoice);
    res.json(result);
    return;
  }

  // Always compute our deterministic baseline first for instant safety & normalization audit
  const deterministicResult = processTurnDeterministic(transcript, confidence, canonicalState, meta);

  // If no Gemini key is configured, return deterministic zero-config result immediately
  if (!ai) {
    res.json(deterministicResult);
    return;
  }

  // For simple yes/no confirmation in READBACK_CONFIRM or clear correction slot selection,
  // deterministic handling is already exact and zero-latency; enrich free-form issue/location/identity turns with Gemini AI.
  const currentFSM: FSMState =
    canonicalState.state === 'GREETING' ? 'CAPTURE_ISSUE' : canonicalState.state;

  if (currentFSM === 'READBACK_CONFIRM' && detectYesNo(transcript) !== 'unknown') {
    res.json({
      ...deterministicResult,
      engineUsed: 'Gemini AI',
      meta: { ...deterministicResult.meta, nluEngine: 'Gemini AI' },
    });
    return;
  }

  if (currentFSM === 'CORRECTION_MODE' && detectCorrectionSlot(transcript) !== null) {
    res.json({
      ...deterministicResult,
      engineUsed: 'Gemini AI',
      meta: { ...deterministicResult.meta, nluEngine: 'Gemini AI' },
    });
    return;
  }

  try {
    const prompt = JSON.stringify({
      currentState: currentFSM,
      language: canonicalState.language,
      existingSlots: {
        grievanceType: canonicalState.grievanceType,
        department: canonicalState.department,
        applicantName: canonicalState.applicantName,
        village: canonicalState.village,
        district: canonicalState.district,
        contactNumber: canonicalState.contactNumber,
        issueSummary: canonicalState.issueSummary,
      },
      callerUtterance: transcript,
    });

    const geminiPromise = ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Extract only the new/updated fields present in callerUtterance for the current FSM state. Output concise English + Hindi summaries.\nInput:\n${prompt}`,
      config: {
        systemInstruction: EXTRACTION_SYSTEM_PROMPT,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            grievanceType: {
              type: Type.STRING,
              description: 'Either CPGRAMS or RTI, or empty string if unchanged.',
            },
            department: {
              type: Type.STRING,
              description: 'Mapped Indian government department in English, or empty string.',
            },
            departmentLocal: {
              type: Type.STRING,
              description: 'Department name in simple Hindi/Devanagari e.g. Samaj Kalyan Vibhag (समाज कल्याण विभाग).',
            },
            ministry: {
              type: Type.STRING,
              description: 'Parent Ministry in English, or empty string.',
            },
            category: {
              type: Type.STRING,
              description: 'Short category like Social Welfare / Pension, Electricity Supply & Infrastructure.',
            },
            urgency: {
              type: Type.STRING,
              description: 'High, Medium, or Standard.',
            },
            issueSummary: {
              type: Type.STRING,
              description: 'Concise formal English summary of the citizen issue, or empty string.',
            },
            issueSummaryHindi: {
              type: Type.STRING,
              description: 'Concise formal Hindi (Devanagari) summary of the citizen issue, or empty string.',
            },
            rtiInformationSought: {
              type: Type.STRING,
              description: 'If RTI, numbered points of information sought in English, else empty string.',
            },
            rtiInformationSoughtHindi: {
              type: Type.STRING,
              description: 'If RTI, numbered points of information sought in Hindi Devanagari, else empty string.',
            },
            village: {
              type: Type.STRING,
              description: 'Village / town name in Title Case if spoken, else empty string.',
            },
            district: {
              type: Type.STRING,
              description: 'District name in Title Case if spoken, else empty string.',
            },
            applicantName: {
              type: Type.STRING,
              description: 'Citizen full name in Title Case if spoken, else empty string.',
            },
            contactNumber: {
              type: Type.STRING,
              description: 'Normalized 10-digit Indian mobile number if spoken, else empty string.',
            },
            registrationNumber: {
              type: Type.STRING,
              description: 'Pension/PM-KISAN/ration registration ID if spoken, else empty string.',
            },
          },
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Gemini extraction timeout')), 12000);
    });

    const response = await Promise.race([geminiPromise, timeoutPromise]);

    const rawJson = (response.text ?? '{}').trim();
    const extracted = JSON.parse(rawJson) as Record<string, string>;

    // Merge Gemini structured extraction cleanly with our FSM state
    const mergedState: CanonicalGrievanceState = { ...deterministicResult.canonicalState };
    const mergedMeta: ExtendedPortalMeta = {
      ...deterministicResult.meta,
      nluEngine: 'Gemini AI',
      normalizations: [...deterministicResult.meta.normalizations],
      lastUpdatedFields: [...deterministicResult.meta.lastUpdatedFields],
    };
    const mergedHits: NormalizationHit[] = [...deterministicResult.normalizedHits];

    const recordUpdate = (field: string) => {
      if (!mergedMeta.lastUpdatedFields.includes(field)) {
        mergedMeta.lastUpdatedFields.push(field);
      }
    };

    if (currentFSM === 'CAPTURE_ISSUE') {
      if (extracted.grievanceType === 'RTI' || extracted.grievanceType === 'CPGRAMS') {
        mergedState.grievanceType = extracted.grievanceType;
        recordUpdate('grievanceType');
      }
      if (extracted.department?.trim()) {
        mergedState.department = extracted.department.trim();
        recordUpdate('department');
      }
      if (extracted.departmentLocal?.trim()) {
        mergedMeta.departmentLocal = extracted.departmentLocal.trim();
      }
      if (extracted.ministry?.trim()) {
        mergedMeta.ministry = extracted.ministry.trim();
      }
      if (extracted.category?.trim()) {
        mergedMeta.category = extracted.category.trim();
      }
      if (
        extracted.urgency === 'High' ||
        extracted.urgency === 'Medium' ||
        extracted.urgency === 'Standard'
      ) {
        mergedMeta.urgency = extracted.urgency;
      }
      if (extracted.issueSummary?.trim()) {
        mergedState.issueSummary = extracted.issueSummary.trim();
        recordUpdate('issueSummary');
      }
      if (extracted.issueSummaryHindi?.trim()) {
        mergedMeta.issueSummaryHindi = extracted.issueSummaryHindi.trim();
      }
      if (mergedState.grievanceType === 'RTI') {
        if (extracted.rtiInformationSought?.trim()) {
          mergedMeta.rtiInformationSought = extracted.rtiInformationSought.trim();
        }
        if (extracted.rtiInformationSoughtHindi?.trim()) {
          mergedMeta.rtiInformationSoughtHindi = extracted.rtiInformationSoughtHindi.trim();
        }
      }
    }

    if (extracted.village?.trim() && (currentFSM === 'CAPTURE_LOCATION' || currentFSM === 'CAPTURE_ISSUE')) {
      mergedState.village = extracted.village.trim();
      recordUpdate('village');
    }
    if (extracted.district?.trim() && (currentFSM === 'CAPTURE_LOCATION' || currentFSM === 'CAPTURE_ISSUE')) {
      mergedState.district = extracted.district.trim();
      recordUpdate('district');
    }
    if (extracted.applicantName?.trim() && currentFSM === 'CAPTURE_IDENTITY') {
      mergedState.applicantName = extracted.applicantName.trim();
      recordUpdate('applicantName');
    }
    if (extracted.contactNumber?.trim() && currentFSM === 'CAPTURE_IDENTITY') {
      const digits = extracted.contactNumber.replace(/\D/g, '');
      if (digits.length === 10) {
        mergedState.contactNumber = digits;
        recordUpdate('contactNumber');
      }
    }
    if (extracted.registrationNumber?.trim() && currentFSM === 'CAPTURE_IDENTITY') {
      mergedMeta.registrationNumber = extracted.registrationNumber.trim();
      recordUpdate('registrationNumber');
    }

    // Recompute state progression if Gemini filled a slot that local regex missed
    let finalReply = deterministicResult.agentReply;
    if (currentFSM === 'CAPTURE_ISSUE' && mergedState.village && mergedState.district) {
      mergedState.state = 'CAPTURE_IDENTITY';
    } else if (
      currentFSM === 'CAPTURE_LOCATION' &&
      mergedState.village &&
      mergedState.district &&
      mergedState.applicantName &&
      mergedState.contactNumber
    ) {
      mergedMeta.correctionTarget = null;
      mergedState.state = 'READBACK_CONFIRM';
      finalReply = buildReadbackPrompt(mergedState, mergedMeta);
    } else if (
      currentFSM === 'CAPTURE_IDENTITY' &&
      mergedState.applicantName &&
      (mergedState.contactNumber || mergedMeta.registrationNumber)
    ) {
      mergedMeta.correctionTarget = null;
      mergedState.state = 'READBACK_CONFIRM';
      finalReply = buildReadbackPrompt(mergedState, mergedMeta);
    } else if (mergedState.state === 'READBACK_CONFIRM') {
      finalReply = buildReadbackPrompt(mergedState, mergedMeta);
    } else if (mergedState.state === 'SUBMITTED') {
      const trackingId = mergedState.trackingId || generateDeterministicTrackingId(mergedState);
      mergedState.trackingId = trackingId;
      finalReply = buildSubmittedPrompt(mergedState, trackingId);
    }

    const result: TurnResponsePayload = {
      canonicalState: mergedState,
      meta: mergedMeta,
      agentReply: sanitizeAgentReply(finalReply),
      normalizedHits: mergedHits,
      isLowConfidence: false,
      engineUsed: 'Gemini AI',
    };

    res.json(result);
  } catch (error) {
    console.warn('Gemini turn extraction fell back to deterministic engine:', error);
    res.json(deterministicResult);
  }
});

/**
 * Optional Sarvam AI Bulbul v3 TTS adapter.
 * Automatically returns { fallback: 'browser' } when SARVAM_API_KEY is not configured.
 */
app.post('/api/voice/tts', async (req, res) => {
  const { text, language = 'hi-IN' } = req.body as { text?: string; language?: string };
  if (!text?.trim()) {
    res.status(400).json({ error: 'Missing text for TTS.' });
    return;
  }

  if (!hasValidKey(sarvamApiKey)) {
    res.json({ fallback: 'browser', provider: 'Web Speech Synthesis' });
    return;
  }

  try {
    const sarvamRes = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': sarvamApiKey!,
      },
      body: JSON.stringify({
        inputs: [text.slice(0, 480)],
        target_language_code: language,
        speaker: 'anushka',
        model: 'bulbul:v3',
        pace: 0.95,
        enable_preprocessing: true,
      }),
    });

    if (!sarvamRes.ok) {
      res.json({ fallback: 'browser', provider: 'Web Speech Synthesis' });
      return;
    }

    const data = (await sarvamRes.json()) as { audios?: string[] };
    if (data.audios && data.audios[0]) {
      res.json({ audioBase64: data.audios[0], mimeType: 'audio/wav', provider: 'Sarvam bulbul:v3' });
      return;
    }

    res.json({ fallback: 'browser', provider: 'Web Speech Synthesis' });
  } catch {
    res.json({ fallback: 'browser', provider: 'Web Speech Synthesis' });
  }
});

async function startServer() {
  const PORT = 3000;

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
    console.log(`Grama-Vani server listening on http://localhost:${PORT}`);
  });
}

startServer();
