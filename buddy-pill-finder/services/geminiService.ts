import { GoogleGenAI, Type } from "@google/genai";
import { PillData, ClinicalDetails } from "../types";

// Using process.env.API_KEY as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// 1. Identify Pill from Image (Visual AI)
export const identifyPillImage = async (base64Image: string): Promise<PillData> => {
  const model = "gemini-3-flash-preview"; // Fast analysis as requested

  const prompt = `
    Analyze this image of a pill. Identify the medication with high clinical precision.
    Focus on shape, color, and any visible imprint codes.
    
    Return a JSON object with:
    - name: The brand or generic name of the pill.
    - genericName: The scientific drug name.
    - confidence: A number between 0 and 100 representing your certainty.
    - description: A brief visual description (e.g., "Round white tablet with imprint 123").
    - imprint: The characters seen on the pill (if any).
    
    If you cannot identify it clearly, set confidence to low.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            genericName: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            description: { type: Type.STRING },
            imprint: { type: Type.STRING },
          },
          required: ["name", "confidence", "description"],
        },
      },
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText) as PillData;
  } catch (error) {
    console.error("AI Identification Error:", error);
    throw new Error("Failed to identify pill image.");
  }
};

// 2. Manual Search Identification
export const identifyPillManual = async (shape: string, color: string, imprint: string): Promise<PillData> => {
  const model = "gemini-3-flash-preview"; 

  const prompt = `
    Identify the pill based on these characteristics:
    - Shape: ${shape}
    - Color: ${color}
    - Imprint/Markings: ${imprint}

    Return a JSON object (same structure as image analysis).
    If multiple matches exist, provide the most likely common one found in a clinical setting.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            genericName: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            description: { type: Type.STRING },
            imprint: { type: Type.STRING },
          },
          required: ["name", "confidence", "description"],
        },
      },
    });

    return JSON.parse(response.text || "{}") as PillData;
  } catch (error) {
    console.error("Manual Search Error:", error);
    throw new Error("Failed to search for pill.");
  }
};

// 3. Get Clinical Dashboard Details (Deep Reasoning)
export const getClinicalDetails = async (drugName: string): Promise<ClinicalDetails> => {
  const model = "gemini-3-pro-preview"; // Detailed clinical reasoning as requested

  const prompt = `
    Act as a clinical pharmacist specialist. Provide a structured clinical summary for the drug: "${drugName}".
    Simulate the reliability of MIMS/Micromedex.
    
    Return JSON with:
    - drugName: Standardized name.
    - indication: Primary FDA-labeled indications (concise).
    - adultDosing: Standard adult dosage and frequency.
    - pediatricDosing: Pediatric considerations (or "Safety not established" if applicable).
    - adjustments: Renal and Hepatic dose adjustments.
    - warnings: Boxed warnings or critical contraindications.
    - contraindications: Major contraindications.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            drugName: { type: Type.STRING },
            indication: { type: Type.STRING },
            adultDosing: { type: Type.STRING },
            pediatricDosing: { type: Type.STRING },
            adjustments: { type: Type.STRING },
            warnings: { type: Type.STRING },
            contraindications: { type: Type.STRING },
          },
          required: ["drugName", "indication", "adultDosing", "adjustments", "warnings"],
        },
      },
    });

    return JSON.parse(response.text || "{}") as ClinicalDetails;
  } catch (error) {
    console.error("Clinical Data Error:", error);
    throw new Error("Failed to retrieve clinical details.");
  }
};

// 4. Professional AI Assistant (Chat)
export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], newMessage: string) => {
    const model = "gemini-3-pro-preview";
    
    const chat = ai.chats.create({
        model: model,
        history: history,
        config: {
            systemInstruction: "You are a professional clinical pharmacist assistant. Provide concise, accurate pharmacological advice suitable for an ER or Ward setting. Prioritize patient safety. Do not replace professional judgment."
        }
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text;
}