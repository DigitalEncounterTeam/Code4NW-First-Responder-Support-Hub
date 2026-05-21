
import { GoogleGenAI } from "@google/genai";
import { ASSESSMENT_QUESTIONS } from "../constants";
import { UrgencyLevel } from "../types";
import { storageService } from "./storageService";

export const getPersonalizedAdvice = async (
  answers: Record<number, number>,
  urgency: UrgencyLevel,
  score: number
): Promise<string> => {
  const config = storageService.getConfig();
  
  if (!config.aiEnabled) {
    return "AI Guidance is currently disabled by the administrator.";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Format the answers for the prompt
  const answerContext = ASSESSMENT_QUESTIONS.map(q => {
    const selectedOption = q.options.find(opt => opt.value === answers[q.id]);
    return `- ${q.category}: "${q.text}" -> Response: "${selectedOption?.label}"`;
  }).join('\n');

  const prompt = `
    ${config.aiSystemPrompt}

    DATA FOR THIS SESSION:
    Urgency Status: ${urgency}
    Total Score: ${score}
    Responses:
    ${answerContext}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Unable to generate personalized summary at this time. Please refer to the resources below.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "We're experiencing a connection issue. Please use the emergency resources provided below if you are in distress.";
  }
};
