/**
 * Dashboard Tab Module for Carbon Footprint Tracker.
 * Manages Chart.js renderings, category breakdown text updates, XP progression displays, and comparisons.
 */

import { InsightsEngine, BENCHMARKS } from './insights.js';

let carbonChartInstance = null;

export const Dashboard = {
  /**
   * Initializes the category breakdown doughnut chart.
   * Uses Chart.js (which is loaded via CDN in index.html).
   * @param {HTMLCanvasElement} canvas - Canvas element
   * @param {Object} categories - Category breakdown emissions
   */
  initChart(canvas, categories) {
    if (!canvas) return;
    
    // Destroy previous chart if it exists
    if (carbonChartInstance) {
      carbonChartInstance.destroy();
    }
    
    const ctx = canvas.getContext('2d');
    const dataValues = [
      categories.energy || 0,
      categories.transport || 0,
      categories.diet || 0,
      categories.waste || 0
    ];

    carbonChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Energy', 'Transport', 'Diet & Food', 'Shopping & Waste'],
        datasets: [{
          data: dataValues,
          backgroundColor: [
            '#10b981', // Emerald
            '#06b6d4', // Cyan
            '#f59e0b', // Amber
            '#8b5cf6'  // Purple
          ],
          borderColor: '#0f172a',
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // We will render our own list below the chart for better design control
          },
          tooltip: {
            backgroundColor: '#0f172a',
            titleFont: { family: 'Outfit', size: 13, weight: 'bold' },
            bodyFont: { family: 'Inter', size: 12 },
            padding: 10,
            cornerRadius: 8,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            displayColors: true,
            callbacks: {
              label: function(context) {
                let label = context.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed !== undefined) {
                  label += context.parsed.toFixed(2) + ' t CO2e';
                }
                return label;
              }
            }
          }
        },
        cutout: '75%'
      }
    });
  },

  /**
   * Updates the category breakdown chart data.
   * @param {Object} categories - Category breakdown emissions
   */
  updateChart(categories) {
    if (!carbonChartInstance) return;
    
    const dataValues = [
      categories.energy || 0,
      categories.transport || 0,
      categories.diet || 0,
      categories.waste || 0
    ];
    
    carbonChartInstance.data.datasets[0].data = dataValues;
    carbonChartInstance.update();
  },

  /**
   * Renders the entire dashboard tab content based on the current state.
   * @param {Object} state - The global application state
   */
  render(state) {
    const { footprint, hasCalculated, stats, habits } = state;
    
    // 1. Render Overview metrics
    const totalDisplay = document.getElementById('dash-total-footprint');
    const meterOuter = document.getElementById('dash-meter-outer');
    
    if (hasCalculated) {
      totalDisplay.textContent = footprint.total.toFixed(1);
      
      // Calculate conic gradient fill percent (max reference is 20 tonnes)
      const fillPercentage = Math.min(100, Math.max(5, (footprint.total / 20) * 100));
      
      // Color gradient transitions based on high or low footprint
      let color1 = '#10b981'; // Emerald
      let color2 = '#06b6d4'; // Cyan
      if (footprint.total > BENCHMARKS.usAverage) {
        color1 = '#ef4444'; // Red
        color2 = '#f59e0b'; // Amber
      } else if (footprint.total > BENCHMARKS.globalAverage) {
        color1 = '#f59e0b'; // Amber
        color2 = '#06b6d4'; // Cyan
      }
      
      meterOuter.style.background = `conic-gradient(${color1} 0%, ${color2} ${fillPercentage}%, rgba(255,255,255,0.05) ${fillPercentage}%, rgba(255,255,255,0.05) 100%)`;
      
      // Hide empty state and show analysis cards
      document.getElementById('dash-analysis-container').style.display = 'block';
      document.getElementById('dash-empty-state').style.display = 'none';
    } else {
      totalDisplay.textContent = '--';
      meterOuter.style.background = 'conic-gradient(rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.05) 100%)';
      
      // Show empty state and hide analysis cards
      document.getElementById('dash-analysis-container').style.display = 'none';
      document.getElementById('dash-empty-state').style.display = 'flex';
      return; // Stop here if they haven't calculated
    }
    
    // 2. Render comparative analysis cards
    const comparisonText = document.getElementById('dash-comparison-text');
    const compData = InsightsEngine.getComparison(footprint.total);
    comparisonText.textContent = compData.text;
    
    // Style comparison container based on better/worse
    const comparisonCard = document.getElementById('dash-comparison-card');
    comparisonCard.className = 'card highlight';
    if (compData.class === 'better') {
      comparisonCard.style.setProperty('--primary', '#10b981');
      comparisonCard.style.setProperty('--secondary', '#06b6d4');
    } else {
      comparisonCard.style.setProperty('--primary', '#ef4444');
      comparisonCard.style.setProperty('--secondary', '#f59e0b');
    }

    // Benchmark comparison grids
    const usAvgVal = document.getElementById('dash-us-comparison');
    const targetVal = document.getElementById('dash-target-comparison');
    
    const usDiff = Math.abs(Math.round(((footprint.total - BENCHMARKS.usAverage) / BENCHMARKS.usAverage) * 100));
    const targetDiff = Math.abs(Math.round(((footprint.total - BENCHMARKS.parisTarget) / BENCHMARKS.parisTarget) * 100));
    
    if (footprint.total < BENCHMARKS.usAverage) {
      usAvgVal.innerHTML = `<span class="comparison-comparison better">▼ ${usDiff}% Better</span>`;
    } else {
      usAvgVal.innerHTML = `<span class="comparison-comparison worse">▲ ${usDiff}% Worse</span>`;
    }

    if (footprint.total < BENCHMARKS.parisTarget) {
      targetVal.innerHTML = `<span class="comparison-comparison better">▼ ${targetDiff}% Under</span>`;
    } else {
      targetVal.innerHTML = `<span class="comparison-comparison worse">▲ ${targetDiff}% Over</span>`;
    }

    // 3. Render Chart
    const canvas = document.getElementById('carbon-chart');
    if (canvas) {
      if (!carbonChartInstance) {
        this.initChart(canvas, footprint.categories);
      } else {
        this.updateChart(footprint.categories);
      }
    }
    
    // 4. Render category breakdown details list below chart
    const listContainer = document.getElementById('dash-category-list');
    listContainer.innerHTML = '';
    
    const categoryConfigs = [
      { key: 'energy', label: 'Energy', color: '#10b981' },
      { key: 'transport', label: 'Transport', color: '#06b6d4' },
      { key: 'diet', label: 'Diet & Food', color: '#f59e0b' },
      { key: 'waste', label: 'Shopping & Waste', color: '#8b5cf6' }
    ];
    
    categoryConfigs.forEach(cfg => {
      const val = footprint.categories[cfg.key] || 0;
      const pct = footprint.total > 0 ? Math.round((val / footprint.total) * 100) : 0;
      
      const item = document.createElement('div');
      item.className = 'category-item';
      item.innerHTML = `
        <div class="category-info">
          <div class="category-color-dot" style="background-color: ${cfg.color}"></div>
          <span class="category-name">${cfg.label}</span>
        </div>
        <div class="category-value">
          ${val.toFixed(1)} t <span class="category-percent">(${pct}%)</span>
        </div>
      `;
      listContainer.appendChild(item);
    });

    // 5. Render Habits summary stats (XP, level, savings)
    const xpValue = document.getElementById('header-xp-value');
    const xpLevelText = document.getElementById('header-xp-level');
    const xpBarInner = document.getElementById('header-xp-bar-inner');
    const streakDisplay = document.getElementById('dash-streak-count');
    const carbonSavedDisplay = document.getElementById('dash-carbon-saved');
    
    if (xpValue) xpValue.textContent = `${stats.xp} / ${stats.level * 100} XP`;
    if (xpLevelText) xpLevelText.textContent = `Lvl ${stats.level}`;
    if (xpBarInner) {
      const xpPct = (stats.xp / (stats.level * 100)) * 100;
      xpBarInner.style.width = `${xpPct}%`;
    }
    
    if (streakDisplay) streakDisplay.textContent = `${habits.streak} day${habits.streak === 1 ? '' : 's'}`;
    if (carbonSavedDisplay) carbonSavedDisplay.textContent = `${stats.totalSavedKg.toFixed(1)} kg`;
  }
};
