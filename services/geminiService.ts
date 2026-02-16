
import { GoogleGenAI, Type } from "@google/genai";
import { UserGoals, ScheduleItem } from "../types";

export const generateSchedule = async (goals: UserGoals): Promise<ScheduleItem[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const workConstraint = goals.isFullTimeWork 
    ? "IMPORTANT: The candidate works FULL-TIME from 09:00 to 17:00. DO NOT schedule any study tasks during this window. Mark this window as 'Work'. Focus study blocks in the early morning (pre-9am) and evening (post-5pm)."
    : "The candidate is studying full-time. Distribute high-intensity blocks throughout the day.";

  const prompt = `Create a highly detailed, 24-hour daily routine for a candidate aiming to land a ${goals.targetRole} position at ${goals.targetCompany || 'a Top Tier Tech Company'}. 
  The candidate is at ${goals.experienceLevel} level and wants to focus on ${goals.focusArea}.
  ${workConstraint}

  Include specific time slots for:
  - Advanced Coding/LeetCode (specific topics)
  - ML Theory (Math, Stats, Papers)
  - Systems Design (Distributed systems, ML Infra)
  - Practical Projects (GitHub work)
  - Rest/Breaks/Meals (must be included for sustainability)
  - Sleep
  
  Format the output as a valid JSON array of objects. Each item must have a category from: Coding, ML Theory, Systems, Project, Break, Life, Work.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            startTime: { type: Type.STRING, description: "HH:MM format" },
            endTime: { type: Type.STRING, description: "HH:MM format" },
            task: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { 
              type: Type.STRING, 
              description: "Must be one of: Coding, ML Theory, Systems, Project, Break, Life, Work" 
            },
          },
          required: ["startTime", "endTime", "task", "description", "category"],
        },
      },
    },
  });

  try {
    const rawJson = response.text.trim();
    const data = JSON.parse(rawJson);
    return data.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      completed: false
    }));
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("Failed to generate schedule. Please try again.");
  }
};
