
import { GoogleGenAI, Type } from "@google/genai";

// Verificação segura para evitar "process is not defined" no Netlify
const getApiKey = () => {
  try {
    return (window as any).process?.env?.API_KEY || (process?.env?.API_KEY) || "";
  } catch (e) {
    return "";
  }
};

const API_KEY = getApiKey();

export const generateContentSuggestion = async (topic: string) => {
  if (!API_KEY) {
    console.warn("API_KEY não configurada. A funcionalidade de IA está desativada.");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest a catchy blog title, a 2-sentence excerpt, and a list of 5 key points for a blog post about: ${topic}. 
      The post is intended to sell an affiliate product or an ebook. 
      Return the response in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            excerpt: { type: Type.STRING },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "excerpt", "keyPoints"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};
