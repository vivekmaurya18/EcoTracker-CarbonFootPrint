/**
 * Eco Quiz Module for AeroCarbon
 * Randomized eco/climate questions, scoring, XP rewards.
 */

const ALL_QUESTIONS = [
  // ── Energy ──
  { category: '⚡ Energy', question: 'What percentage of global electricity comes from renewable sources (as of recent estimates)?', options: ['About 13%', 'About 30%', 'About 50%', 'About 70%'], answer: 1, explanation: 'Renewables supply roughly 30% of global electricity, with solar and wind growing rapidly.' },
  { category: '⚡ Energy', question: 'Which home appliance is typically the biggest energy consumer?', options: ['Television', 'Refrigerator', 'Heating & Cooling (HVAC)', 'Washing Machine'], answer: 2, explanation: 'Heating and cooling accounts for nearly 50% of home energy use in most climates.' },
  { category: '⚡ Energy', question: 'LED bulbs use approximately how much less energy than incandescent bulbs?', options: ['25% less', '50% less', '75% less', '90% less'], answer: 2, explanation: 'LEDs use about 75% less energy and last 25x longer than incandescent bulbs.' },
  { category: '⚡ Energy', question: 'What is "vampire power" (standby power)?', options: ['Power used during peak hours', 'Energy consumed by devices even when turned off', 'Solar power wasted at night', 'Electricity lost in transmission'], answer: 1, explanation: 'Standby power can account for 5–10% of household electricity bills.' },
  { category: '⚡ Energy', question: 'Which energy source has the lowest lifecycle carbon emissions per kWh?', options: ['Natural gas', 'Nuclear', 'Coal', 'Diesel'], answer: 1, explanation: 'Nuclear energy has some of the lowest lifecycle emissions, similar to wind and solar.' },

  // ── Transport ──
  { category: '🚗 Transport', question: 'What share of global CO2 emissions comes from transportation?', options: ['About 5%', 'About 16%', 'About 37%', 'About 55%'], answer: 1, explanation: 'Transportation produces about 16% of global CO2 emissions.' },
  { category: '🚗 Transport', question: 'Which travel mode has the highest CO2 per passenger per km?', options: ['Short-haul flight', 'Long-haul ship cruise', 'Single-occupancy petrol car', 'Domestic flight'], answer: 2, explanation: 'Short-haul flights have very high emissions per km due to takeoff/landing fuel burn.' },
  { category: '🚗 Transport', question: 'How much can carpooling with one other person reduce your transport emissions?', options: ['Around 10%', 'Around 25%', 'Around 50%', 'Around 80%'], answer: 2, explanation: 'Sharing a car with one person cuts your per-person emissions roughly in half.' },
  { category: '🚗 Transport', question: 'Electric vehicles (EVs) emit zero CO2. True or False?', options: ['True — they have no emissions', 'False — they have lifecycle emissions from manufacturing & charging', 'True — but only if charged at home', 'False — they emit more than petrol cars'], answer: 1, explanation: 'EVs have zero tailpipe emissions but manufacturing and grid electricity create lifecycle emissions.' },
  { category: '🚗 Transport', question: 'A typical economy flight from New York to London produces roughly how much CO2 per passenger?', options: ['150 kg', '450 kg', '900 kg', '1,800 kg'], answer: 2, explanation: 'A transatlantic economy seat generates roughly 900 kg of CO2e when including radiative forcing.' },

  // ── Diet ──
  { category: '🥗 Diet', question: 'Which food produces the most greenhouse gas per kg of protein?', options: ['Chicken', 'Pork', 'Beef', 'Tofu'], answer: 2, explanation: 'Beef produces about 30x more greenhouse gas per gram of protein than tofu or beans.' },
  { category: '🥗 Diet', question: 'What percentage of global greenhouse gas emissions come from food systems?', options: ['Around 10%', 'Around 26%', 'Around 45%', 'Around 60%'], answer: 1, explanation: 'Food systems account for about 26% of global greenhouse gas emissions.' },
  { category: '🥗 Diet', question: 'Switching from an omnivore diet to a vegan diet can reduce your food carbon footprint by approximately:', options: ['10–20%', '25–35%', '50–60%', '80–90%'], answer: 2, explanation: 'Going vegan can reduce your food footprint by around 50–60% on average.' },
  { category: '🥗 Diet', question: 'What fraction of all food produced globally is wasted?', options: ['About 10%', 'About 20%', 'About 33%', 'About 50%'], answer: 2, explanation: 'About one-third of all food produced for human consumption is lost or wasted.' },
  { category: '🥗 Diet', question: 'Which practice best reduces the carbon footprint of your diet?', options: ['Buying organic food', 'Reducing red meat consumption', 'Buying local produce only', 'Avoiding processed foods'], answer: 1, explanation: 'Reducing red meat intake is the single most impactful dietary change for your carbon footprint.' },

  // ── Waste ──
  { category: '♻️ Waste', question: 'Recycling one aluminium can saves enough energy to power a TV for how long?', options: ['10 minutes', '3 hours', '1 day', '1 week'], answer: 1, explanation: 'Recycling one aluminium can saves enough energy to run a TV for about 3 hours.' },
  { category: '♻️ Waste', question: 'What gas does organic waste in landfills primarily produce?', options: ['Carbon dioxide', 'Nitrous oxide', 'Methane', 'Ozone'], answer: 2, explanation: 'Organic waste in landfills produces methane, a greenhouse gas 80x more potent than CO2 over 20 years.' },
  { category: '♻️ Waste', question: 'How long does a plastic bag take to decompose in the environment?', options: ['1–5 years', '20–50 years', '100–500 years', '1,000+ years'], answer: 2, explanation: 'Plastic bags take 100–500 years to break down, fragmenting into microplastics along the way.' },
  { category: '♻️ Waste', question: 'The fashion industry is responsible for approximately what percentage of global CO2 emissions?', options: ['2%', '10%', '18%', '25%'], answer: 1, explanation: 'The fashion industry accounts for about 10% of annual global carbon emissions.' },
  { category: '♻️ Waste', question: 'What does "circular economy" mean?', options: ['Trading goods in a circle of countries', 'Designing products to be reused, repaired, and recycled', 'Economic growth that goes in cycles', 'Buying local to keep money circulating'], answer: 1, explanation: 'A circular economy aims to eliminate waste by keeping resources in use for as long as possible.' },

  // ── Climate Science ──
  { category: '🌍 Climate', question: 'What is the Paris Agreement\'s goal for limiting global warming?', options: ['Below 1°C', 'Well below 2°C, ideally 1.5°C', 'Below 3°C', 'Below 4°C'], answer: 1, explanation: 'The Paris Agreement aims to limit warming to well below 2°C, pursuing efforts to limit it to 1.5°C.' },
  { category: '🌍 Climate', question: 'CO2 levels in the atmosphere are measured in:', options: ['Percent (%)', 'Parts per million (ppm)', 'Grams per cubic metre', 'Kilotons'], answer: 1, explanation: 'CO2 concentration is measured in parts per million (ppm). We\'ve passed 420 ppm as of 2023.' },
  { category: '🌍 Climate', question: 'Which country is currently the world\'s largest annual CO2 emitter?', options: ['USA', 'India', 'China', 'Russia'], answer: 2, explanation: 'China is the world\'s largest annual CO2 emitter, though the US leads in cumulative historical emissions.' },
  { category: '🌍 Climate', question: 'What is the global average personal carbon footprint?', options: ['About 2 tonnes/year', 'About 4.7 tonnes/year', 'About 10 tonnes/year', 'About 20 tonnes/year'], answer: 1, explanation: 'The global average is approximately 4.7 tonnes CO2e per person per year.' },
  { category: '🌍 Climate', question: 'What is the "greenhouse effect"?', options: ['Growing food in greenhouses', 'Trapping of heat by atmospheric gases', 'Solar panels heating buildings', 'Urban heat islands'], answer: 1, explanation: 'The greenhouse effect is when atmospheric gases like CO2 trap heat, warming the planet.' },

  // ── Nature & Biodiversity ──
  { category: '🌿 Nature', question: 'How much of Earth\'s oxygen is produced by oceans?', options: ['Around 10%', 'Around 30%', 'Around 50%', 'Around 80%'], answer: 2, explanation: 'Marine phytoplankton produce about 50% of Earth\'s oxygen.' },
  { category: '🌿 Nature', question: 'Deforestation accounts for approximately what share of global CO2 emissions?', options: ['About 5%', 'About 10%', 'About 20%', 'About 30%'], answer: 1, explanation: 'Deforestation and land-use change contribute around 10% of global CO2 emissions.' },
  { category: '🌿 Nature', question: 'Peatlands store how much of the world\'s soil carbon?', options: ['About 5%', 'About 15%', 'About 30%', 'About 50%'], answer: 2, explanation: 'Peatlands cover just 3% of Earth\'s land but store about 30% of all soil carbon.' },
  { category: '🌿 Nature', question: 'Which biome stores the most carbon per hectare?', options: ['Tropical rainforest', 'Savanna', 'Boreal forest', 'Mangrove forest'], answer: 3, explanation: 'Mangrove forests store up to 4x more carbon per hectare than tropical rainforests.' },
  { category: '🌿 Nature', question: 'A single mature tree can absorb approximately how much CO2 per year?', options: ['2 kg', '10 kg', '22 kg', '100 kg'], answer: 2, explanation: 'A mature tree absorbs roughly 22 kg (48 lbs) of CO2 per year on average.' },

  // ── Water ──
  { category: '💧 Water', question: 'Producing 1 kg of beef requires approximately how much water?', options: ['500 litres', '1,500 litres', '7,000 litres', '15,000 litres'], answer: 3, explanation: 'It takes roughly 15,000 litres of water to produce 1 kg of beef.' },
  { category: '💧 Water', question: 'What percentage of Earth\'s water is fresh and accessible?', options: ['About 0.3%', 'About 3%', 'About 10%', 'About 30%'], answer: 0, explanation: 'Only about 0.3% of Earth\'s water is fresh and easily accessible for human use.' },
  { category: '💧 Water', question: 'Which human activity uses the most freshwater globally?', options: ['Drinking & cooking', 'Industrial manufacturing', 'Agriculture', 'Municipal services'], answer: 2, explanation: 'Agriculture accounts for about 70% of global freshwater withdrawals.' },

  // ── Solutions ──
  { category: '💡 Solutions', question: 'Which climate solution has the highest potential to reduce emissions according to Project Drawdown?', options: ['Solar farms', 'Reduced food waste', 'Electric vehicles', 'Wind turbines'], answer: 1, explanation: 'Reducing food waste ranks among the top climate solutions in Project Drawdown\'s analysis.' },
  { category: '💡 Solutions', question: 'What does "carbon neutral" mean?', options: ['Producing zero emissions', 'Balancing emissions with equivalent carbon removal', 'Using only renewable energy', 'Recycling 100% of waste'], answer: 1, explanation: 'Carbon neutral means any CO2 released is balanced by an equivalent amount being removed or offset.' },
  { category: '💡 Solutions', question: 'Which country gets the highest percentage of its electricity from renewables?', options: ['Germany', 'Iceland', 'Denmark', 'Norway'], answer: 3, explanation: 'Norway generates over 98% of its electricity from hydropower and renewables.' },
  { category: '💡 Solutions', question: 'Green hydrogen is produced by:', options: ['Burning natural gas cleanly', 'Electrolysis using renewable electricity', 'Nuclear fission', 'Fermenting organic material'], answer: 1, explanation: 'Green hydrogen is made by splitting water using electrolysis powered by renewable energy.' },
  { category: '💡 Solutions', question: 'What is "regenerative agriculture"?', options: ['Farming using only organic pesticides', 'Farming that restores soil health and sequesters carbon', 'Vertical indoor farming', 'GMO-based crop optimization'], answer: 1, explanation: 'Regenerative agriculture focuses on soil health, biodiversity, and drawing carbon back into the earth.' },
];

