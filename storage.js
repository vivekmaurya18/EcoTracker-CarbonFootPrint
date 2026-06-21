/**
 * Storage Utility for Carbon Footprint Tracker
 * Manages client-side persistent state using localStorage.
 */

const STORAGE_KEY = 'carbon_tracker_state_v1';

const DEFAULT_STATE = {
  hasCalculated: false,
  inputs: {
    // Household Energy
    electricity: 300, // kWh per month
    gas: 50, // therms or equivalent per month
    renewable: 0, // % renewable energy
    
    // Transport
    carDistance: 100, // miles per week
    carType: 'gas-medium', // electric, hybrid, gas-small, gas-medium, gas-large
    publicTransport: 20, // miles per week
    flights: 2, // flights per year (short/medium haul average)
    
    // Diet & Food
    dietType: 'omnivore', // vegan, vegetarian, pescatarian, flexitarian, omnivore, meat-heavy
    localFood: 2, // 1 to 5 index (importance of local/seasonal food)
    
    // Shopping & Waste
    shoppingHabits: 'average', // minimalist, average, consumerist
    wasteRecycling: 'partial' // none, partial, full
  },
  footprint: {
    total: 0, // in metric tonnes CO2e/year
    categories: {
      energy: 0,
      transport: 0,
      diet: 0,
      waste: 0
    }
  },
  habits: {
    completed: {}, // Date string 'YYYY-MM-DD' -> Array of habit IDs
    streak: 0,
    lastActiveDate: null // 'YYYY-MM-DD'
  },
  stats: {
    xp: 0,
    level: 1,
    points: 0,
    totalSavedKg: 0 // carbon saved in kg
  },
  badges: [] // Array of badge IDs
};

export const Storage = {
  /**
   * Load the application state from localStorage
   * @returns {Object} Application state
   */
  loadState() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        this.saveState(DEFAULT_STATE);
        return DEFAULT_STATE;
      }
      
      const parsed = JSON.parse(data);
      // Merge with default state to handle any new fields added in updates
      return {
        ...DEFAULT_STATE,
        ...parsed,
        inputs: { ...DEFAULT_STATE.inputs, ...parsed.inputs },
        footprint: { ...DEFAULT_STATE.footprint, ...parsed.footprint },
        habits: { ...DEFAULT_STATE.habits, ...parsed.habits },
        stats: { ...DEFAULT_STATE.stats, ...parsed.stats },
        badges: parsed.badges || []
      };
    } catch (e) {
      console.error('Error loading state from localStorage', e);
      return DEFAULT_STATE;
    }
  },

  /**
   * Save the application state to localStorage
   * @param {Object} state - Application state
   */
  saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Error saving state to localStorage', e);
    }
  },

  /**
   * Reset all data to defaults
   */
  clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return DEFAULT_STATE;
    } catch (e) {
      console.error('Error clearing storage', e);
      return DEFAULT_STATE;
    }
  }
};
