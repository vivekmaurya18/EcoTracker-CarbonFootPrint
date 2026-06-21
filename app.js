/**
 * Main Application Orchestrator for Carbon Footprint Tracker.
 * Manages global tab navigation, calculator flows, daily habit toggle actions,
 * achievements evaluations, particle feedback, and UI updates.
 */

import { Storage } from './storage.js';
import { Calculator } from './calculator.js';
import { HABITS, Achievements, HabitsHelper } from './habits.js';
import { Dashboard } from './dashboard.js';
import { InsightsEngine } from './insights.js';
import { AiGuide } from './ai-guide.js';
import { initQuiz } from './quiz.js';

// Global Application State
let STATE = Storage.loadState();
let currentCalcStep = 0;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCalculator();
  initDailyLog();
  initAchievements();
  initQuiz();
  
  try {
    initAiAssistant();
  } catch(err) {
    console.warn('AI Assistant failed to initialize:', err);
  }
  
  // Render Dashboard
  Dashboard.render(STATE);
  renderInsights();
  
  // Initial check for any newly met achievements
  checkAndAwardBadges(false);
  
  // Add listeners to CTAs
  document.getElementById('dash-start-calc-btn').addEventListener('click', () => switchTab('tab-calculator'));
  document.getElementById('empty-calc-btn').addEventListener('click', () => switchTab('tab-calculator'));
  document.getElementById('logo-link').addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('tab-dashboard');
  });
});

/* ==========================================================================
   NAVIGATION
   ========================================================================== */

function initNavigation() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      switchTab(tabId);
    });
  });
}

function switchTab(tabId) {
  // Update nav buttons active state
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
    }
  });

  // Update content sections active state
  const sections = document.querySelectorAll('.tab-content');
  sections.forEach(sec => {
    if (sec.id === tabId) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });

  // Specific tab render hooks
  if (tabId === 'tab-dashboard') {
    Dashboard.render(STATE);
    renderInsights();
  } else if (tabId === 'tab-habits') {
    renderHabitsChecklist();
  } else if (tabId === 'tab-achievements') {
    renderAchievementsList();
  }
}

/* ==========================================================================
   CARBON CALCULATOR
   ========================================================================== */

function initCalculator() {
  const backBtn = document.getElementById('calc-back-btn');
  const nextBtn = document.getElementById('calc-next-btn');

  backBtn.addEventListener('click', () => {
    if (currentCalcStep > 0) {
      currentCalcStep--;
      renderCalculatorStep();
    }
  });

  nextBtn.addEventListener('click', () => {
    const stepsCount = Calculator.steps.length;
    
    // Save answers from current step to state
    saveCalculatorAnswers();
    
    if (currentCalcStep < stepsCount - 1) {
      currentCalcStep++;
      renderCalculatorStep();
    } else {
      // Final step submit
      submitCalculator();
    }
  });

  // Render initial step
  renderCalculatorStep();
}

