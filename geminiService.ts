
import { GoogleGenAI, Type } from "@google/genai";
import { WorkerProfile, SkillCategory } from "./types";

/**
 * AI-driven sorting and recommendation logic.
 * Uses worker details, distance, and ratings to provide a ranked list.
 */
export const getRecommendedWorkers = async (
  workers: WorkerProfile[],
  userLocation: { lat: number; lng: number },
  searchCategory: SkillCategory
) => {
  // Graceful fallback if no workers
  if (workers.length === 0) {
    return [...workers].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  // Always initialize right before making an API call per SDK guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Rank these ${searchCategory} workers based on distance from current location (${userLocation.lat}, ${userLocation.lng}), rating, and experience. Return only the JSON array of their IDs in optimal order.
      Workers: ${JSON.stringify(workers.map(w => ({
        id: w.uid,
        lat: w.location?.lat || 0,
        lng: w.location?.lng || 0,
        rating: w.rating || 0,
        exp: w.experience || 0,
        avail: w.onDuty || w.isAvailable || false
      })))}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const text = response.text?.trim() || "[]";
    const rankedIds = JSON.parse(text);
    
    // Create map for quick lookup
    const workerMap = new Map(workers.map(w => [w.uid, w]));
    return rankedIds
      .map((id: string) => workerMap.get(id))
      .filter(Boolean) as WorkerProfile[];
  } catch (error) {
    console.warn("AI Ranking failed, falling back to rating sort:", error);
    return [...workers].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }
};

/**
 * Basic AI check for fake profile detection.
 */
export const checkProfileAuthenticity = async (profile: Partial<WorkerProfile>) => {
  // Always initialize right before making an API call per SDK guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Evaluate if this worker profile data looks legitimate or like fake/spam data. Consider name quality and description. Reply with only one word: "LEGIT" or "FAKE".
      Profile: ${JSON.stringify(profile)}`,
    });
    const resultText = response.text?.trim().toUpperCase() || "";
    return resultText === "LEGIT";
  } catch {
    return true; // Default to legit if AI fails
  }
};
