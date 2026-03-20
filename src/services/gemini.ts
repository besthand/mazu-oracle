import { GoogleGenAI, Type } from '@google/genai';
import { LotResult } from '../types';

export async function getLotInterpretation(lotNumber: number, question: string): Promise<LotResult> {
  // Initialize the Gemini API client
  // The API key is injected by AI Studio into process.env.GEMINI_API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

  const q = question.trim() || "無特定問題，求一般運勢與指引";
  
  const prompt = `
  你現在是台灣知名媽祖廟（如大甲鎮瀾宮或北港朝天宮）的解籤系統。
  信徒詢問的問題是：「${q}」
  信徒抽到的籤是：傳統媽祖六十甲子籤的第 ${lotNumber} 籤。

  請根據傳統六十甲子籤的內容，回覆以下 JSON 格式：
  - poem: 籤詩的四句（陣列，每句一段）
  - title: 籤詩的歷史典故或標題 (例如：薛丁山破收飛刀)
  - meaning: 傳統解曰 (簡單說明此籤吉凶與基本意涵，如：凡事大吉、婚姻可成等)
  - interpretation: 針對信徒的問題，給予慈悲、客觀且具啟發性的白話文建議與解答。語氣請保持溫和、安定人心，展現媽祖的慈悲。
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          poem: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "籤詩的四句"
          },
          title: { type: Type.STRING, description: "籤詩典故" },
          meaning: { type: Type.STRING, description: "傳統解曰" },
          interpretation: { type: Type.STRING, description: "白話文解答" }
        },
        required: ["poem", "title", "meaning", "interpretation"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate interpretation");
  }

  return JSON.parse(response.text) as LotResult;
}
