const sessionData = JSON.parse(localStorage.getItem("studySession")) || {};
const moodData    = JSON.parse(localStorage.getItem("moodlog_data"))  || {};

const timerEl         = document.getElementById("timer");
const progressPercent = document.getElementById("progressPercent");
const progressRing    = document.getElementById("progressRing");
const studiedDisplay  = document.getElementById("studiedDisplay");
const targetDisplay   = document.getElementById("targetDisplay");
const breaksDisplay   = document.getElementById("breaksDisplay");
const subjectDisplay  = document.getElementById("subjectDisplay");
const moodChip        = document.getElementById("moodChip");
const statusBadge     = document.getElementById("statusBadge");
const breakBtn        = document.getElementById("breakBtn");
const finishBtn       = document.getElementById("finishBtn");

const totalMinutes   = Number(sessionData.duration || 90);
const totalSeconds   = totalMinutes * 60;
const circumference  = 2 * Math.PI * 72;

let remainingSeconds = localStorage.getItem("remainingSeconds") !== null
  ? Number(localStorage.getItem("remainingSeconds"))
  : totalSeconds;

let breaksTaken = Number(localStorage.getItem("breaksTaken")) || 0;

subjectDisplay.textContent = (sessionData.subject || "Mathematics").toUpperCase();
targetDisplay.textContent  = formatMinutes(totalMinutes);
breaksDisplay.textContent  = breaksTaken;

const moodEmojiMap = { Rad:"😊", Good:"🙂", Neutral:"😐", Bad:"☹️", Awful:"😫" };
const mood = moodData.mood || "Neutral";
moodChip.textContent = `${moodEmojiMap[mood] || "😐"} ${mood}`;

progressRing.style.strokeDasharray  = circumference;
progressRing.style.strokeDashoffset = circumference;

updateDisplay();

const timerInterval = setInterval(() => {
  if (remainingSeconds <= 0) {
    clearInterval(timerInterval);
    timerEl.textContent = "00:00:00";
    statusBadge.innerHTML = "<span class='pulse-dot'></span> Session complete!";
    localStorage.removeItem("remainingSeconds");
    return;
  }

  remainingSeconds--;
  updateDisplay();
}, 1000);

function updateDisplay() {
  const hrs  = Math.floor(remainingSeconds / 3600);
  const mins = Math.floor((remainingSeconds % 3600) / 60);
  const secs = remainingSeconds % 60;
  timerEl.textContent = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;

  const elapsedSeconds = totalSeconds - remainingSeconds;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const pct            = Math.min(100, Math.floor((elapsedSeconds / totalSeconds) * 100));

  progressPercent.textContent = `${pct}%`;
  studiedDisplay.textContent  = `${elapsedMinutes}m`;

  const offset = circumference - (pct / 100) * circumference;
  progressRing.style.strokeDashoffset = offset;
}

breakBtn.addEventListener("click", () => {
  clearInterval(timerInterval);
  breaksTaken++;
  localStorage.setItem("remainingSeconds", remainingSeconds);
  localStorage.setItem("breaksTaken", breaksTaken);
  window.location.href = "break.html";
});

finishBtn.addEventListener("click", () => {
  clearInterval(timerInterval);

  

  const studiedMinutes = Math.floor((totalSeconds - remainingSeconds) / 60);

  
  

  function calcReadiness(d) {
    const focusNorm  = (d.focus      || 5) / 10;
    const sleepNorm  = Math.min((d.sleep || 6) / 9, 1);
    const stressNorm = (10 - (d.stress || 5)) / 10;
    const energyNorm = (d.energy     || 5) / 10;
    const motivNorm  = (d.motivation || 5) / 10;
    return (
      focusNorm  * 0.30 +
      sleepNorm  * 0.25 +
      stressNorm * 0.20 +
      energyNorm * 0.15 +
      motivNorm  * 0.10
    ) * 10;
  }

  const readinessScore  = calcReadiness(moodData);
  const completionRatio = studiedMinutes === 0 ? 0 : Math.min(studiedMinutes / totalMinutes, 1);

  
  const score = parseFloat((readinessScore * 0.6 + completionRatio * 10 * 0.4).toFixed(1));

  

  const sessionHistory = JSON.parse(localStorage.getItem("studyHistory")) || [];
  const nowDate = new Date();

  

  sessionHistory.push({
    subject:  sessionData.subject || "Mathematics",
    minutes:  studiedMinutes,
    score:    score,
    breaks:   breaksTaken,
    mood:     mood,
    date:     nowDate,
    time:     nowDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    fullDate: nowDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase()
  });

  

  localStorage.setItem("studyHistory", JSON.stringify(sessionHistory));

  

  localStorage.removeItem("remainingSeconds");
  localStorage.removeItem("breaksTaken");

  

  window.location.href = "tracker.html";
});

function pad(n) { return String(n).padStart(2, "0"); }

function formatMinutes(mins) {
  mins = Number(mins);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h)      return `${h}h`;
  return `${m}m`;
}
