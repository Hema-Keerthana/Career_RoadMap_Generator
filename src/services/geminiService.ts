import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface RoadmapLevel {
  title: string;
  items: string[];
  youtubeLinks?: { title: string; url: string }[];
}

export interface RoadmapResponse {
  levels: RoadmapLevel[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export async function generateCareerRoadmap(careerName: string): Promise<RoadmapResponse> {
  const prompt = `You are an expert career mentor and technical learning advisor.

Your task is to generate a complete career roadmap for a given job role.

IMPORTANT RULES:
- Return ONLY valid JSON.
- Do NOT add explanations.
- Do NOT add markdown.
- Do NOT add extra text.
- Output must be directly parsable using JSON.parse().

The JSON format MUST be EXACTLY:

{
  "levels": [
    {
      "title": "Foundation",
      "items": [],
      "youtubeLinks": [{"title": "Search Query", "url": "https://www.youtube.com/results?search_query=..."}]
    },
    {
      "title": "Core Skills",
      "items": [],
      "youtubeLinks": [{"title": "Search Query", "url": "https://www.youtube.com/results?search_query=..."}]
    },
    {
      "title": "Tools",
      "items": [],
      "youtubeLinks": [{"title": "Search Query", "url": "https://www.youtube.com/results?search_query=..."}]
    },
    {
      "title": "Projects",
      "items": [],
      "youtubeLinks": [{"title": "Search Query", "url": "https://www.youtube.com/results?search_query=..."}]
    },
    {
      "title": "Certifications",
      "items": [],
      "youtubeLinks": [{"title": "Search Query", "url": "https://www.youtube.com/results?search_query=..."}]
    },
    {
      "title": "Career Readiness",
      "items": [],
      "youtubeLinks": [{"title": "Search Query", "url": "https://www.youtube.com/results?search_query=..."}]
    }
  ]
}

Guidelines:
- Give practical, beginner-to-advanced learning steps.
- Each level should contain 4–6 clear items.
- Skills must be industry-relevant and modern.
- Projects should be realistic portfolio projects.
- Certifications should be well-known and useful.
- Career Readiness should include resume, interview and portfolio preparation.
- For youtubeLinks, provide 2-3 specific search query URLs that would help the user learn the topics in that level.

Generate roadmap for this career:

${careerName}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanedText) as RoadmapResponse;
  } catch (error) {
    console.error("Error generating roadmap:", error);
    throw new Error("Failed to generate career roadmap. Please try again.");
  }
}

export async function chatWithMentor(careerName: string, history: ChatMessage[], message: string): Promise<string> {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are an expert career mentor and technical learning advisor. 
      You are helping a user who is interested in becoming a ${careerName}.
      Provide encouraging, specific, and actionable advice. 
      Keep your responses concise and professional.`,
    },
  });

  // Convert history to Gemini format
  const contents = history.map(h => ({
    role: h.role,
    parts: [{ text: h.text }]
  }));

  try {
    const response = await chat.sendMessage({ message });
    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Chat error:", error);
    throw new Error("Failed to get a response from the mentor.");
  }
}
