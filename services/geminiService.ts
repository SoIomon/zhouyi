import { GoogleGenAI } from "@google/genai";
import { HexagramData, ChatMessage } from "../types";

// Initialize Gemini client. 
// NOTE: In a production environment, do not expose API keys on the client side.
// For this demo, we assume the user provides it or it's in process.env.
const API_KEY = process.env.API_KEY || ''; 

const getAIClient = () => {
  if (!API_KEY) {
    // Fallback or error handling would go here. 
    // Ideally prompt user if key is missing, but per instructions we use process.env.
    console.warn("API Key is missing");
  }
  return new GoogleGenAI({ apiKey: API_KEY });
};

export const streamHexagramInterpretation = async (
  lines: number[], 
  original: HexagramData, 
  transformed: HexagramData | undefined,
  userQuestion: string,
  onChunk: (text: string) => void
) => {
  const ai = getAIClient();
  const movingLines = lines.map((val, idx) => (val === 6 || val === 9) ? idx + 1 : null).filter(v => v !== null);
  
  const prompt = `
    Role: You are an I Ching (Book of Changes) master.
    Task: Interpret the following divination result for the user.
    
    User's Question: ${userQuestion || "General Fortune"}
    
    Original Hexagram: ${original.name} (${original.pinyin}) - ${original.nature}
    Hexagram Symbol (0=Yin, 1=Yang, bottom-to-top): ${original.symbol}
    
    Moving Lines (positions 1-6 from bottom): ${movingLines.length > 0 ? movingLines.join(', ') : 'None'}
    
    ${transformed ? `Transformed Hexagram: ${transformed.name} (${transformed.pinyin}) - ${transformed.nature}` : 'No transformation (static hexagram).'}
    
    Instructions:
    1. Provide the "Gua Ci" (Judgment) for the original hexagram concisely.
    2. If there are moving lines, explain the "Yao Ci" specific to those lines.
    3. Explain the transformation meaning if applicable.
    4. Directly answer the user's question based on this philosophy.
    5. Keep the tone wise, calm, and encouraging, but realistic. Traditional Chinese aesthetic in language.
    6. Use Markdown for formatting.
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.7,
      }
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    onChunk("\n[系统提示：解读服务暂时不可用，请检查网络或API配置]");
  }
};

export const streamChatResponse = async (
  history: ChatMessage[],
  currentMessage: string,
  context: string,
  onChunk: (text: string) => void
) => {
  const ai = getAIClient();
  
  // Format history for Gemini
  const geminiHistory = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  const systemInstruction = `
    You are an I Ching master conversing with a seeker.
    Context of current divination: ${context}.
    Keep answers profound yet accessible. Use Markdown.
  `;

  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      history: geminiHistory,
      config: { systemInstruction }
    });

    const resultStream = await chat.sendMessageStream({ message: currentMessage });

    for await (const chunk of resultStream) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Chat Error:", error);
    onChunk("抱歉，我暂时无法回答。");
  }
};