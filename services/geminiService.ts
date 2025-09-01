/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Chat } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

export const ai = new GoogleGenAI({ apiKey: API_KEY });

interface ChatSettings {
    systemInstruction: string;
    temperature: number;
}

/**
 * Creates and returns a new chat session instance.
 * @returns A Chat instance.
 */
export function createChatSession(settings: ChatSettings): Chat {
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: settings.systemInstruction,
      temperature: settings.temperature,
    }
  });
  return chat;
}