function renderCalculatorStep() {
  const step = Calculator.steps[currentCalcStep];
  const stepsCount = Calculator.steps.length;

  // Update headers
  document.getElementById('calc-step-title').textContent = step.title;
  document.getElementById('calc-step-index').textContent = `Question ${currentCalcStep + 1} of ${stepsCount}`;

  // Subtitle
  const subtitleEl = document.getElementById('calc-step-subtitle');
  if (subtitleEl) subtitleEl.textContent = step.questions.length > 1
    ? 'Answer each question below to continue.'
    : 'Select the option that best matches your situation.';

  // Progress Bar
  const progressPercent = ((currentCalcStep + 1) / stepsCount) * 100;
  document.getElementById('calc-progress-bar').style.width = `${progressPercent}%`;

  // Percentage label
  const pctLabel = document.getElementById('calc-pct-label');
  if (pctLabel) pctLabel.textContent = `${Math.round(progressPercent)}% Complete`;

  // Update back button disabled state
  document.getElementById('calc-back-btn').disabled = currentCalcStep === 0;

  // Next / Submit button text
  const nextBtn = document.getElementById('calc-next-btn');
  if (currentCalcStep === stepsCount - 1) {
    nextBtn.innerHTML = `
      Submit
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
    `;
  } else {
    nextBtn.innerHTML = `
      Continue
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="5" y1="12" x2="19" y2="12"></line>
        <polyline points="12 5 19 12 12 19"></polyline>
      </svg>
    `;
  }

  // Render questions
  const container = document.getElementById('calc-questions-container');
  container.innerHTML = '';

  step.questions.forEach(q => {
    const currentValue = STATE.inputs[q.key] !== undefined ? STATE.inputs[q.key] : q.defaultValue;
    
    const formGroup = document.createElement('div');
    formGroup.className = 'form-group';
    
    // Label & Sublabel
    formGroup.innerHTML = `
      <label class="form-label" for="calc-input-${q.key}">${q.label}</label>
      <span class="form-sublabel">${q.sublabel}</span>
    `;

    if (q.type === 'range') {
      const sliderContainer = document.createElement('div');
      sliderContainer.className = 'range-slider-container';
      
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'range-slider';
      slider.id = `calc-input-${q.key}`;
      slider.name = q.key;
      slider.min = q.min;
      slider.max = q.max;
      slider.step = q.step;
      slider.value = currentValue;
      
      const valDisplay = document.createElement('div');
      valDisplay.className = 'slider-val-display';
      valDisplay.innerHTML = `
        <span id="calc-val-${q.key}">${currentValue}</span>
        <span>${q.unit}</span>
      `;
      
      const limitDisplay = document.createElement('div');
      limitDisplay.className = 'slider-limits';
      limitDisplay.innerHTML = `
        <span>${q.min}</span>
        <span>${q.max}</span>
      `;
      
      slider.addEventListener('input', (e) => {
        document.getElementById(`calc-val-${q.key}`).textContent = e.target.value;
      });

      sliderContainer.appendChild(slider);
      sliderContainer.appendChild(valDisplay);
      sliderContainer.appendChild(limitDisplay);
      formGroup.appendChild(sliderContainer);

    } else if (q.type === 'options') {
      const grid = document.createElement('div');
      grid.className = 'options-grid';
      grid.id = `calc-input-${q.key}`;
      grid.dataset.key = q.key;
      grid.dataset.value = currentValue;

      q.options.forEach(opt => {
        const optBtn = document.createElement('button');
        optBtn.type = 'button';
        optBtn.className = `option-btn ${currentValue == opt.value ? 'selected' : ''}`;
        optBtn.dataset.optionValue = opt.value;
        optBtn.innerHTML = `
          <span class="option-icon">${opt.icon}</span>
          <span>${opt.label}</span>
        `;
        
        optBtn.addEventListener('click', () => {
          // Deselect others
          grid.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
          // Select this
          optBtn.classList.add('selected');
          grid.dataset.value = opt.value;
        });
        
        grid.appendChild(optBtn);
      });
      
      formGroup.appendChild(grid);
    }

    container.appendChild(formGroup);
  });
}

function saveCalculatorAnswers() {
  const step = Calculator.steps[currentCalcStep];
  
  step.questions.forEach(q => {
    if (q.type === 'range') {
      const inputEl = document.getElementById(`calc-input-${q.key}`);
      if (inputEl) {
        STATE.inputs[q.key] = Number(inputEl.value);
      }
    } else if (q.type === 'options') {
      const inputGrid = document.getElementById(`calc-input-${q.key}`);
      if (inputGrid) {
        // Retrieve option value (which can be string or numeric)
        const val = inputGrid.dataset.value;
        STATE.inputs[q.key] = isNaN(val) ? val : Number(val);
      }
    }
  });
}

function submitCalculator() {
  // Compute footprint results
  const result = Calculator.calculate(STATE.inputs);
  STATE.footprint = result;
  STATE.hasCalculated = true;
  
  Storage.saveState(STATE);
  
  // Award initial badges
  checkAndAwardBadges(true);
  
  // Toast and Switch tab
  showToast('📊 Calculation Complete! Profile updated.', '⚡');
  switchTab('tab-dashboard');
}