const QUIZ_COUNT = 8;

let quizQuestions = [];
let currentQ = 0;
let score = 0;
let answered = false;
let wrongAnswers = [];

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function pickQuestions() {
  return shuffle(ALL_QUESTIONS).slice(0, QUIZ_COUNT);
}

function showScreen(id) {
  ['quiz-intro', 'quiz-active', 'quiz-results'].forEach(s => {
    document.getElementById(s).style.display = s === id ? 'flex' : 'none';
  });
}

function updateProgressBar() {
  const pct = ((currentQ) / QUIZ_COUNT) * 100;
  document.getElementById('quiz-progress-bar').style.width = pct + '%';
}

function renderQuestion() {
  answered = false;
  const q = quizQuestions[currentQ];

  document.getElementById('quiz-q-counter').textContent = `Question ${currentQ + 1} of ${QUIZ_COUNT}`;
  document.getElementById('quiz-score-live').textContent = `Score: ${score}`;
  document.getElementById('quiz-category-tag').textContent = q.category;
  document.getElementById('quiz-question').textContent = q.question;
  document.getElementById('quiz-feedback').style.display = 'none';
  document.getElementById('quiz-next-btn').style.display = 'none';

  updateProgressBar();

  // Animate card in
  const card = document.getElementById('quiz-card');
  card.classList.remove('quiz-card-in');
  void card.offsetWidth;
  card.classList.add('quiz-card-in');

  const optionsEl = document.getElementById('quiz-options');
  optionsEl.innerHTML = '';

  shuffle(q.options.map((opt, i) => ({ opt, origIdx: i }))).forEach(({ opt, origIdx }) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option-btn';
    btn.textContent = opt;
    btn.dataset.idx = origIdx;
    btn.addEventListener('click', () => selectAnswer(origIdx, btn));
    optionsEl.appendChild(btn);
  });
}

