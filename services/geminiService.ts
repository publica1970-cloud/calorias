import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// FIX: Combined the calorie and error schemas into a single schema.
// The `oneOf` property is not supported in `responseSchema`. This unified schema
// allows the model to return either nutritional data or an error message within a single JSON object.
const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    foodName: {
      type: Type.STRING,
      description: "El nombre del alimento identificado en la imagen. Omitir si no se detecta ningún alimento.",
    },
    totalCalories: {
      type: Type.NUMBER,
      description: "El total de calorías estimadas para el alimento. Omitir si no se detecta ningún alimento.",
    },
    macros: {
      type: Type.OBJECT,
      properties: {
        protein: {
          type: Type.OBJECT,
          properties: {
            grams: { type: Type.NUMBER },
            calories: { type: Type.NUMBER },
          },
          required: ["grams", "calories"],
        },
        carbohydrates: {
          type: Type.OBJECT,
          properties: {
            grams: { type: Type.NUMBER },
            calories: { type: Type.NUMBER },
          },
          required: ["grams", "calories"],
        },
        fat: {
          type: Type.OBJECT,
          properties: {
            grams: { type: Type.NUMBER },
            calories: { type: Type.NUMBER },
          },
          required: ["grams", "calories"],
        },
      },
      required: ["protein", "carbohydrates", "fat"],
      description: "Desglose de macronutrientes. Omitir si no se detecta ningún alimento.",
    },
    error: {
        type: Type.STRING,
        description: "Un mensaje de error si el análisis falló (ej. 'No se detectó ningún alimento.'). Omitir si se detecta un alimento.",
    }
  },
};


export const analyzeImageForCalories = async (
  base64ImageData: string,
  mimeType: string
): Promise<AnalysisResult> => {
  try {
    // FIX: Simplified the prompt. The detailed JSON structure is now enforced by the responseSchema.
    const prompt = `Analiza el alimento en esta imagen y proporciona su información nutricional en español. Si la imagen no contiene un alimento reconocible, devuelve un mensaje de error en español.`;
    
    const imagePart = {
      inlineData: {
        data: base64ImageData,
        mimeType: mimeType,
      },
    };
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: 'application/json',
        // FIX: Using a single combined schema instead of the unsupported `oneOf`.
        responseSchema: analysisSchema
      }
    });

    const jsonString = response.text;
    const parsedJson = JSON.parse(jsonString);
    return parsedJson as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing image with Gemini API:", error);
    if (error instanceof Error) {
        return { error: `Error de la API: ${error.message}` };
    }
    return { error: "Ocurrió un error desconocido durante el análisis." };
  }
};