/* ==========================================================================
   DAILY HABITS LOG
   ========================================================================== */

function initDailyLog() {
  // Sync display of streaks
  document.getElementById('habits-streak-value').textContent = `${STATE.habits.streak} Day Streak`;
}

function renderHabitsChecklist() {
  const checklistContainer = document.getElementById('daily-habits-checklist');
  if (!checklistContainer) return;
  
  checklistContainer.innerHTML = '';
  
  const todayKey = HabitsHelper.getDateKey(new Date());
  const completedToday = STATE.habits.completed[todayKey] || [];
  
  // Update streak display
  document.getElementById('habits-streak-value').textContent = `${STATE.habits.streak} Day Streak`;

  HABITS.forEach(habit => {
    const isCompleted = completedToday.includes(habit.id);
    
    const row = document.createElement('div');
    row.className = `habit-row ${isCompleted ? 'completed' : ''}`;
    row.id = `habit-row-${habit.id}`;
    
    row.innerHTML = `
      <div class="habit-left">
        <div class="habit-checkbox" role="checkbox" aria-checked="${isCompleted}" tabindex="0" id="chk-${habit.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <div class="habit-details">
          <span class="habit-title">${habit.title}</span>
          <span class="habit-desc">${habit.desc}</span>
        </div>
      </div>
      <div class="habit-meta">
        <span class="habit-impact-badge impact-${habit.impact}">
          🍃 -${habit.co2SavedKg.toFixed(1)} kg
        </span>
        <span class="habit-points">+${habit.xp} XP</span>
      </div>
    `;

    // Click behavior
    const triggerToggle = (e) => {
      // Prevent double triggers if clicking label/checkbox specifically
      e.stopPropagation();
      toggleHabitCompletion(habit, row);
    };

    row.addEventListener('click', triggerToggle);
    const checkbox = row.querySelector('.habit-checkbox');
    checkbox.addEventListener('keypress', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggleHabitCompletion(habit, row);
      }
    });

    checklistContainer.appendChild(row);
  });
}

function toggleHabitCompletion(habit, rowEl) {
  const todayKey = HabitsHelper.getDateKey(new Date());
  
  if (!STATE.habits.completed[todayKey]) {
    STATE.habits.completed[todayKey] = [];
  }
  
  const completedToday = STATE.habits.completed[todayKey];
  const index = completedToday.indexOf(habit.id);
  const checkbox = rowEl.querySelector('.habit-checkbox');
  
  if (index === -1) {
    // 1. Mark as complete
    completedToday.push(habit.id);
    rowEl.classList.add('completed');
    checkbox.setAttribute('aria-checked', 'true');
    
    // Add carbon savings
    STATE.stats.totalSavedKg += habit.co2SavedKg;
    
    // Add XP & Level Up logic
    const { xp, level, leveledUp } = HabitsHelper.addXP(STATE.stats.xp, STATE.stats.level, habit.xp);
    STATE.stats.xp = xp;
    
    if (leveledUp) {
      STATE.stats.level = level;
      showToast(`🎉 Level Up! You reached Level ${level}!`, '👑');
      triggerExplosion(window.innerWidth / 2, window.innerHeight / 2, 40);
    }
    
    // Streak calculations
    HabitsHelper.updateStreak(STATE);
    
    // visual feedback particles
    const rect = checkbox.getBoundingClientRect();
    triggerExplosion(rect.left + rect.width/2, rect.top + rect.height/2, 12);
    
    showToast(`Logged: ${habit.title} (-${habit.co2SavedKg} kg CO2e)`, '🍃');
    
  } else {
    // 2. Mark as incomplete (Toggle back)
    completedToday.splice(index, 1);
    rowEl.classList.remove('completed');
    checkbox.setAttribute('aria-checked', 'false');
    
    // Subtract carbon savings
    STATE.stats.totalSavedKg = Math.max(0, STATE.stats.totalSavedKg - habit.co2SavedKg);
    
    // Subtract XP (preventing dropping level to keep simple)
    STATE.stats.xp = Math.max(0, STATE.stats.xp - habit.xp);
    
    showToast(`Removed: ${habit.title}`, '🗑️');
  }
  
  // Sync Streaks text in header
  document.getElementById('habits-streak-value').textContent = `${STATE.habits.streak} Day Streak`;
  
  // Save State
  Storage.saveState(STATE);
  
  // Audit new badges
  checkAndAwardBadges(true);
}