function selectAnswer(selectedIdx, clickedBtn) {
  if (answered) return;
  answered = true;

  const q = quizQuestions[currentQ];
  const isCorrect = selectedIdx === q.answer;
  const allBtns = document.querySelectorAll('.quiz-option-btn');

  allBtns.forEach(btn => {
    btn.disabled = true;
    const idx = parseInt(btn.dataset.idx);
    if (idx === q.answer) {
      btn.classList.add('quiz-correct');
    } else if (idx === selectedIdx && !isCorrect) {
      btn.classList.add('quiz-wrong');
    }
  });

  if (isCorrect) {
    score++;
    document.getElementById('quiz-score-live').textContent = `Score: ${score}`;
  } else {
    wrongAnswers.push({ question: q.question, yourAnswer: q.options[selectedIdx], correct: q.options[q.answer] });
  }

  // Feedback
  const feedback = document.getElementById('quiz-feedback');
  feedback.style.display = 'flex';
  feedback.className = 'quiz-feedback ' + (isCorrect ? 'correct' : 'wrong');
  feedback.innerHTML = `
    <span class="quiz-feedback-icon">${isCorrect ? '✅' : '❌'}</span>
    <div>
      <strong>${isCorrect ? 'Correct!' : 'Not quite!'}</strong>
      <p>${q.explanation}</p>
    </div>
  `;

  document.getElementById('quiz-next-btn').style.display = 'flex';
  document.getElementById('quiz-next-btn').textContent =
    currentQ === QUIZ_COUNT - 1 ? '🏁 See Results' : 'Next Question →';
}

