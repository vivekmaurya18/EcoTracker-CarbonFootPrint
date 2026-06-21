/**
 * AI Guide Module ("Aero") for Carbon Footprint Tracker.
 * Manages responses to pre-selected queries and keyword matching for custom user inputs.
 */

import { BENCHMARKS } from './insights.js';
import { GEMINI_API_KEY } from './gemini-config.js';

const KNOWLEDGE_BASE = {
  greetings: {
    uncalculated: "Hi, I'm Aero, your Eco-Assistant! 🌿 I can help you understand and reduce your ecological impact. I suggest starting by completing the Carbon Calculator so we can check your starting score!",
    calculated: (score) => `Welcome back! I see your current annual carbon footprint is **${score.toFixed(1)} tonnes**. ${score > BENCHMARKS.globalAverage ? "That is above the global average, but don't worry! We can work together to reduce it. How can I help you today?" : "Awesome score! You're doing better than average. What area would you like to optimize next?"}`
  },
  
  default: "I'm not quite sure about that specific question, but I'm learning! 🌿 You can ask me about **transportation**, **home energy**, **diet & food**, **waste/recycling**, or **global carbon benchmarks**.",

  keywords: [
    {
      keys: ['transport', 'car', 'vehicle', 'drive', 'flight', 'fly', 'commute', 'gasoline', 'gas', 'electric car', 'ev'],
      response: "🚗 **Transport Insights:** Transportation is typically the largest source of personal carbon emissions.\n\n* **Reduce driving:** Working remotely, carpooling, or biking can save ~150-200 kg CO2e per 1,000 miles avoided.\n* **Fly less:** One long-haul flight can produce more CO2 than an average person in many countries does all year. Try staycations or trains.\n* **Switch to EV:** Electric vehicles have 60-80% lower lifetime emissions than gasoline vehicles, even when powered by grid electricity."
    },
    {
      keys: ['food', 'diet', 'eat', 'vegan', 'vegetarian', 'meat', 'beef', 'chicken', 'pescatarian'],
      response: "🥗 **Diet & Food Insights:** Animal agriculture is highly resource-intensive.\n\n* **Go plant-based:** Transitioning to veganism can cut your food footprint by ~60% (saving up to 1.3 tonnes CO2e/year).\n* **Red meat reduction:** Beef produces about 10x more greenhouse gases per gram of protein than poultry and 30x more than beans.\n* **Avoid food waste:** One-third of all food produced is wasted. Composting and meal planning prevent landfill methane emissions."
    },
    {
      keys: ['energy', 'electricity', 'power', 'solar', 'heating', 'cooling', 'ac', 'coal', 'utilities', 'plug'],
      response: "⚡ **Household Energy Insights:**\n\n* **Unplug standby power:** 'Vampire draw' accounts for up to 10% of household energy. Use smart power strips.\n* **Upgrade to LEDs:** Swapping out old bulbs saves up to 75% of lighting electricity.\n* **Thermostat settings:** Lowering heating by 2°F in winter or raising AC by 2°F in summer saves ~300 kg CO2e annually.\n* **Go Solar:** Switching your home energy utility to a renewable grid provider is the most impactful single change you can make."
    },
    {
      keys: ['waste', 'recycle', 'shopping', 'plastic', 'buy', 'clothing', 'trash', 'compost', 'landfill'],
      response: "🛍️ **Consumption & Waste Insights:** Everything we buy carries a footprint from manufacturing and shipping.\n\n* **Conscious fashion:** The fashion industry accounts for 10% of global emissions. Buy secondhand, rent, or mend garments.\n* **Recycle properly:** Sorting plastics, metal, and glass saves raw materials. Recycling aluminium saves 95% of the energy needed to make new metal.\n* **Minimize packaging:** Buy in bulk and bring reusable produce bags to reduce plastic waste."
    },
    {
      keys: ['benchmark', 'average', 'us', 'global', 'paris', 'tonnes', 'score', 'compare', 'limit'],
      response: `📊 **Global Carbon Benchmarks:**\n\n* **US Average:** ~${BENCHMARKS.usAverage} tonnes CO2e per person annually.\n* **European Average:** ~6.8 tonnes CO2e per person.\n* **Global Average:** ~${BENCHMARKS.globalAverage} tonnes CO2e per person.\n* **Paris Agreement Target:** ~${BENCHMARKS.parisTarget} tonnes or less by 2030 to limit warming to 1.5°C.\n\n*Log daily actions on the Daily Log page to decrease your net footprint!*`
    },
    {
      keys: ['offset', 'tree', 'planting', 'neutral', 'buy offset', 'purchase'],
      response: "🌳 **Carbon Offsetting:** Offsetting involves funding environmental projects (like reforestation or wind farms) to balance out your emissions.\n\n* **Last resort:** Offsets should only be used *after* you have minimized your emissions as much as possible.\n* **High quality offsets:** Look for Gold Standard or VCS certified offsets to ensure project additionality and permanence."
    },
    {
      keys: ['how to', 'calculate', 'start', 'use', 'help', 'app', 'tracker', 'habits', 'xp', 'level'],
      response: "💡 **How to Use AeroCarbon:**\n\n1. **Calculate:** Head to the **Calculator** tab to evaluate your starting footprint.\n2. **Track:** Complete daily eco-actions under the **Daily Log** tab to earn XP and level up.\n3. **Unlock:** Check the **Badges** tab to view milestones you have achieved."
    }
  ]
};