/* ==========================================================================
   INSIGHTS & DYNAMIC FEEDBACK
   ========================================================================== */

function renderInsights() {
  const container = document.getElementById('dash-insights-list');
  if (!container) return;
  
  const recs = InsightsEngine.generateRecommendations(STATE);
  container.innerHTML = '';
  
  recs.forEach(rec => {
    const card = document.createElement('div');
    card.className = 'insight-card';
    card.innerHTML = `
      <div class="insight-icon-container ${rec.type}">
        <span style="font-size: 1.25rem;">${rec.icon}</span>
      </div>
      <div class="insight-content">
        <h3>${rec.title}</h3>
        <p>${rec.desc}</p>
      </div>
    `;
    container.appendChild(card);
  });
}

/* ==========================================================================
   ACHIEVEMENTS & BADGES
   ========================================================================== */

function initAchievements() {
  // Achievements are loaded dynamically based on state
}

function renderAchievementsList() {
  const grid = document.getElementById('achievements-badge-grid');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  Achievements.badges.forEach(badge => {
    const isUnlocked = STATE.badges.includes(badge.id);
    
    const card = document.createElement('div');
    card.className = `badge-card ${isUnlocked ? 'unlocked' : ''}`;
    card.id = `badge-${badge.id}`;
    
    card.innerHTML = `
      <div class="badge-icon">${badge.icon}</div>
      <span class="badge-name">${badge.name}</span>
      <span class="badge-desc">${badge.desc}</span>
      <span class="badge-status">${isUnlocked ? 'Unlocked' : 'Locked'}</span>
    `;
    
    grid.appendChild(card);
  });
}

function checkAndAwardBadges(notify = true) {
  const newlyUnlocked = Achievements.checkUnlocked(STATE);
  
  if (newlyUnlocked.length > 0) {
    newlyUnlocked.forEach(badge => {
      STATE.badges.push(badge.id);
      
      if (notify) {
        showToast(`🏆 Badge Unlocked: ${badge.name}!`, '✨');
        // trigger fireworks/explosion
        triggerExplosion(window.innerWidth / 2, window.innerHeight / 3, 30);
      }
    });
    
    // Save updated state
    Storage.saveState(STATE);
  }
}

/* ==========================================================================
   VISUAL EFFECTS: TOASTS & PARTICLE CONFETTI
   ========================================================================== */