function showResults() {
  const pct = Math.round((score / QUIZ_COUNT) * 100);
  let emoji, title, msg;

  if (pct === 100)      { emoji = '🏆'; title = 'Perfect Score!';      msg = 'You\'re a true Eco Champion! Outstanding knowledge.'; }
  else if (pct >= 75)   { emoji = '🌟'; title = 'Excellent!';           msg = 'You\'re an eco enthusiast with impressive knowledge!'; }
  else if (pct >= 50)   { emoji = '🌱'; title = 'Good Effort!';         msg = 'Solid eco knowledge. Keep learning and growing!'; }
  else if (pct >= 25)   { emoji = '🌿'; title = 'Keep Learning!';       msg = 'Every quiz makes you more eco-aware. Try again!'; }
  else                  { emoji = '💪'; title = 'Just Getting Started'; msg = 'Don\'t worry — knowledge grows with practice!'; }

  document.getElementById('quiz-result-emoji').textContent = emoji;
  document.getElementById('quiz-result-title').textContent = title;
  document.getElementById('quiz-result-score').textContent = `${score} / ${QUIZ_COUNT}`;
  document.getElementById('quiz-result-msg').textContent = msg;

  // Score bar
  const breakdown = document.getElementById('quiz-result-breakdown');
  breakdown.innerHTML = `
    <div class="quiz-score-bar-wrap">
      <div class="quiz-score-bar" style="width: ${pct}%"></div>
    </div>
    <div class="quiz-score-pct">${pct}%</div>
    ${wrongAnswers.length > 0 ? `
      <details class="quiz-wrong-answers">
        <summary>Review incorrect answers (${wrongAnswers.length})</summary>
        ${wrongAnswers.map(w => `
          <div class="quiz-wrong-item">
            <p class="quiz-wrong-q">${w.question}</p>
            <p class="quiz-wrong-yours">Your answer: <span class="wrong">${w.yourAnswer}</span></p>
            <p class="quiz-wrong-correct">Correct: <span class="correct">${w.correct}</span></p>
          </div>
        `).join('')}
      </details>
    ` : '<p class="quiz-all-correct">🎉 You got everything right!</p>'}
  `;

  showScreen('quiz-results');
}

export function initQuiz() {
  document.getElementById('quiz-start-btn').addEventListener('click', startQuiz);
  document.getElementById('quiz-retry-btn').addEventListener('click', startQuiz);
  document.getElementById('quiz-share-btn').addEventListener('click', () => {
    const text = `I scored ${score}/${QUIZ_COUNT} on the AeroCarbon Eco Quiz! 🌿 Test your climate knowledge too!`;
    if (navigator.share) {
      navigator.share({ title: 'AeroCarbon Eco Quiz', text });
    } else {
      navigator.clipboard.writeText(text).then(() => alert('Score copied to clipboard!'));
    }
  });

  document.getElementById('quiz-next-btn').addEventListener('click', () => {
    currentQ++;
    if (currentQ < QUIZ_COUNT) {
      renderQuestion();
    } else {
      showResults();
    }
  });
}

function startQuiz() {
  quizQuestions = pickQuestions();
  currentQ = 0;
  score = 0;
  wrongAnswers = [];
  document.getElementById('quiz-progress-bar').style.width = '0%';
  showScreen('quiz-active');
  renderQuestion();
}
