
import { GoogleGenAI, Type } from "@google/genai";
import { CultureType, DialogueResult } from './types';

export class GeminiMusicService {
  async negotiateDialogue(
    userInput: string, 
    source: CultureType, 
    target: CultureType,
    lang: string
  ): Promise<DialogueResult> {
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const promptLang = lang === 'zh' ? 'Chinese' : 'English';

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `YOU ARE NOT A MUSIC GENERATOR. YOU ARE AN EPISTEMIC PROBE.
        Your primary duty is to expose the limits, uncertainties, and failures of your own musical understanding between ${source} and ${target} knowledge systems.

        USER INPUT: "${userInput}"

        EPISTEMIC CONTRACT:
        1. Separate what you understand, what you MISUNDERSTAND, and what you REFUSE to interpret.
        2. Even if confident, you MUST propose at least one possible misunderstanding.
        3. Do not optimize for correctness; optimize for epistemic transparency.
        4. Provide THREE distinct Structural Propositions. Each must assign an 'epistemic_state' from ["stable", "ambiguous", "conflicted", "refused"] to its components.
        5. End with questions that require HUMAN judgment, ethical positioning, or cultural responsibility.

        Output strictly in JSON matching the schema provided. Language: ${promptLang}.`,
      config: {
        thinkingConfig: { thinkingBudget: 25000 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            transparency: {
              type: Type.OBJECT,
              properties: {
                understood: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      element: { type: Type.STRING },
                      confidence: { type: Type.NUMBER },
                      reason: { type: Type.STRING }
                    }
                  }
                },
                misunderstood: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      element: { type: Type.STRING },
                      source_of_confusion: { type: Type.STRING },
                      alternative_readings: { type: Type.ARRAY, items: { type: Type.STRING } }
                    }
                  }
                },
                refused: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      element: { type: Type.STRING },
                      reason_for_refusal: { type: Type.STRING }
                    }
                  }
                },
                questions_for_humans: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["understood", "misunderstood", "refused", "questions_for_humans"]
            },
            proposals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  description: { type: Type.STRING },
                  tempo: { type: Type.INTEGER },
                  key: { type: Type.STRING },
                  epistemic_state: { type: Type.STRING, enum: ["stable", "ambiguous", "conflicted", "refused"] },
                  structuralTraces: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        pitch: { type: Type.STRING },
                        duration: { type: Type.NUMBER },
                        time: { type: Type.NUMBER },
                        intensity: { type: Type.NUMBER },
                        epistemic_state: { type: Type.STRING, enum: ["stable", "ambiguous", "conflicted", "refused"] }
                      }
                    }
                  },
                  temporalAnchors: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        pitches: { type: Type.ARRAY, items: { type: Type.STRING } },
                        duration: { type: Type.NUMBER },
                        time: { type: Type.NUMBER }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}') as DialogueResult;
  }
}
