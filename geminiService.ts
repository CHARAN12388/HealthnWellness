
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, WellnessPlan } from "./types";

export async function generateWellnessPlan(profile: UserProfile): Promise<WellnessPlan> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";
  
  const prompt = `Act as an elite health coach and sports scientist. Generate a high-performance wellness plan for ${profile.name}.
  Metrics: ${profile.age}y, ${profile.gender}, ${profile.height}cm, ${profile.weight}kg.
  Goal: ${profile.goal} (Target: ${profile.targetWeight}kg), Activity: ${profile.activityLevel}, Diet: ${profile.dietaryPreference}.
  
  Output a JSON object with:
  - Precise BMI & Category
  - Daily Calorie/Hydration Targets
  - 4 Meals: Breakfast, Lunch, Snacks, and Dinner (EACH containing BOTH "veg" and "nonVeg" options)
  - 3 Specific Exercises. For each exercise, the "description" field MUST include a specific protocol: sets, reps, rest periods, and frequency (e.g., "3 sets of 12 reps, 60s rest, 4x per week").
  - 1 Recommended Sport based on their profile.
  - 5 Actionable daily health tips. Each tip MUST be categorized as EXACTLY one of: 'Weight Loss', 'Fitness', 'Nutrition', or 'Mental Well-being'.
    Include descriptive icon keywords (e.g., 'fire', 'water', 'heart', 'bolt', 'brain', 'sun', 'moon', 'shield') 
    AND a relevant URL to a Healthline, Mayo Clinic, or WebMD article for each tip.
  - An array "celebrityWisdoms" containing 3 items (Name, Quote, Role) from top REAL-LIFE celebrities.
  - 3 Real YouTube video resource links for their exercises. Ensure the URLs are valid and functional. Include a "thumbnail" URL for each video.`;

  const mealOptionSchema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      description: { type: Type.STRING },
      calories: { type: Type.NUMBER },
      macros: {
        type: Type.OBJECT,
        properties: {
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fats: { type: Type.NUMBER }
        },
        required: ["protein", "carbs", "fats"]
      }
    },
    required: ["name", "description", "calories", "macros"]
  };

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dailyCalorieTarget: { type: Type.NUMBER },
          bmi: { type: Type.NUMBER },
          bmiCategory: { type: Type.STRING },
          hydrationGoal: { type: Type.NUMBER },
          motivationalQuote: { type: Type.STRING },
          celebrityWisdoms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                quote: { type: Type.STRING },
                role: { type: Type.STRING }
              },
              required: ["name", "quote", "role"]
            }
          },
          recommendedVideos: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                thumbnail: { type: Type.STRING },
                duration: { type: Type.STRING },
                channel: { type: Type.STRING }
              },
              required: ["title", "url"]
            }
          },
          meals: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                veg: mealOptionSchema,
                nonVeg: mealOptionSchema
              },
              required: ["time", "veg", "nonVeg"]
            }
          },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                duration: { type: Type.STRING },
                type: { type: Type.STRING },
                intensity: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["name", "duration", "intensity", "description"]
            }
          },
          sportsSuggestion: { type: Type.STRING },
          tips: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                icon: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["category", "title", "content", "url"]
            }
          }
        },
        required: ["dailyCalorieTarget", "bmi", "bmiCategory", "meals", "exercises", "sportsSuggestion", "hydrationGoal", "tips", "celebrityWisdoms", "recommendedVideos"]
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("No response text");
    const result = JSON.parse(text) as WellnessPlan;
    
    result.tips = result.tips.map(t => {
      const keyword = t.icon.toLowerCase();
      let icon = '🧬';
      if (keyword.includes('water') || keyword.includes('droplet')) icon = '💧';
      else if (keyword.includes('fire') || keyword.includes('burn')) icon = '🔥';
      else if (keyword.includes('heart') || keyword.includes('love')) icon = '❤️';
      else if (keyword.includes('bolt') || keyword.includes('lightning')) icon = '⚡';
      else if (keyword.includes('brain') || keyword.includes('mind')) icon = '🧠';
      else if (keyword.includes('sun') || keyword.includes('day')) icon = '☀️';
      else if (keyword.includes('moon') || keyword.includes('sleep')) icon = '🌙';
      else if (keyword.includes('shield') || keyword.includes('guard')) icon = '🛡️';
      else if (keyword.includes('leaf') || keyword.includes('nature')) icon = '🍃';
      else if (keyword.includes('clock') || keyword.includes('time')) icon = '⏰';
      
      return { ...t, icon };
    });
    
    return result;
  } catch (error) {
    console.error("Health Plan Generation Error:", error);
    throw new Error("Failed to sync biological data. Please try again.");
  }
}
