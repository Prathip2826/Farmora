# 🌾 Farmora — AI Farm Assistant for Tamil Nadu farmers

Built for **CODE-AI 7** (Aaga, Chennai) · Topic 03: Tamil Nadu Farming Assistant.

## What it does
- **Crop Doctor**: take or upload a crop photo. Gemini vision identifies the plant and its growth stage, diagnoses disease, pest or deficiency with a confidence score, estimates harvest time, and builds a check-up schedule, care plan, and organic and chemical options. Low-confidence results link to the Kisan Call Centre.
- **Tamil + English** across the app, with **voice**: answers are read aloud, and you can ask questions by speaking in Tamil.
- **AI Chat**: Gemini first (best Tamil, understands photos), Groq as fallback.
- Weather, mandi prices, farm planner (scan check-ups auto-added), dashboard, community.

## Run
```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run build && npm start   # http://localhost:3000 (use Edge/Chrome)
```
See `RUN_DEMO.md` for the demo checklist and 8-minute script.

## Stack
Next.js 15 (App Router) · React 19 · Tailwind · Zustand · Framer Motion · Gemini API (REST, JSON schema output) · Web Speech API.
