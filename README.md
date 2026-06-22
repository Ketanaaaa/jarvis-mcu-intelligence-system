# J.A.R.V.I.S — MCU Intelligence System

> Just A Rather Very Intelligent System

A stunning, futuristic JARVIS-themed frontend for the Marvel Cinematic Universe knowledge base. Built to look and feel like Iron Man's HUD — holographic, glowing, and alive.

## Features
- Arc Reactor intro animation with zoom-into-reactor effect
- Full HUD-style UI with scanlines, particles & glow effects
- MCU Knowledge Cards (6 categories)
- AI Chat Interface with typewriter responses
- MCU Timeline (Phase 1–5) with hover reveals
- Director's Vault with classified Q&A
- Animated stats counters
- Fully responsive (mobile + desktop)

## Stack
- Frontend: Pure HTML, CSS, JavaScript (no frameworks)
- Backend: Node.js + Express
- AI: Google Gemini API (free tier)
- Google Fonts: Orbitron + Rajdhani

## Structure
```
server.js          # Express server + /api/chat (Gemini proxy)
index.html
css/style.css
js/main.js
js/particles.js
js/reactor-assembly.js
.env.example       # copy to .env and add your Gemini key
```

## Setup & Run

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Add your Gemini API key**
   - Get a free key from Google AI Studio: https://aistudio.google.com/app/apikey
   - Copy the example env file and paste your key:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and set `GEMINI_API_KEY=your_actual_key`

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open the site**
   - Visit http://localhost:3000

### How the chat works
The chat box sends each question to `POST /api/chat`, which the Express server
forwards to the Gemini API using a JARVIS/MCU persona. The API key stays on the
server and is never exposed to the browser. If the key is missing or the request
fails, JARVIS replies with a graceful fallback message.

> Stark Industries — JARVIS System v3.0
