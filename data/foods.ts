
import { FoodItem } from "../types";

export const FOOD_DATABASE: FoodItem[] = [
  // Indian
  { id: 'in1', name: 'Paneer Butter Masala', calories: 350, unit: 'serving', cuisine: 'Indian', defaultServing: 1 },
  { id: 'in2', name: 'Chicken Biryani', calories: 450, unit: 'bowl', cuisine: 'Indian', defaultServing: 1 },
  { id: 'in3', name: 'Masala Dosa', calories: 120, unit: 'piece', cuisine: 'Indian', defaultServing: 1 },
  { id: 'in4', name: 'Dal Tadka', calories: 180, unit: 'bowl', cuisine: 'Indian', defaultServing: 1 },
  { id: 'in5', name: 'Roti / Chapati', calories: 85, unit: 'piece', cuisine: 'Indian', defaultServing: 2 },
  { id: 'in6', name: 'Butter Naan', calories: 260, unit: 'piece', cuisine: 'Indian', defaultServing: 1 },
  { id: 'in7', name: 'Palak Paneer', calories: 290, unit: 'serving', cuisine: 'Indian', defaultServing: 1 },
  
  // Chinese
  { id: 'cn1', name: 'Vegetable Fried Rice', calories: 240, unit: 'bowl', cuisine: 'Chinese', defaultServing: 1 },
  { id: 'cn2', name: 'Chicken Hakka Noodles', calories: 280, unit: 'bowl', cuisine: 'Chinese', defaultServing: 1 },
  { id: 'cn3', name: 'Kung Pao Chicken', calories: 320, unit: 'serving', cuisine: 'Chinese', defaultServing: 1 },
  { id: 'cn4', name: 'Dim Sum (Steamed)', calories: 45, unit: 'piece', cuisine: 'Chinese', defaultServing: 4 },
  { id: 'cn5', name: 'Spring Roll', calories: 150, unit: 'piece', cuisine: 'Chinese', defaultServing: 2 },
  { id: 'cn6', name: 'Manchurian (Gravy)', calories: 210, unit: 'bowl', cuisine: 'Chinese', defaultServing: 1 },

  // Western
  { id: 'ws1', name: 'Grilled Chicken Breast', calories: 165, unit: 'serving', cuisine: 'Western', defaultServing: 1 },
  { id: 'ws2', name: 'Margherita Pizza Slice', calories: 250, unit: 'slice', cuisine: 'Western', defaultServing: 2 },
  { id: 'ws3', name: 'Beef Burger (Classic)', calories: 480, unit: 'burger', cuisine: 'Western', defaultServing: 1 },
  { id: 'ws4', name: 'Caesar Salad', calories: 190, unit: 'bowl', cuisine: 'Western', defaultServing: 1 },
  { id: 'ws5', name: 'Penne Arrabiata', calories: 310, unit: 'bowl', cuisine: 'Western', defaultServing: 1 },
  { id: 'ws6', name: 'Steak (Sirloin)', calories: 420, unit: 'serving', cuisine: 'Western', defaultServing: 1 },
  { id: 'ws7', name: 'Club Sandwich', calories: 340, unit: 'sandwich', cuisine: 'Western', defaultServing: 1 },

  // Global / Healthy
  { id: 'gl1', name: 'Quinoa Bowl', calories: 220, unit: 'bowl', cuisine: 'Global', defaultServing: 1 },
  { id: 'gl2', name: 'Greek Yogurt', calories: 100, unit: 'cup', cuisine: 'Global', defaultServing: 1 },
  { id: 'gl3', name: 'Avocado Toast', calories: 250, unit: 'slice', cuisine: 'Global', defaultServing: 1 },
  { id: 'gl4', name: 'Fruit Salad', calories: 95, unit: 'bowl', cuisine: 'Global', defaultServing: 1 },
  { id: 'gl5', name: 'Boiled Egg', calories: 78, unit: 'piece', cuisine: 'Global', defaultServing: 2 },
];
