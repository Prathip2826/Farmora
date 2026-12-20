// Small Tamil label map for navigation and titles.
export const TA_LABELS: Record<string, string> = {
  "Dashboard": "முகப்பு", "Crop Doctor": "பயிர் மருத்துவர்", "Crop Advisor": "பயிர் ஆலோசகர்",
  "AI Chat": "AI உரையாடல்", "Weather": "வானிலை", "Market Prices": "சந்தை விலை",
  "Farm Planner": "பண்ணை திட்டம்", "Community": "சமூகம்", "Knowledge Center": "அறிவு மையம்",
  "Profile": "சுயவிவரம்", "Settings": "அமைப்புகள்", "Home": "முகப்பு", "Scan": "ஸ்கேன்",
  "Market": "சந்தை",
};
export const tl = (label: string, lang: "en" | "ta") => (lang === "ta" ? TA_LABELS[label] ?? label : label);
