/**
 * Calculator module for Carbon Footprint Tracker.
 * Manages the multi-step questionnaire rendering, state, and calculation logic.
 */

// Emission Factors (CO2e in metric tonnes per unit per year)
const FACTORS = {
  electricityKwh: 0.0004, // 0.4 kg CO2e per kWh
  gasTherm: 0.0053,      // 5.3 kg CO2e per therm
  
  // Transport (per mile)
  carTypes: {
    'electric': 0.00005, // 0.05 kg CO2e/mile
    'hybrid': 0.00008,   // 0.08 kg CO2e/mile
    'gas-small': 0.00012, // 0.12 kg CO2e/mile
    'gas-medium': 0.00016, // 0.16 kg CO2e/mile
    'gas-large': 0.00022  // 0.22 kg CO2e/mile
  },
  publicTransportMile: 0.00006, // 0.06 kg CO2e/mile
  flightAvg: 0.45, // 450 kg CO2e per short/medium flight

  // Diet (tonnes per year)
  diet: {
    'vegan': 1.4,
    'vegetarian': 1.6,
    'pescatarian': 1.9,
    'flexitarian': 2.2,
    'omnivore': 2.7,
    'meat-heavy': 3.4
  },
  
  // Shopping & Waste (tonnes per year)
  shopping: {
    'minimalist': 0.6,
    'average': 1.4,
    'consumerist': 2.4
  },
  recyclingReduction: {
    'none': 0,
    'partial': -0.15,
    'full': -0.35
  }
};

