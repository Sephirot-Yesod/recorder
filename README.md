# Recorder

A mobile-first web app that records audio and analyzes it with AI. Powered by Gemini 3.1 Pro Preview via OpenRouter.

**Features:**
- Record audio directly from your phone or desktop browser
- Live waveform visualization during recording
- AI-powered transcription (ASR) with speaker detection
- Highlights important moments: action items, decisions, deadlines, key points, questions
- Warns about suspicious activity: contradictions, evasion, pressure tactics, manipulation, etc.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Add your OpenRouter API key to `.env.local`:
   ```
   OPENROUTER_API_KEY=sk-or-v1-your-key-here
   ```

3. Run the dev server:
   ```bash
   npm run dev
   ```

4. Open on your phone (same network) or at `http://localhost:3000`

## Tech Stack

- Next.js 16 (App Router)
- Tailwind CSS 4
- MediaRecorder API (browser-native audio recording)
- OpenRouter API → Gemini 3.1 Pro Preview (audio analysis)
