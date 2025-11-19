import { GoogleGenAI, GenerateContentResponse, Content } from "@google/genai";
import { AppMode, Message, Role } from "../types";
import { GEMINI_API_KEY, MODE_CONFIGS, SYSTEM_INSTRUCTIONS } from "../constants";

// Initialize client
// Note: In a real app, we might handle the key more dynamically, but per instructions we use process.env
const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

interface SendMessageParams {
  history: Message[];
  currentMessage: string;
  mode: AppMode;
  image?: string; // Base64 string
}

export const sendMessageToGemini = async ({
  history,
  currentMessage,
  mode,
  image,
}: SendMessageParams): Promise<string> => {
  
  const config = MODE_CONFIGS[mode];
  const fullSystemInstruction = `${SYSTEM_INSTRUCTIONS}\n\n${config.systemAppendix}`;
  
  // Convert chat history to Gemini format
  // We take the last few messages to maintain context without blowing up tokens too fast
  const chatHistory: Content[] = history
    .filter(msg => !msg.isLoading)
    .slice(-10) 
    .map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

  const currentParts: any[] = [];
  
  if (image) {
     // Remove the data URL prefix (e.g., "data:image/png;base64,")
    const base64Data = image.split(',')[1];
    const mimeType = image.split(';')[0].split(':')[1];

    currentParts.push({
      inlineData: {
        mimeType: mimeType,
        data: base64Data,
      },
    });
  }
  
  currentParts.push({ text: currentMessage });

  try {
    // Specific configuration based on mode
    let modelParams: any = {
      model: config.model,
      config: {
        systemInstruction: fullSystemInstruction,
      }
    };

    // Enable Deep Think config for Gemini 3 Pro if in Deep Think mode
    if (mode === AppMode.DEEP_THINK && config.model.includes('gemini-3')) {
        modelParams.config.thinkingConfig = { thinkingBudget: 4096 }; 
    }
    
    // For Generative UI or Coding, we might want to ensure no thinking budget is set if we switch to flash
    // But here we are explicit in MODE_CONFIGS.

    const response: GenerateContentResponse = await genAI.models.generateContent({
      ...modelParams,
      contents: [
        ...chatHistory,
        { role: 'user', parts: currentParts }
      ]
    });

    return response.text || "No response generated.";

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return `Error: ${error.message || "Failed to communicate with Volt-Mind."}`;
  }
};