function showToast(message, icon = '🍃') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
  `;
  
  container.appendChild(toast);
  
  // Set timeout to dismiss
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3500);
}

function triggerExplosion(x, y, count = 12) {
  const colors = ['#10b981', '#34d399', '#06b6d4', '#67e8f9', '#f59e0b', '#fbbf24', '#8b5cf6'];
  
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Set random offset targets for transition keyframes
    const angle = Math.random() * Math.PI * 2;
    const distance = 30 + Math.random() * 80;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    
    particle.style.setProperty('--tx', `${tx}px`);
    particle.style.setProperty('--ty', `${ty}px`);
    
    // Position
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    
    // Random styling
    particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    
    // Append to body
    document.body.appendChild(particle);
    
    // Remove when animation finishes
    particle.addEventListener('animationend', () => {
      particle.remove();
    });
  }
}

/* ==========================================================================
   AI ECO-ASSISTANT (AERO)
   ========================================================================== */

let chatInitialized = false;

function initAiAssistant() {
  const chatWidget = document.getElementById('eco-chat-widget');
  const toggleBtn = document.getElementById('chat-bubble-toggle');
  const closeBtn = document.getElementById('chat-close-btn');
  const chatPanel = document.getElementById('chat-panel');
  const chatForm = document.getElementById('chat-input-form');
  const chatInput = document.getElementById('chat-input-text');
  const badge = document.getElementById('chat-bubble-badge');
  
  if (!chatWidget) return;

  // Toggle chat window
  toggleBtn.addEventListener('click', () => {
    const isOpen = chatPanel.classList.toggle('open');
    chatPanel.setAttribute('aria-hidden', !isOpen);
    
    if (isOpen) {
      // Hide badge once chat is opened
      badge.style.display = 'none';
      chatInput.focus();
      
      // Load initial greeting if not done yet
      if (!chatInitialized) {
        chatInitialized = true;
        showWelcomeMessage();
      }
    }
  });

  closeBtn.addEventListener('click', () => {
    chatPanel.classList.remove('open');
    chatPanel.setAttribute('aria-hidden', 'true');
  });

  // Handle message sending
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = chatInput.value.trim();
    if (!query) return;

    // 1. Add User Message
    addChatMessage(query, 'user');
    chatInput.value = '';

    // 2. Add typing dots indicator
    showTypingIndicator();

    // 3. Simulate processing time & reply
    setTimeout(async () => {
      hideTypingIndicator();
      const reply = await AiGuide.getResponse(query, STATE);
      addChatMessage(reply, 'bot');
    }, 1000);
  });
}

function showWelcomeMessage() {
  showTypingIndicator();
  setTimeout(() => {
    hideTypingIndicator();
    const greeting = AiGuide.getWelcomeMessage(STATE);
    addChatMessage(greeting, 'bot');
    renderSuggestionsChips();
  }, 800);
}

function renderSuggestionsChips() {
  const container = document.getElementById('chat-suggestions-container');
  if (!container) return;

  container.innerHTML = '';
  const chips = AiGuide.getSuggestions();

  chips.forEach(chipText => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'suggestion-chip';
    chip.textContent = chipText;

    chip.addEventListener('click', () => {
      addChatMessage(chipText, 'user');
      showTypingIndicator();
      
      setTimeout(async () => {
        hideTypingIndicator();
        const reply = await AiGuide.getResponse(chipText, STATE);
        addChatMessage(reply, 'bot');
      }, 1000);
    });

    container.appendChild(chip);
  });
}

function addChatMessage(text, sender) {
  const container = document.getElementById('chat-messages-container');
  if (!container) return;

  const msg = document.createElement('div');
  msg.className = `chat-msg ${sender}`;
  
  if (sender === 'bot') {
    msg.innerHTML = formatChatMarkdown(text);
  } else {
    msg.textContent = text;
  }

  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function showTypingIndicator() {
  const container = document.getElementById('chat-messages-container');
  if (!container) return;

  // Check if already showing
  if (document.getElementById('chat-typing-indicator')) return;

  const loader = document.createElement('div');
  loader.className = 'chat-msg bot typing-indicator';
  loader.id = 'chat-typing-indicator';
  loader.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;
  container.appendChild(loader);
  container.scrollTop = container.scrollHeight;
}

function hideTypingIndicator() {
  const loader = document.getElementById('chat-typing-indicator');
  if (loader) {
    loader.remove();
  }
}

function formatChatMarkdown(text) {
  let html = text;
  // Replace bold **text** with strong tags
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Format standard bullet lists
  if (html.includes('* ')) {
    const lines = html.split('\n');
    let inList = false;
    let formatted = [];
    
    lines.forEach(line => {
      const cleanLine = line.trim();
      if (cleanLine.startsWith('* ')) {
        if (!inList) {
          formatted.push('<ul>');
          inList = true;
        }
        formatted.push(`<li>${cleanLine.substring(2)}</li>`);
      } else {
        if (inList) {
          formatted.push('</ul>');
          inList = false;
        }
        if (cleanLine) {
          formatted.push(`<p>${cleanLine}</p>`);
        }
      }
    });
    
    if (inList) formatted.push('</ul>');
    html = formatted.join('');
  } else {
    // If not a list, wrap blocks in paragraphs
    html = html.split('\n\n').map(p => {
      const cleanP = p.trim().replace(/\n/g, '<br>');
      return cleanP ? `<p>${cleanP}</p>` : '';
    }).join('');
  }
  return html;
}
