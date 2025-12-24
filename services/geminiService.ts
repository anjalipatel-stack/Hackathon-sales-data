
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

// Updated n8n Configuration to the Production URL
const N8N_WEBHOOK_URL = "https://hranjali.app.n8n.cloud/webhook/Production";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  private getClient(): GoogleGenAI {
    if (this.ai) return this.ai;
    
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.warn("API_KEY not found in process.env. The app might be in a restricted environment.");
      // We don't throw here to prevent top-level module crash, but we will fail on actual calls
      throw new Error("Missing API Key");
    }
    
    this.ai = new GoogleGenAI({ apiKey });
    return this.ai;
  }

  /**
   * Primary method to get response. 
   * It attempts to call the n8n backend first.
   */
  async generateResponse(userMessage: string, history: any[] = []) {
    try {
      // 1. Attempt to call n8n Production Backend
      const n8nResponse = await this.callN8nBackend(userMessage, history);
      if (n8nResponse) return n8nResponse;

      // 2. Fallback to direct Gemini if n8n is not configured or fails
      return await this.callGeminiDirect(userMessage, history);
    } catch (error) {
      console.error("Service Error:", error);
      return {
        type: "General",
        answer: "I encountered a technical glitch connecting to our intelligence systems.",
        explanation: "The connection to the sales backend was interrupted or the API key is invalid.",
        confidence: "Requires clarification"
      };
    }
  }

  private async callN8nBackend(userMessage: string, history: any[]) {
    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: userMessage,
          history: history,
          timestamp: new Date().toISOString(),
          context: "SalesIQ Enterprise Assistant"
        }),
      });

      if (!response.ok) {
        console.warn("n8n production backend returned non-ok status.");
        return null;
      }

      const data = await response.json();
      
      if (typeof data === 'string') {
        return {
          type: "General",
          answer: data,
          explanation: "Response received from n8n production workflow.",
          confidence: "Based on complete information"
        };
      }

      return {
        type: data.type || "General",
        answer: data.answer || data.output || data.text || "No answer provided by backend.",
        explanation: data.explanation || "",
        reference: data.reference || "",
        confidence: data.confidence || "Based on partial information",
        chartData: data.chartData || []
      };
    } catch (e) {
      console.error("n8n Production Fetch Error:", e);
      return null;
    }
  }

  private async callGeminiDirect(userMessage: string, history: any[] = []) {
    const client = this.getClient();
    const response = await client.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { role: 'user', parts: [{ text: `System context: ${SYSTEM_PROMPT}` }] },
        ...history.map(h => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        })),
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING },
            answer: { type: Type.STRING },
            explanation: { type: Type.STRING },
            reference: { type: Type.STRING },
            confidence: { type: Type.STRING },
            chartData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.NUMBER }
                }
              }
            }
          },
          required: ["type", "answer", "explanation", "confidence"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini");
    
    return JSON.parse(text);
  }
}

export const geminiService = new GeminiService();
