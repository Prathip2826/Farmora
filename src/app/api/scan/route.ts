import { NextRequest, NextResponse } from "next/server";
import { geminiGenerate } from "@/lib/gemini";

export const runtime = "nodejs";
export const maxDuration = 60;

const S = (description?: string) => ({ type: "STRING", ...(description ? { description } : {}) });
const LIST = (description?: string) => ({ type: "ARRAY", items: { type: "STRING" }, ...(description ? { description } : {}) });

const SCHEMA = {
  type: "OBJECT",
  properties: {
    is_plant: { type: "BOOLEAN", description: "false if the photo does not show a plant/crop" },
    plant_name: S("Common name of the plant/crop, in the output language"),
    plant_name_en: S("Common English name"),
    scientific_name: S(),
    growth_stage: S("e.g. seedling, vegetative, flowering, fruiting, ready to harvest"),
    health_status: { type: "STRING", enum: ["healthy", "disease", "pest", "nutrient_deficiency", "water_stress", "unknown"] },
    problem: S("Name of the disease/pest/deficiency, or 'Healthy'"),
    problem_scientific: S("Pathogen or pest scientific name if applicable, else empty"),
    confidence: { type: "INTEGER", description: "0-100, honest confidence of the diagnosis" },
    severity: { type: "STRING", enum: ["low", "medium", "high", "critical"] },
    health_score: { type: "INTEGER", description: "0-100 overall plant health" },
    symptoms: LIST("Visible symptoms seen in THIS photo"),
    cause: S("Why this happens, one or two sentences"),
    immediate_actions: LIST("What to do in the next 24-48 hours, practical steps"),
    organic: LIST("Organic / home remedies"),
    chemical: LIST("Chemical options as generic active ingredient names only; say to follow the product label and local agriculture officer. No invented doses."),
    prevention: LIST(),
    harvest: {
      type: "OBJECT",
      properties: {
        ready_now: { type: "BOOLEAN" },
        estimated_time: S("Estimated time until harvest from the current stage, e.g. 'about 25-35 days'"),
        signs_of_readiness: LIST("How the farmer knows it is ready"),
        tip: S("Best practice for harvesting this crop"),
      },
      required: ["ready_now", "estimated_time", "signs_of_readiness", "tip"],
    },
    monitoring: {
      type: "ARRAY",
      description: "Check-up schedule for the coming weeks",
      items: {
        type: "OBJECT",
        properties: { when: S("e.g. 'Day 3', 'Every 7 days'"), what: S("What to check") },
        required: ["when", "what"],
      },
    },
    care_plan: {
      type: "ARRAY",
      description: "Weekly care plan: watering, fertiliser, weeding etc.",
      items: {
        type: "OBJECT",
        properties: { title: S(), detail: S() },
        required: ["title", "detail"],
      },
    },
    see_expert: { type: "BOOLEAN", description: "true if confidence is low or the problem is serious" },
    voice_summary: S("2-3 short spoken sentences summarising plant, problem and the first action"),
  },
  required: [
    "is_plant", "plant_name", "plant_name_en", "growth_stage", "health_status", "problem",
    "confidence", "severity", "health_score", "symptoms", "cause", "immediate_actions",
    "organic", "chemical", "prevention", "harvest", "monitoring", "care_plan", "see_expert", "voice_summary",
  ],
};

function system(lang: "en" | "ta") {
  const language = lang === "ta"
    ? "Write every text field in simple spoken Tamil (Tamil script) that a Tamil Nadu farmer understands. Keep crop and chemical names readable (you may add the English name in brackets)."
    : "Write every text field in simple English for an Indian small farmer.";
  return `You are Farmora's crop doctor: an experienced Tamil Nadu agricultural officer and plant pathologist.
Look carefully at the photo and identify the plant, its growth stage and any problem (disease, pest, nutrient deficiency, water stress) — or confirm it is healthy.
Base the diagnosis only on what is visible. Be honest: if unsure, lower the confidence and set see_expert true.
Give practical advice for Indian, especially Tamil Nadu, conditions. Prefer organic and low-cost steps first.
Never invent pesticide doses; refer to the product label and the local agriculture officer / Kisan Call Centre 1800-180-1551.
If the image is not a plant, set is_plant false and explain in voice_summary.
${language}`;
}

export async function POST(req: NextRequest) {
  try {
    const { image, crop_hint, lang = "en" } = await req.json();
    if (!image || typeof image !== "string") {
      return NextResponse.json({ error: "No image received" }, { status: 400 });
    }
    const m = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    const mime = m ? m[1] : "image/jpeg";
    const data = m ? m[2] : image;

    const hint = crop_hint && crop_hint !== "auto"
      ? `The farmer says this is probably ${crop_hint}, but verify from the photo.`
      : "The farmer did not say which crop this is — identify it.";

    const text = await geminiGenerate({
      system: system(lang === "ta" ? "ta" : "en"),
      parts: [
        { inline_data: { mime_type: mime, data } },
        { text: `${hint} Analyse this crop photo and fill every field.` },
      ],
      schema: SCHEMA,
      temperature: 0.3,
    });

    const result = JSON.parse(text);
    return NextResponse.json({ ...result, lang, scanned_at: new Date().toISOString() });
  } catch (e: any) {
    console.error("scan error:", e?.message);
    return NextResponse.json(
      { error: e?.message ?? "Scan failed" },
      { status: 500 },
    );
  }
}
