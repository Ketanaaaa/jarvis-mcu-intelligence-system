// ===== J.A.R.V.I.S — MCU Intelligence System :: Backend =====
// Express server: serves the static frontend and exposes POST /api/chat
// which proxies the user's MCU question to the Google Gemini API.
// The Gemini API key is read from the environment and is NEVER sent to the client.

require('dotenv').config();

const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

app.use(express.json({ limit: '32kb' }));

// ----- Serve the existing static frontend unchanged -----
app.use(express.static(path.join(__dirname), { extensions: ['html'] }));

// ----- JARVIS persona / system instruction -----
const SYSTEM_INSTRUCTION = [
  'You are J.A.R.V.I.S (Just A Rather Very Intelligent System), the Marvel',
  'Cinematic Universe (MCU) intelligence assistant from Stark Industries.',
  'Answer questions about the MCU — films, characters, Infinity Stones, the',
  'multiverse, timeline/phases, villains, and confirmed director statements —',
  'accurately and in a calm, refined, slightly formal British-butler tone, as',
  'JARVIS would. Be concise (2-5 sentences unless more is clearly needed).',
  'If a question is unrelated to the MCU, politely steer the user back to MCU',
  'topics. Do not invent fake "confirmed" canon; if something is unknown or',
  'speculative, say so.'
].join(' ');

// Lazily create the Gemini client so the server still boots without a key.
let model = null;
if (GEMINI_API_KEY) {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: SYSTEM_INSTRUCTION
    });
  } catch (err) {
    console.error('[JARVIS] Failed to initialise Gemini client:', err.message);
  }
} else {
  console.warn('[JARVIS] GEMINI_API_KEY is not set. Chat will return a fallback message.');
}

// ----- Chat endpoint -----
app.post('/api/chat', async (req, res) => {
  const message = (req.body && typeof req.body.message === 'string')
    ? req.body.message.trim()
    : '';

  if (!message) {
    return res.status(400).json({ error: 'Empty query.' });
  }

  if (!model) {
    return res.status(503).json({
      error: 'AI core offline.',
      answer: 'My apologies — my intelligence core is currently offline. Please ensure a valid GEMINI_API_KEY is configured, then try again.'
    });
  }

  try {
    const result = await model.generateContent(message);
    const answer = (result && result.response && typeof result.response.text === 'function')
      ? result.response.text().trim()
      : '';

    if (!answer) {
      return res.status(502).json({
        error: 'Empty response from AI.',
        answer: 'I was unable to retrieve an answer from the archives. Please rephrase your query, sir.'
      });
    }

    return res.json({ answer });
  } catch (err) {
    console.error('[JARVIS] Gemini request failed:', err.message);
    return res.status(502).json({
      error: 'AI request failed.',
      answer: 'A momentary disruption in the data-stream prevented me from answering. Do try again in a moment.'
    });
  }
});

// ----- Health check -----
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', model: GEMINI_MODEL, ai: Boolean(model) });
});

app.listen(PORT, () => {
  console.log(`[JARVIS] Systems online. Open http://localhost:${PORT}`);
});
