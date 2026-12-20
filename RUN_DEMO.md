# Farmora — Run & Demo Guide (CODE-AI 7)

## 1. One-time setup (Windows, ~5 min)
1. Open this `farmora` folder in VS Code → Terminal.
2. Open `.env.local` and paste your Gemini key after `GEMINI_API_KEY=`
   (get it at https://aistudio.google.com/apikey). Save.
3. Run:
   ```
   npm install
   npm run build
   npm start
   ```
4. Open **http://localhost:3000** in **Microsoft Edge** (best Tamil voice) or Chrome.

Dev mode (auto reload while editing): `npm run dev`.

## 2. Quick check before leaving (10 min)
- [ ] Crop Doctor → upload a leaf photo → result shows plant name, problem, harvest, check-up schedule, care plan.
- [ ] Click **தமிழ் / English** in the top bar → the result re-analyses in that language.
- [ ] Click **Listen / கேளுங்கள்** → voice plays.
- [ ] AI Chat → press **🎤 பேசு** → ask in Tamil → answer is spoken back.
- [ ] Try a non-plant photo (a cup) → app says it is not a plant.
- [ ] "Add check-ups to Farm Planner" → open Farm Planner → tasks are there.
- [ ] Turn on phone hotspot and test once on it (hall Wi-Fi may be slow).
- [ ] Record a 60-second backup video of the full flow.

## 3. Phone demo (optional)
Mic and camera need HTTPS on a phone. Use the laptop for the live demo,
or run `npx localtunnel --port 3000` / ngrok and open the https URL on the phone.

## 4. 8-minute demo script
| Time | Who | What |
|---|---|---|
| 0:00–1:00 | Member 1 | Problem: TN small farmers lose crops because diagnosis and advice come late, and most apps are English-first. |
| 1:00–3:30 | Member 2 | **Crop Doctor live**: upload a diseased leaf → plant + problem + confidence + health score → read Harvest card and "When to check" timeline → press Listen (Tamil voice) → switch to English → "Add check-ups to Farm Planner" → show Planner. |
| 3:30–5:00 | Member 3 | **Voice chat in Tamil**: press 🎤, ask "நாளை மழை வந்தால் நெல்லுக்கு மருந்து அடிக்கலாமா?" → spoken Tamil answer. Attach a photo in chat and ask a follow-up. |
| 5:00–6:15 | Member 4 | Weather + Market + Dashboard quick tour; show non-plant photo being rejected (honest AI); low-confidence → Kisan Call Centre button. |
| 6:15–7:15 | Member 1 | How it works: Next.js app → Gemini vision with a strict JSON schema (plant, disease, harvest, monitoring, care plan) → Tamil voice out. No fake results: every scan is a live AI call. |
| 7:15–8:00 | All | Impact + next steps (offline mode, SMS alerts for feature phones, district outbreak map). |

## 5. If something breaks on stage
- Scan error "GEMINI_API_KEY missing" → key not saved in `.env.local`; restart `npm start`.
- Scan error mentioning a model → set `GEMINI_MODEL=gemini-2.5-flash` in `.env.local`, restart.
- No voice → use Edge; check laptop volume; the text summary is still on screen.
- Mic not working → type the question; mic needs Chrome/Edge and internet.
- Play the backup video.

## Notes
- Source was recovered from the old KrishiMitra build cache; login is replaced by a demo farmer profile (no sign-in needed).
- Chat uses Gemini first (best Tamil, understands photos), then Groq from `.env` as fallback.