export const Calculator = {
  // Define steps
  steps: [
    {
      id: 'step-energy',
      title: 'Household Energy',
      icon: '⚡',
      questions: [
        {
          key: 'electricity',
          label: 'Monthly Electricity Consumption',
          sublabel: 'How much electricity does your household use in a month?',
          type: 'range',
          min: 0,
          max: 1200,
          step: 50,
          unit: 'kWh',
          defaultValue: 300
        },
        {
          key: 'gas',
          label: 'Monthly Natural Gas / Heating',
          sublabel: 'How much gas does your household use in a month?',
          type: 'range',
          min: 0,
          max: 200,
          step: 10,
          unit: 'therms/units',
          defaultValue: 50
        },
        {
          key: 'renewable',
          label: 'Clean Energy Share',
          sublabel: 'What percentage of your electricity comes from renewable sources?',
          type: 'range',
          min: 0,
          max: 100,
          step: 10,
          unit: '%',
          defaultValue: 0
        }
      ]
    },
    {
      id: 'step-travel',
      title: 'Transportation',
      icon: '🚗',
      questions: [
        {
          key: 'carDistance',
          label: 'Weekly Driving Distance',
          sublabel: 'How many miles do you drive (as driver or passenger) per week?',
          type: 'range',
          min: 0,
          max: 600,
          step: 20,
          unit: 'miles',
          defaultValue: 100
        },
        {
          key: 'carType',
          label: 'Primary Vehicle Engine Type',
          sublabel: 'What type of fuel/engine does your primary vehicle use?',
          type: 'options',
          defaultValue: 'gas-medium',
          options: [
            { value: 'electric', label: 'Electric', icon: '🔋' },
            { value: 'hybrid', label: 'Hybrid', icon: '🔌' },
            { value: 'gas-small', label: 'Gas (Small)', icon: '🚗' },
            { value: 'gas-medium', label: 'Gas (Medium)', icon: '🚙' },
            { value: 'gas-large', label: 'Gas (SUV/Large)', icon: '🚛' }
          ]
        },
        {
          key: 'publicTransport',
          label: 'Weekly Public Transit Distance',
          sublabel: 'How many miles do you travel via train, bus, or subway per week?',
          type: 'range',
          min: 0,
          max: 300,
          step: 10,
          unit: 'miles',
          defaultValue: 20
        },
        {
          key: 'flights',
          label: 'Annual Round-trip Flights',
          sublabel: 'How many flights do you take in an average year?',
          type: 'range',
          min: 0,
          max: 20,
          step: 1,
          unit: 'flights',
          defaultValue: 2
        }
      ]
    },
    {
      id: 'step-diet',
      title: 'Diet & Agriculture',
      icon: '🥗',
      questions: [
        {
          key: 'dietType',
          label: 'Primary Diet Style',
          sublabel: 'Choose the option that best describes your eating habits:',
          type: 'options',
          defaultValue: 'omnivore',
          options: [
            { value: 'vegan', label: 'Vegan', icon: '🌱' },
            { value: 'vegetarian', label: 'Vegetarian', icon: '🧀' },
            { value: 'pescatarian', label: 'Pescatarian', icon: '🐟' },
            { value: 'flexitarian', label: 'Flexitarian (Low Meat)', icon: '🍗' },
            { value: 'omnivore', label: 'Average Omnivore', icon: '🍔' },
            { value: 'meat-heavy', label: 'Meat Lover', icon: '🥩' }
          ]
        },
        {
          key: 'localFood',
          label: 'Local & Seasonal Purchasing',
          sublabel: 'How often do you make an effort to buy locally grown and seasonal food?',
          type: 'options',
          defaultValue: 2,
          options: [
            { value: 1, label: 'Rarely', icon: '✈️' },
            { value: 3, label: 'Sometimes', icon: '🛒' },
            { value: 5, label: 'Almost Always', icon: '👩‍🌾' }
          ]
        }
      ]
    },
    {
      id: 'step-waste',
      title: 'Consumption & Waste',
      icon: '🛍️',
      questions: [
        {
          key: 'shoppingHabits',
          label: 'General Shopping Style',
          sublabel: 'How would you rate your monthly retail purchasing (clothing, electronics, goods)?',
          type: 'options',
          defaultValue: 'average',
          options: [
            { value: 'minimalist', label: 'Minimalist (Essential)', icon: '📦' },
            { value: 'average', label: 'Moderate Buyer', icon: '🛍️' },
            { value: 'consumerist', label: 'frequent Shopper', icon: '💎' }
          ]
        },
        {
          key: 'wasteRecycling',
          label: 'Waste Recycling Habits',
          sublabel: 'How thoroughly does your household recycle and compost waste?',
          type: 'options',
          defaultValue: 'partial',
          options: [
            { value: 'none', label: 'No Recycling', icon: '🗑️' },
            { value: 'partial', label: 'Recycle Paper/Cans', icon: '♻️' },
            { value: 'full', label: 'Recycle & Compost', icon: '🍎' }
          ]
        }
      ]
    }
  ],

  /**
   * Calculates the footprint based on input values.
   * Returns category breakdown and total tonnes of CO2e per year.
   * @param {Object} inputs 
   * @returns {Object} Footprint metrics
   */
  calculate(inputs) {
    // 1. Household Energy Calculation
    // Electricity (kWh/month) * 12 months * Factor. Subtract renewable offset.
    const rawElectricity = inputs.electricity * 12 * FACTORS.electricityKwh;
    const renewableOffset = rawElectricity * (inputs.renewable / 100);
    const electricityFootprint = Math.max(0, rawElectricity - renewableOffset);
    const gasFootprint = inputs.gas * 12 * FACTORS.gasTherm;
    const energyTotal = parseFloat((electricityFootprint + gasFootprint).toFixed(2));

    // 2. Transport Calculation
    const carAnnualMiles = inputs.carDistance * 52;
    const carFactor = FACTORS.carTypes[inputs.carType] || FACTORS.carTypes['gas-medium'];
    const carFootprint = carAnnualMiles * carFactor;
    
    const transitAnnualMiles = inputs.publicTransport * 52;
    const transitFootprint = transitAnnualMiles * FACTORS.publicTransportMile;
    
    const flightFootprint = inputs.flights * FACTORS.flightAvg;
    const transportTotal = parseFloat((carFootprint + transitFootprint + flightFootprint).toFixed(2));

    // 3. Diet Calculation
    const baseDietFootprint = FACTORS.diet[inputs.dietType] || FACTORS.diet['omnivore'];
    // local food adjustments (scale of 1 to 5)
    // 1 (Rarely) adds 0.1 tonnes, 3 (Sometimes) adds 0, 5 (Almost Always) reduces 0.15 tonnes
    let localFoodAdjustment = 0;
    if (inputs.localFood === 1) {
      localFoodAdjustment = 0.1;
    } else if (inputs.localFood === 5) {
      localFoodAdjustment = -0.15;
    }
    const dietTotal = parseFloat(Math.max(0.5, baseDietFootprint + localFoodAdjustment).toFixed(2));

    // 4. Shopping and Waste Calculation
    const baseShoppingFootprint = FACTORS.shopping[inputs.shoppingHabits] || FACTORS.shopping['average'];
    const recyclingAdjustment = FACTORS.recyclingReduction[inputs.wasteRecycling] || 0;
    const wasteTotal = parseFloat(Math.max(0.2, baseShoppingFootprint + recyclingAdjustment).toFixed(2));

    // Total Calculation
    const total = parseFloat((energyTotal + transportTotal + dietTotal + wasteTotal).toFixed(2));

    return {
      total,
      categories: {
        energy: energyTotal,
        transport: transportTotal,
        diet: dietTotal,
        waste: wasteTotal
      }
    };
  },

  /**
   * Helper to format numbers for the UI
   */
  formatTonnes(value) {
    return value.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
};
