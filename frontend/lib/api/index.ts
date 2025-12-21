/**
 * Main API module
 *
 * Re-exports all API functions from specialized modules for convenient access.
 */

// AI Generator API
export { generateDrink, generateDrinkImage, saveDrink } from "./ai-generator";

// Posts API
export { createPost } from "./posts";

// Taste Tracker API
export { getTasteProfiles, createTasteProfile, getRecommendations } from "./taste-tracker";
