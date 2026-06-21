/**
 * Daily Habits module for Carbon Footprint Tracker.
 * Manages daily low-carbon actions, XP progression, level calculations, and streak tracking.
 */

export const HABITS = [
  {
    id: 'habit-commute',
    title: 'Car-Free Commute',
    desc: 'Walked, cycled, carpooled, or took public transport instead of driving alone.',
    category: 'transport',
    impact: 'high',
    co2SavedKg: 4.5,
    xp: 40
  },
  {
    id: 'habit-diet',
    title: 'Eat Plant-Based',
    desc: 'Ate purely plant-based (vegan) or vegetarian meals today.',
    category: 'diet',
    impact: 'high',
    co2SavedKg: 3.6,
    xp: 35
  },
  {
    id: 'habit-foodwaste',
    title: 'Zero Food Waste',
    desc: 'Composted scraps, bought only what was needed, or cleared all leftovers.',
    category: 'diet',
    impact: 'medium',
    co2SavedKg: 1.2,
    xp: 15
  },
  {
    id: 'habit-shower',
    title: 'Micro Shower (< 5 min)',
    desc: 'Kept shower under 5 minutes to conserve hot water and heating energy.',
    category: 'energy',
    impact: 'medium',
    co2SavedKg: 0.9,
    xp: 20
  },
  {
    id: 'habit-laundry',
    title: 'Cold Wash & Line Dry',
    desc: 'Washed laundry in cold water and hung it to dry instead of using a dryer.',
    category: 'energy',
    impact: 'medium',
    co2SavedKg: 1.8,
    xp: 25
  },
  {
    id: 'habit-electronics',
    title: 'Vampire Power Shutdown',
    desc: 'Unplugged unused chargers, screens, and appliances to cut standby power.',
    category: 'energy',
    impact: 'low',
    co2SavedKg: 0.3,
    xp: 10
  },
  {
    id: 'habit-reusable',
    title: 'Say No to Single-Use',
    desc: 'Used a reusable water bottle, coffee cup, and shopping bags all day.',
    category: 'waste',
    impact: 'low',
    co2SavedKg: 0.5,
    xp: 10
  },
  {
    id: 'habit-noshop',
    title: 'Buy Nothing Day',
    desc: 'Avoided buying any new clothes, gadgets, or physical products today.',
    category: 'waste',
    impact: 'medium',
    co2SavedKg: 2.5,
    xp: 25
  }
];

export const Achievements = {
  badges: [
    {
      id: 'badge-first-calc',
      name: 'Eco Awoken',
      desc: 'Completed your first carbon calculation.',
      icon: '🌱',
      condition: (state) => state.hasCalculated
    },
    {
      id: 'badge-streak-3',
      name: 'Eco Habitual',
      desc: 'Maintain a daily habit logging streak of 3 days.',
      icon: '🔥',
      condition: (state) => state.habits.streak >= 3
    },
    {
      id: 'badge-streak-7',
      name: 'Green Guardian',
      desc: 'Maintain a daily habit logging streak of 7 days.',
      icon: '🌳',
      condition: (state) => state.habits.streak >= 7
    },
    {
      id: 'badge-saved-50',
      name: 'Carbon Slasher',
      desc: 'Save a cumulative total of 50 kg of CO2.',
      icon: '⚡',
      condition: (state) => state.stats.totalSavedKg >= 50
    },
    {
      id: 'badge-saved-200',
      name: 'Earth Savior',
      desc: 'Save a cumulative total of 200 kg of CO2.',
      icon: '🌍',
      condition: (state) => state.stats.totalSavedKg >= 200
    },
    {
      id: 'badge-level-5',
      name: 'Sustain Elite',
      desc: 'Reach Level 5 through eco actions.',
      icon: '👑',
      condition: (state) => state.stats.level >= 5
    }
  ],

  /**
   * Evaluates if any new badges are unlocked based on state.
   * Returns an array of newly unlocked badge objects.
   * @param {Object} state - Current application state
   * @returns {Array} List of newly unlocked badge objects
   */
  checkUnlocked(state) {
    const newlyUnlocked = [];
    const currentUnlockedIds = state.badges || [];
    
    this.badges.forEach(badge => {
      if (!currentUnlockedIds.includes(badge.id)) {
        if (badge.condition(state)) {
          newlyUnlocked.push(badge);
        }
      }
    });
    
    return newlyUnlocked;
  }
};

export const HabitsHelper = {
  /**
   * Get XP required to reach next level
   * Formula: level * 100
   * @param {number} currentLevel 
   * @returns {number} Required XP
   */
  getXPForNextLevel(currentLevel) {
    return currentLevel * 100;
  },

  /**
   * Adds XP and handles level up logic.
   * Returns { newXp, newLevel, leveledUp: boolean }
   * @param {number} currentXp 
   * @param {number} currentLevel 
   * @param {number} xpToAdd 
   */
  addXP(currentXp, currentLevel, xpToAdd) {
    let xp = currentXp + xpToAdd;
    let level = currentLevel;
    let leveledUp = false;
    
    while (xp >= this.getXPForNextLevel(level)) {
      xp -= this.getXPForNextLevel(level);
      level++;
      leveledUp = true;
    }
    
    return { xp, level, leveledUp };
  },

  /**
   * Helper to format a date key for our habits logs
   * @param {Date} date 
   * @returns {string} 'YYYY-MM-DD' format
   */
  getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * Update habit streak based on active log date.
   * If last active date is yesterday, streak increases or stays.
   * If today, streak stays.
   * If older than yesterday, streak resets to 1 (or 0 if they haven't completed anything today).
   * @param {Object} state - Application state
   */
  updateStreak(state) {
    const todayStr = this.getDateKey(new Date());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = this.getDateKey(yesterday);
    
    const lastActive = state.habits.lastActiveDate;
    
    if (!lastActive) {
      // First time completing anything
      state.habits.streak = 1;
    } else if (lastActive === yesterdayStr) {
      // Maintained streak
      state.habits.streak += 1;
    } else if (lastActive === todayStr) {
      // Completed another action today - no streak increase, but kept
      if (state.habits.streak === 0) {
        state.habits.streak = 1;
      }
    } else {
      // Streak broken
      state.habits.streak = 1;
    }
    
    state.habits.lastActiveDate = todayStr;
  }
};
