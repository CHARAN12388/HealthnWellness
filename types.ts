
export enum ActivityLevel {
  SEDENTARY = 'sedentary',
  LIGHT = 'light',
  MODERATE = 'moderate',
  ACTIVE = 'active',
  VERY_ACTIVE = 'very_active'
}

export enum Goal {
  LOSE_WEIGHT = 'lose_weight',
  MAINTAIN = 'maintain',
  GAIN_MUSCLE = 'gain_muscle',
  STAMINA = 'stamina'
}

export type DietaryPreference = 'veg' | 'nonVeg' | 'both';

// SectionType defines the valid navigation sections in the Health Dashboard
export type SectionType = 'home' | 'calories' | 'fitness' | 'alerts' | 'intelligence' | 'hydration';

// TipCategory defines the filter categories for health tips
export type TipCategory = 'All' | 'Weight Loss' | 'Fitness' | 'Nutrition' | 'Mental Well-being';

export interface UserProfile {
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number;
  weight: number;
  targetWeight: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  name: string;
  dietaryPreference: DietaryPreference;
  profilePic?: string;
}

export interface LoggedFood {
  id: string;
  name: string;
  calories: number;
  timestamp: string;
}

export interface LoggedWater {
  id: string;
  amount: number; // in Liters
  timestamp: string;
}

export interface HistoryEntry {
  date: string;
  weight: number;
  bmi: number;
  completedExercises?: string[];
  loggedCalories: number;
  loggedFoods: LoggedFood[];
  waterConsumed: number; // Total volume
  waterLogs: LoggedWater[];
  remindersCompletedCount?: number; // Added to track score pillars for history
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  unit: string;
  cuisine: 'Indian' | 'Chinese' | 'Western' | 'Global' | 'Snacks';
  defaultServing?: number;
}

export interface HealthTip {
  category: string;
  title: string;
  content: string;
  icon: string;
  url: string; // URL to a reference article
}

export interface VideoResource {
  title: string;
  thumbnail?: string;
  url: string;
  duration?: string;
  channel?: string;
}

export interface CelebrityWisdom {
  name: string;
  quote: string;
  role: string;
  imageUrl?: string;
}

export interface MealOption {
  name: string;
  description: string;
  calories: number;
  macros: {
    protein: number;
    carbs: number;
    fats: number;
  };
}

export interface Meal {
  time: string;
  veg: MealOption;
  nonVeg: MealOption;
}

export interface Exercise {
  name: string;
  duration: string;
  type: string;
  intensity: string;
  description: string;
  isCompleted?: boolean;
}

export interface WellnessPlan {
  dailyCalorieTarget: number;
  bmi: number;
  bmiCategory: string;
  meals: Meal[];
  exercises: Exercise[];
  sportsSuggestion: string;
  hydrationGoal: number;
  tips: HealthTip[];
  motivationalQuote: string;
  celebrityWisdoms: CelebrityWisdom[];
  recommendedVideos: VideoResource[];
}

export interface Reminder {
  id: string;
  type: 'water' | 'exercise' | 'sport' | 'meal';
  time: string;
  message: string;
  isCompleted: boolean;
}
