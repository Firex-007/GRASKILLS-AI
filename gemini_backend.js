
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function cleanAndParseJSON(text) {
  if (!text) return null;
  try {
    // 1. Try direct parse
    return JSON.parse(text);
  } catch (e) {
    // 2. Extract JSON block
    const firstOpen = text.indexOf('{');
    const lastClose = text.lastIndexOf('}');
    if (firstOpen !== -1 && lastClose !== -1) {
      const jsonStr = text.substring(firstOpen, lastClose + 1);
      try { return JSON.parse(jsonStr); } catch (e2) { console.error("Extraction Parse Failed"); }
    }
  }
  return null;
}

export async function generateRoadmapAI(skill) {
  try {
    // Optimized Prompt: Shorter, strict structure, 8 weeks for speed
    const prompt = `Generate a 8-week learning roadmap for "${skill}".
    Output STRICT JSON only. No markdown code blocks.
    Structure:
    {
      "skillName": "${skill}",
      "description": "One sentence summary.",
      "weeks": [
        {
          "weekNumber": 1,
          "title": "Topic",
          "tasks": [
            { "title": "Task Name", "description": "Short instruction", "estimatedHours": 2 }
          ]
        }
      ]
    }`;

    const analyticsPrompt = `Analyze "${skill}". Output STRICT JSON only.
    {
      "complexityDistribution": [{"label": "Theory", "value": 50}, {"label": "Practice", "value": 50}],
      "learningVelocity": [{"week": 1, "intensity": 40}, {"week": 8, "intensity": 90}],
      "relatedThemes": [{"title": "Related Skill", "relevance": 80}]
    }`;

    const [roadmapRes, analyticsRes] = await Promise.all([
      ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      }),
      ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: analyticsPrompt,
        config: { responseMimeType: 'application/json' }
      })
    ]);

    const roadmap = cleanAndParseJSON(roadmapRes.text);
    const analytics = cleanAndParseJSON(analyticsRes.text);

    if (!roadmap) throw new Error("Failed to parse AI Roadmap JSON");

    return { roadmap, analytics: analytics || {} };
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("AI Service Busy. Please try again.");
  }
}

export async function generateQuizAI(skill, taskTitle, taskDescription) {
  try {
    const prompt = `Create 3 multiple choice questions for "${skill}: ${taskTitle}".
    Output STRICT JSON array:
    [{"question":"?","options":["A","B","C","D"],"correctIndex":0,"explanation":"Why"}]`;

    const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
    });
    
    const quiz = cleanAndParseJSON(res.text);
    if (!quiz) throw new Error("Failed to parse Quiz JSON");
    return quiz;
  } catch (error) {
    console.error("Gemini Quiz Error:", error);
    throw error;
  }
}
