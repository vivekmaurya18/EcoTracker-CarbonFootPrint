/**
 * Insights and Recommendations Module for Carbon Footprint Tracker.
 * Compares user data to global benchmarks and generates personalized suggestions.
 */

export const BENCHMARKS = {
  usAverage: 15.5,    // tonnes CO2e/year
  globalAverage: 4.7, // tonnes CO2e/year
  parisTarget: 2.0    // tonnes CO2e/year (target to limit warming to 1.5°C)
};

export const InsightsEngine = {
  /**
   * Generates feedback and comparison text based on total footprint.
   * @param {number} totalFootprint 
   */
  getComparison(totalFootprint) {
    if (totalFootprint === 0) {
      return {
        text: 'Calculate your carbon footprint to see how you compare to global averages.',
        class: 'neutral',
        comparisonPct: 0,
        benchmark: 'global'
      };
    }
    
    // Compare to global average
    if (totalFootprint > BENCHMARKS.globalAverage) {
      const diffPct = Math.round(((totalFootprint - BENCHMARKS.globalAverage) / BENCHMARKS.globalAverage) * 100);
      return {
        text: `Your footprint is ${diffPct}% higher than the global average (${BENCHMARKS.globalAverage} tonnes).`,
        class: 'worse',
        comparisonPct: diffPct,
        benchmark: 'global'
      };
    } else {
      const diffPct = Math.round(((BENCHMARKS.globalAverage - totalFootprint) / BENCHMARKS.globalAverage) * 100);
      return {
        text: `Amazing! Your footprint is ${diffPct}% lower than the global average (${BENCHMARKS.globalAverage} tonnes).`,
        class: 'better',
        comparisonPct: diffPct,
        benchmark: 'global'
      };
    }
  },

  /**
   * Generates a list of targeted suggestions based on user inputs and category totals.
   * @param {Object} state - The application state
   * @returns {Array} List of recommendation objects
   */
  generateRecommendations(state) {
    const recommendations = [];
    const { footprint, inputs } = state;
    
    if (!state.hasCalculated) {
      return [
        {
          id: 'rec-calc',
          title: 'Complete the Calculator',
          desc: 'Provide your energy, transport, and consumption details to unlock personalized, data-backed insights.',
          type: 'info',
          icon: '📊'
        }
      ];
    }

    // 1. Check home energy category
    if (footprint.categories.energy > 3.0) {
      recommendations.push({
        id: 'rec-energy-solar',
        title: 'Consider a Clean Energy Supplier',
        desc: `Your home energy footprint is ${footprint.categories.energy} tonnes. Switching to a 100% green energy plan or installing solar panels could save you up to ${Math.round(inputs.electricity * 12 * 0.0004 * 1000)} kg of CO2e annually.`,
        type: 'warning',
        icon: '☀️'
      });
    }
    
    if (inputs.electricity > 400) {
      recommendations.push({
        id: 'rec-energy-led',
        title: 'Upgrade to Smart/LED Lighting',
        desc: 'Electricity usage is high. Swapping incandescent bulbs for LEDs and using smart strips to fully shut down standby appliances can trim up to 10% off your electricity footprint.',
        type: 'info',
        icon: '💡'
      });
    }

    // 2. Check Transport category
    if (footprint.categories.transport > 4.0) {
      recommendations.push({
        id: 'rec-transport-car',
        title: 'Optimize Daily Commuting',
        desc: `Transport accounts for ${footprint.categories.transport} tonnes. Carpooling, taking public transit, or cycling just 2 days a week can reduce your transport emissions by over 25% (saving around ${Math.round(inputs.carDistance * 52 * 0.00016 * 0.25 * 1000)} kg CO2e/year).`,
        type: 'warning',
        icon: '🚲'
      });
    }
    
    if (inputs.flights > 3) {
      recommendations.push({
        id: 'rec-transport-flights',
        title: 'Limit Long-Haul Air Travel',
        desc: `You take ${inputs.flights} flights yearly. Flight emissions accumulate rapidly. Substituting one flight with train travel or vacationing closer to home saves ~450 kg CO2e per flight avoided.`,
        type: 'warning',
        icon: '✈️'
      });
    }
    
    if (inputs.carDistance > 80 && inputs.carType.includes('gas')) {
      recommendations.push({
        id: 'rec-transport-ev',
        title: 'Transition to Hybrid or Electric',
        desc: 'You drive a gasoline vehicle frequently. Upgrading to a hybrid or electric vehicle in the future will slash your vehicle emissions by 50% to 75% per mile.',
        type: 'info',
        icon: '🔋'
      });
    }

    // 3. Diet Recommendations
    if (inputs.dietType === 'meat-heavy' || inputs.dietType === 'omnivore') {
      const meatSaved = inputs.dietType === 'meat-heavy' ? 1.8 : 1.1;
      recommendations.push({
        id: 'rec-diet-meat',
        title: 'Try Meatless Mondays',
        desc: `Your current diet generates around ${footprint.categories.diet} tonnes. Committing to plant-based meals just 2-3 days a week can lower your food emissions by up to ${Math.round(meatSaved * 0.3 * 1000)} kg CO2e/year.`,
        type: 'warning',
        icon: '🥗'
      });
    }
    
    if (inputs.localFood === 1) {
      recommendations.push({
        id: 'rec-diet-local',
        title: 'Support Local & Seasonal Produce',
        desc: 'Buying imported out-of-season food carries a heavy transport footprint. Shopping at farmer markets or buying regional seasonal products lowers food miles.',
        type: 'info',
        icon: '🍎'
      });
    }

    // 4. Shopping and Waste Recommendations
    if (inputs.shoppingHabits === 'consumerist') {
      recommendations.push({
        id: 'rec-waste-shopping',
        title: 'Practice Conscious Consumption',
        desc: 'High retail volume increases manufacturing footprint. Renting, buying secondhand, and repairing goods extends product lifespans and decreases raw material demand.',
        type: 'warning',
        icon: '♻️'
      });
    }
    
    if (inputs.wasteRecycling === 'none') {
      recommendations.push({
        id: 'rec-waste-recycling',
        title: 'Set Up Home Sorting Stations',
        desc: 'Composting food waste and recycling plastics, paper, and glass prevents organic decay in landfills, reducing methane and saving up to 350 kg CO2e/year.',
        type: 'info',
        icon: '🗑️'
      });
    }

    // fallback / positive reinforcement if footprint is very low
    if (footprint.total > 0 && footprint.total < BENCHMARKS.parisTarget) {
      recommendations.unshift({
        id: 'rec-champion',
        title: 'Climate Champion!',
        desc: `Your footprint (${footprint.total} tonnes) matches or beats the Paris Agreement target of 2.0 tonnes! Share your habits with friends and family to help scale your impact.`,
        type: 'success',
        icon: '🏆'
      });
    }

    // Sort: warnings first, then success, then info
    const order = { 'warning': 1, 'success': 2, 'info': 3 };
    return recommendations.sort((a, b) => order[a.type] - order[b.type]);
  }
};
