const saved = localStorage.getItem('moodlog_data');
const userData = saved ? JSON.parse(saved) : {
  mood: 'Neutral', stress: 5, sleep: 6, energy: 5, focus: 5, motivation: 5
};

function calculateScore(d) {
  const focusNorm  = d.focus / 10;
  const sleepNorm  = Math.min(d.sleep / 9, 1);
  const stressNorm = (10 - d.stress) / 10;
  const energyNorm = d.energy / 10;
  const motivNorm  = d.motivation / 10;

  const raw = (
    focusNorm  * 0.30 +
    sleepNorm  * 0.25 +
    stressNorm * 0.20 +
    energyNorm * 0.15 +
    motivNorm  * 0.10
  ) * 10;

  return parseFloat(raw.toFixed(1));
}

const score = calculateScore(userData);

document.getElementById("scoreNumber").textContent = score.toFixed(1);

const badge = document.getElementById("scoreBadge");
if (score >= 7)      { badge.textContent = "High readiness";  badge.style.background = "rgba(45,91,227,0.18)";  badge.style.color = "#c8d9ff"; badge.style.borderColor = "rgba(45,91,227,0.3)"; }
else if (score >= 5) { badge.textContent = "Mid readiness";   }
else                 { badge.textContent = "Low readiness";   badge.style.background = "rgba(232,62,140,0.15)"; }

const circle = document.getElementById("progressCircle");
const circumference = 2 * Math.PI * 55;
circle.style.strokeDasharray  = circumference;
circle.style.strokeDashoffset = circumference - (score / 10) * circumference;

let studyHours, sessionFocus, sessionBreak, whyText, breakdown, tips;

if (score >= 7) {
  studyHours   = "3–4 hrs";
  sessionFocus = 50;
  sessionBreak = 10;
  whyText = `Your focus and sleep are in the high-productivity range (dataset avg: focus 79, sleep 7.7h). You're set up for deep work today.`;
  breakdown = [
    { dot: "dot-blue",  label: "Deep focus block",  time: "50 min" },
    { dot: "dot-pink",  label: "Short break",        time: "10 min" },
    { dot: "dot-blue",  label: "Deep focus block",  time: "50 min" },
    { dot: "dot-pink",  label: "Short break",        time: "10 min" },
    { dot: "dot-blue",  label: "Deep focus block",  time: "50 min" },
    { dot: "dot-pink",  label: "Longer break",       time: "20 min" },
  ];
  tips = [
    "Put your phone face-down — high scorers in the dataset averaged only 3.4h of phone use.",
    "Tackle your hardest subject first while your focus peak is active.",
    "Keep water nearby — hydration is linked to sustained attention.",
  ];

} else if (score >= 5) {
  studyHours   = "2–3 hrs";
  sessionFocus = 35;
  sessionBreak = 10;
  whyText = `Your stats match the mid-productivity profile (dataset avg: focus 66, sleep 6.7h). Consistent moderate sessions work best here.`;
  breakdown = [
    { dot: "dot-blue",  label: "Focused study block", time: "35 min" },
    { dot: "dot-pink",  label: "Short break",          time: "10 min" },
    { dot: "dot-blue",  label: "Focused study block", time: "35 min" },
    { dot: "dot-pink",  label: "Short break",          time: "10 min" },
    { dot: "dot-blue",  label: "Light review",         time: "35 min" },
  ];
  tips = [
    "Break tasks into smaller chunks — mid-range scorers do better with clear mini-goals.",
    "Avoid social media between sessions; even brief checks drop re-focus time by ~23 min.",
    "A 10-minute walk between sessions can bump your next focus block.",
  ];

} else {
  studyHours   = "1–1.5 hrs";
  sessionFocus = 20;
  sessionBreak = 10;
  whyText = `Your current state matches the low-productivity profile (dataset avg: focus 55, sleep 5.7h). Short sessions protect you from burning out further.`;
  breakdown = [
    { dot: "dot-blue",  label: "Light study block", time: "20 min" },
    { dot: "dot-pink",  label: "Break + stretch",   time: "10 min" },
    { dot: "dot-blue",  label: "Light study block", time: "20 min" },
    { dot: "dot-pink",  label: "Rest",               time: "10 min" },
  ];
  tips = [
    "Keep sessions short — forcing long focus when drained makes retention worse.",
    "Try a 10-min power nap before starting; real data shows it boosts alertness 34%.",
    "Review notes instead of new material today — consolidation is lighter cognitive load.",
  ];
}

