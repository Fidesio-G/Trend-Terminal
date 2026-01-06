
import { GoogleGenAI, Type } from "@google/genai";
import { Category, Scope, TrendStatus, TrendTopic, TopicDetail } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const fetchTrendingTopics = async (): Promise<TrendTopic[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "List 25 current trending topics across social media (X, TikTok, Reddit, Instagram, YouTube). Each topic must be 1-3 words max. Provide metadata including category, scope, trend score, source count, a brief history of scores (7 numbers), and social media impressions (estimated total counts for X, TikTok, Reddit, Instagram, YouTube).",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            category: { type: Type.STRING, enum: Object.values(Category) },
            scope: { type: Type.STRING, enum: Object.values(Scope) },
            score: { type: Type.NUMBER },
            percentageChange: { type: Type.NUMBER },
            sourceCount: { type: Type.NUMBER },
            history: { type: Type.ARRAY, items: { type: Type.NUMBER } },
            socialImpressions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: { type: Type.STRING, enum: ['X', 'TikTok', 'Reddit', 'Instagram', 'YouTube'] },
                  count: { type: Type.NUMBER }
                },
                required: ["platform", "count"]
              }
            }
          },
          required: ["topic", "category", "scope", "score", "percentageChange", "sourceCount", "history", "socialImpressions"]
        }
      }
    }
  });

  const rawData = JSON.parse(response.text || "[]");
  return rawData.map((item: any, index: number) => ({
    ...item,
    id: Math.random().toString(36).substr(2, 9),
    rank: index + 1,
    timestamp: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 2), // Last 2 hours
    status: item.score > 85 ? TrendStatus.Breaking : item.score > 60 ? TrendStatus.New : TrendStatus.Cooling,
    momentum: item.percentageChange > 0 ? 'up' : 'down'
  }));
};

export const fetchTopicDetail = async (topic: TrendTopic): Promise<TopicDetail> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide a detailed briefing for the social media trend: "${topic.topic}". Include a summary, geographic distribution (JSON list of regions and percentage), key sources (name, url, type), related topics, and a short timeline of events. Use search grounding for accuracy.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          geographicDistribution: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                region: { type: Type.STRING },
                value: { type: Type.NUMBER }
              }
            }
          },
          sources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                url: { type: Type.STRING },
                type: { type: Type.STRING }
              }
            }
          },
          relatedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
          timeline: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                event: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  const detailData = JSON.parse(response.text || "{}");
  return {
    ...topic,
    ...detailData
  };
};
