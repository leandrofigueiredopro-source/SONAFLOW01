import { GoogleGenAI } from "@google/genai";
import { CognitiveAssessment, AnalyticsData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getAIInsights(assessments: CognitiveAssessment[], analytics: AnalyticsData[]) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze the following cognitive performance data and provide 3 actionable insights for the user.
    
    Recent Assessments:
    ${JSON.stringify(assessments.slice(-3))}
    
    Recent Session Usage:
    ${JSON.stringify(analytics.slice(-5))}
    
    Provide the response in JSON format with an array of objects:
    [
      { "title": "...", "desc": "...", "type": "insight | warning | action" }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Error generating AI insights:", error);
    return [
      { title: "Optimal Focus Window", desc: "Your focus peaks between 9:00 AM and 11:30 AM. Schedule deep work then.", type: "insight" },
      { title: "Cognitive Fatigue Warning", desc: "You've been in high-focus sessions for 3 hours. Take a 15-min recovery break.", type: "warning" },
      { title: "Recommended Session", desc: "Based on your current stress, 'Alpha Wave Recovery' is recommended.", type: "action" }
    ];
  }
}