export const AiGuide = {
  /**
   * Generates a welcome message based on the current state.
   * @param {Object} state 
   */
  getWelcomeMessage(state) {
    if (state.hasCalculated) {
      return KNOWLEDGE_BASE.greetings.calculated(state.footprint.total);
    } else {
      return KNOWLEDGE_BASE.greetings.uncalculated;
    }
  },

  /**
   * Evaluates user query and returns matching response.
   * Matches keywords in a case-insensitive manner.
   * @param {string} query 
   * @param {Object} state - current application state (for personalized stats)
   */
  async getResponse(query, state) {
    const cleanQuery = query.toLowerCase().trim();
    
    // Try Gemini first if API key is set
    const geminiReply = await this.getGeminiResponse(query);
    if (geminiReply) {
      return geminiReply;
    }
    
    // Check custom trigger for checking score review
    if (cleanQuery.includes('review') || cleanQuery.includes('my score') || cleanQuery.includes('my footprint')) {
      if (!state.hasCalculated) {
        return "You haven't run the calculator yet! Go to the **Calculator** tab so I can review your footprint details. 📊";
      }
      
      const { footprint } = state;
      let highestCategory = 'energy';
      let highestValue = footprint.categories.energy;
      
      Object.entries(footprint.categories).forEach(([cat, val]) => {
        if (val > highestValue) {
          highestValue = val;
          highestCategory = cat;
        }
      });
      
      return `🕵️ **Footprint Review:**\nYour footprint is **${footprint.total.toFixed(1)} tonnes** CO2e per year.\nYour highest emitting category is **${highestCategory.toUpperCase()}** at **${highestValue.toFixed(1)} tonnes**.\n\nI recommend focusing on the **${highestCategory}** tips. Try to checklist some matching activities on the **Daily Log** tab!`;
    }

    // Check pre-defined keyword matches
    for (const item of KNOWLEDGE_BASE.keywords) {
      const matched = item.keys.some(key => cleanQuery.includes(key));
      if (matched) {
        return item.response;
      }
    }

    return KNOWLEDGE_BASE.default;
  },

  /**
   * Calls Gemini API if API key is set.
   * @param {string} prompt User prompt.
   */
  async getGeminiResponse(prompt) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
      return null;
    }

    const systemInstruction = `You are Aero, an eco-assistant inside the AeroCarbon carbon footprint tracker app. 
You ONLY answer questions related to: carbon footprints, climate change, sustainability, renewable energy, 
eco-friendly habits, transport emissions, diet and food impact, waste/recycling, and global carbon benchmarks.
If the user asks about anything unrelated to these topics, politely decline and redirect them to ask about carbon or sustainability.
Keep answers concise, helpful, and actionable. Use bullet points where appropriate.`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        })
      });
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || null;
    } catch (e) {
      console.warn('Gemini request failed', e);
      return null;
    }
  },

  /**
   * Quick-question suggestion chips to show in the chat.
   */
  getSuggestions() {
    return [
      "Review my carbon score",
      "How to reduce transport?",
      "Global carbon averages?",
      "How to use this tracker?"
    ];
  }
};
