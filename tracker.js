document.getElementById("dateText").textContent = new Date().toLocaleDateString("en-US", {
  weekday: "long", month: "long", day: "numeric"
});

const history = JSON.parse(localStorage.getItem("studyHistory")) || [];

const moodEmojiMap = { Rad:"😊", Good:"🙂", Neutral:"😐", Bad:"☹️", Awful:"😫" };

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

const todayStr  = new Date().toDateString();
const todayData = history.filter(item => new Date(item.date).toDateString() === todayStr);

const totalTodayMinutes = todayData.reduce((sum, item) => sum + item.minutes, 0);
const todayAvgScore     = todayData.length > 0
  ? (todayData.reduce((sum, item) => sum + item.score, 0) / todayData.length).toFixed(1)
  : null;

document.getElementById("todayMinutes").textContent  = totalTodayMinutes > 0 ? `${totalTodayMinutes}m` : "0m";
document.getElementById("todaySessions").textContent = todayData.length;
document.getElementById("todayScore").textContent    = todayAvgScore ?? "—";

const todayList = document.getElementById("todaySessionsList");

if (todayData.length === 0) {
  todayList.innerHTML = `<div class="empty-state">No sessions yet today. Start one to see it here.</div>`;
} else {
  todayList.innerHTML = "";
  todayData.forEach(item => {
    const row = document.createElement("div");
    row.className = "session-row";
    row.innerHTML = `
      <div class="session-left">
        <div class="session-subject">${item.subject}</div>
        <div class="session-time">${item.mood ? moodEmojiMap[item.mood] + ' ' + item.mood + ' · ' : ''}${item.time} · ${item.breaks} break${item.breaks !== 1 ? 's' : ''}</div>
      </div>
      <div class="session-right">
        <div class="session-duration">${item.minutes}m</div>
        <div class="session-score">score ${item.score}</div>
      </div>
    `;
    todayList.appendChild(row);
  });
}

const totalWeeklyMinutes = history.reduce((sum, item) => sum + item.minutes, 0);
const weeklyAvgScore     = history.length > 0
  ? (history.reduce((sum, item) => sum + item.score, 0) / history.length).toFixed(1)
  : null;

document.getElementById("weeklyMinutes").textContent  = totalWeeklyMinutes > 0 ? `${totalWeeklyMinutes}m` : "0m";
document.getElementById("weeklySessions").textContent = history.length;
document.getElementById("weeklyScore").textContent    = weeklyAvgScore ?? "—";

const chartEl = document.getElementById("weekChart");
const days    = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const today   = new Date();

const dayOfWeek = today.getDay(); 
const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

const weekStart = new Date(today);
weekStart.setDate(today.getDate() - daysFromMonday);

const thisWeek = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(weekStart);
  d.setDate(weekStart.getDate() + i);
  return d;
});

const minutesPerDay = thisWeek.map(d => {
  const dStr = d.toDateString();
  return history
    .filter(item => new Date(item.date).toDateString() === dStr)
    .reduce((sum, item) => sum + item.minutes, 0);
});

const maxMinutes = Math.max(...minutesPerDay, 1);

thisWeek.forEach((d, i) => {
  const isToday   = d.toDateString() === todayStr;
  const mins      = minutesPerDay[i];
  const heightPct = Math.max(4, Math.round((mins / maxMinutes) * 80));

  const col = document.createElement("div");
  col.className = "day-bar";
  col.innerHTML = `
    <div class="bar ${mins > 0 ? "has-data" : ""} ${isToday ? "today" : ""}"
         style="height:${heightPct}px"></div>
    <span class="day-label ${isToday ? "today-label" : ""}">${days[i]}</span>
  `;
  chartEl.appendChild(col);
});

const historyList = document.getElementById("historyList");