if (score < 5) {
  document.querySelector('.right-panel').style.display = 'none';

  const choicePanel = document.createElement('div');
  choicePanel.className = 'choice-panel';
  choicePanel.innerHTML = `
    <h2>Your score is a bit low today <span>${score}/10</span></h2>
    <p>You might find it hard to focus right now. What do you want to do?</p>

    <div class="choice-buttons">
      <button class="choice-btn choice-study" onclick="chooseStudy()">
        ✅ I'll push through — set up my session
      </button>
      <button class="choice-btn choice-recharge" onclick="chooseRecharge()">
        🌿 Help me recharge first
      </button>
    </div>

    <div id="rechargePanel" style="display:none;">
      <h3>Try these before studying:</h3>
      <ul id="activityList"></ul>
      <a href="index.html" class="recheck-link">← Re-check my mood after resting</a>
    </div>
  `;

  document.querySelector('.app-shell').appendChild(choicePanel);
}

function chooseStudy() {
  window.location.href = 'setup.html';
}

const ACTIVITY_DATA = [
  {
    act: "meditation",
    avgMood: 3.31, highMoodPct: 21.6,
    icon: "🧘",
    title: "Meditate for 10 minutes",
    reason: "Appeared on 21.6% of high-mood days in real journal data. Even 10 minutes lowers cortisol.",
    fixesIssue: "stress"
  },
  {
    act: "good meal",
    avgMood: 3.30, highMoodPct: 22.2,
    icon: "🥗",
    title: "Eat a proper meal",
    reason: "On 22.2% of high-mood days, a good meal was logged. Low blood sugar directly tanks focus.",
    fixesIssue: "energy"
  },
  {
    act: "walk",
    avgMood: 3.27, highMoodPct: 20.2,
    icon: "🚶",
    title: "Go for a 15-minute walk",
    reason: "Walk appeared on 20.2% of high-mood days. Movement resets mental fatigue fast.",
    fixesIssue: "energy"
  },
  {
    act: "power nap",
    avgMood: 3.25, highMoodPct: 20.0,
    icon: "😴",
    title: "Take a 20-minute power nap",
    reason: "Power nap on 20% of high-mood days in real data. NASA studies confirm it boosts alertness 34%.",
    fixesIssue: "sleep"
  },
  {
    act: "shower",
    avgMood: 3.27, highMoodPct: 20.4,
    icon: "🚿",
    title: "Take a cold/cool shower",
    reason: "Shower appeared on 20.4% of high-mood days. Cold water triggers alertness hormones.",
    fixesIssue: "energy"
  },
  {
    act: "write diary",
    avgMood: 3.31, highMoodPct: 24.1,
    icon: "📓",
    title: "Journal for 10 minutes",
    reason: "Journaling appeared on 24.1% of high-mood days. Writing out stress reduces its mental load.",
    fixesIssue: "stress"
  }
];

function chooseRecharge() {
  document.querySelector('.choice-buttons').style.display = 'none';
  document.getElementById('rechargePanel').style.display = 'block';

  let recommended = [];

  if (userData.stress >= 6) {
    recommended.push(...ACTIVITY_DATA.filter(a => a.fixesIssue === "stress"));
  }
  if (userData.sleep < 6) {
    recommended.push(...ACTIVITY_DATA.filter(a => a.fixesIssue === "sleep"));
  }
  if (userData.energy <= 4) {
    recommended.push(...ACTIVITY_DATA.filter(a => a.fixesIssue === "energy"));
  }

  const seen = new Set();
  recommended = recommended.filter(a => {
    if (seen.has(a.act)) return false;
    seen.add(a.act);
    return true;
  }).slice(0, 4);

  if (recommended.length === 0) {
    recommended = ACTIVITY_DATA.slice(0, 3);
  }

  document.getElementById('activityList').innerHTML = recommended.map(a => `
    <li>
      <span class="act-icon">${a.icon}</span>
      <div>
        <strong>${a.title}</strong>
        <p class="act-reason">${a.reason}</p>
      </div>
    </li>
  `).join('');
}

localStorage.setItem("ai_suggestion", JSON.stringify({
  suggestedMinutes: sessionFocus >= 50 ? 180 : sessionFocus >= 35 ? 120 : 60,
  focus: sessionFocus,
  brk: sessionBreak,
  label: studyHours
}));

document.getElementById("studyHours").textContent  = studyHours;
document.getElementById("sessionPlan").textContent = `${sessionFocus} / ${sessionBreak}`;
document.getElementById("whyText").textContent     = whyText;

const bList = document.getElementById("breakdownList");
breakdown.forEach(item => {
  const div = document.createElement("div");
  div.className = "breakdown-item";
  div.innerHTML = `
    <div class="b-dot ${item.dot}"></div>
    <div class="b-label">${item.label}</div>
    <div class="b-time">${item.time}</div>
  `;
  bList.appendChild(div);
});

const tList = document.getElementById("tipsList");
tips.forEach(tip => {
  const li = document.createElement("li");
  li.innerHTML = `<span class="tip-dot"></span>${tip}`;
  tList.appendChild(li);
});

const now = new Date();
document.getElementById("todayDate").textContent = now.toLocaleDateString("en-US", {
  weekday: "long", month: "long", day: "numeric"
});
