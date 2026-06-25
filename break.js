const breaksTaken = Number(localStorage.getItem("breaksTaken")) || 1;
document.getElementById("breakCountDisplay").textContent = breaksTaken;

let seconds = 0;
const stopwatchEl = document.getElementById("breakTimer");

const stopwatch = setInterval(() => {
  seconds++;
  stopwatchEl.textContent = formatTime(seconds);
}, 1000);

function formatTime(total) {
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

document.getElementById("resumeBtn").addEventListener("click", () => {
  clearInterval(stopwatch);
  
  window.location.href = "study.html";
});

document.getElementById("endBtn").addEventListener("click", () => {
  if (confirm("End your session and go back to setup?")) {
    clearInterval(stopwatch);
    localStorage.removeItem("remainingSeconds");
    localStorage.removeItem("breaksTaken");
    window.location.href = "setup.html";
  }
});