if (history.length === 0) {
  historyList.innerHTML = `<div class="empty-state">No history yet. Complete a session to see it here.</div>`;
} else {
  historyList.innerHTML = "";
  
  [...history].reverse().forEach(item => {
    const el = document.createElement("div");
    el.className = "history-item";
    el.innerHTML = `
      <div class="history-left">
        <div class="history-date">${item.fullDate || new Date(item.date).toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" }).toUpperCase()}</div>
        <div class="history-subject">${item.subject}</div>
        <div class="history-meta">${item.mood ? moodEmojiMap[item.mood] + ' ' + item.mood + ' · ' : ''}${item.breaks} break${item.breaks !== 1 ? 's' : ''} · ${item.time}</div>
      </div>
      <div class="history-right">
        <div class="history-duration">${item.minutes}m</div>
        <div class="history-score">score ${item.score}</div>
      </div>
    `;
    historyList.appendChild(el);
  });
}

document.getElementById("newSessionBtn").addEventListener("click", () => {
  window.location.href = "index.html";
});

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  if (confirm("Clear all study history? This cannot be undone.")) {
    localStorage.removeItem("studyHistory");
    location.reload();
  }
});

document.getElementById("insightsBtn").addEventListener("click", () => {
  const btn    = document.getElementById("insightsBtn");
  const output = document.getElementById("insightsOutput");
  const text   = document.getElementById("insightsText");

  btn.classList.add("loading");
  btn.childNodes[0].textContent = "Generating… ";

  setTimeout(() => {
    output.style.display = "block";

    
    let insights = [];

    
    if (totalWeeklyMinutes === 0) {
      insights.push("You haven't logged any sessions this week yet. Even one short session today will get the ball rolling!");
    } else if (totalWeeklyMinutes < 60) {
      insights.push(`You studied ${totalWeeklyMinutes} minutes this week — that's a start, but try to aim for at least 60 minutes to build a consistent habit.`);
    } else if (totalWeeklyMinutes < 300) {
      insights.push(`You put in ${totalWeeklyMinutes} minutes this week. That's decent! The dataset shows mid-productivity students average around 270 min/week — you're in that range.`);
    } else {
      insights.push(`Great effort — ${totalWeeklyMinutes} minutes studied this week! High-productivity students in the dataset average around 385 min/week, and you're on track with that.`);
    }

    
    const activeDays = thisWeek.filter((d, i) => minutesPerDay[i] > 0).length;
    if (activeDays === 0) {
      insights.push("Try to spread your study across multiple days — consistency matters more than cramming.");
    } else if (activeDays <= 2) {
      insights.push(`You only studied on ${activeDays} day(s) this week. Spreading sessions across 4–5 days helps with memory retention way more than doing it all at once.`);
    } else if (activeDays <= 4) {
      insights.push(`You were active on ${activeDays} days this week — pretty good consistency! Aim for 5 days to really lock in the habit.`);
    } else {
      insights.push(`You showed up ${activeDays} days this week — that's a solid streak! Consistent daily studying is one of the biggest predictors of performance in the dataset.`);
    }

    
    const avgScoreNum = parseFloat(weeklyAvgScore);
    if (!isNaN(avgScoreNum)) {
      if (avgScoreNum >= 7) {
        insights.push(`Your average readiness score this week was ${avgScoreNum}/10 — that's in the high-productivity range. Keep an eye on your sleep and focus to maintain it.`);
      } else if (avgScoreNum >= 5) {
        insights.push(`Your average readiness score was ${avgScoreNum}/10, which puts you in the mid range. Small improvements in sleep or stress management could push you into the high tier.`);
      } else {
        insights.push(`Your average readiness score was ${avgScoreNum}/10 — a bit low. The dataset links low scores mainly to poor sleep and high stress. Try prioritising rest this week.`);
      }
    }

    
    const maxMins = Math.max(...minutesPerDay);
    if (maxMins > 0) {
      const bestDayIndex = minutesPerDay.indexOf(maxMins);
      const dayNames = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
      insights.push(`Your best day was ${dayNames[bestDayIndex]} with ${maxMins} minutes studied. What made that day work? Try to recreate that setup more often!`);
    }

    text.textContent = insights.join(" ");

    btn.classList.remove("loading");
    btn.childNodes[0].textContent = "Regenerate insights ";
  }, 1200);
});
