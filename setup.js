const moodData   = JSON.parse(localStorage.getItem("moodlog_data")) || {};
const aiSuggest  = JSON.parse(localStorage.getItem("ai_suggestion")) || null;

const suggestionText = document.getElementById("suggestionText");
const focusText      = document.getElementById("focusText");

let suggestedMinutes, focus, brk;

if (aiSuggest) {
  suggestedMinutes = aiSuggest.suggestedMinutes;
  focus            = aiSuggest.focus;
  brk              = aiSuggest.brk;
  suggestionText.textContent = aiSuggest.label;
  focusText.textContent      = `${focus} min focus / ${brk} min break`;
} else {
  suggestedMinutes = 90;
  focus = 35;
  brk   = 10;
  suggestionText.textContent = "1h 30m";
  focusText.textContent      = `${focus} min focus / ${brk} min break`;
}

const slider           = document.getElementById("durationSlider");
const sliderValue      = document.getElementById("sliderValue");
const customSliderCard = document.getElementById("customSliderCard");
const startBtn         = document.getElementById("startBtn");

let selectedMinutes = suggestedMinutes;

slider.value = Math.min(suggestedMinutes, 180);
updateSliderFill();

slider.addEventListener("input", () => {
  selectedMinutes = parseInt(slider.value);
  sliderValue.textContent = selectedMinutes;
  updateSliderFill();
  updateStartBtn();
});

function updateSliderFill() {
  const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
  slider.style.background =
    `linear-gradient(to right, #2d5be3 0%, #2d5be3 ${pct}%, #eef3ff ${pct}%, #eef3ff 100%)`;
}

const durationBtns = document.querySelectorAll(".duration-btn");

durationBtns.forEach(btn => {
  btn.classList.remove("active");
  if (parseInt(btn.dataset.minutes) === suggestedMinutes) {
    btn.classList.add("active");
  }
});

durationBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    durationBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    if (btn.dataset.minutes === "custom") {
      customSliderCard.style.display = "block";
      selectedMinutes = parseInt(slider.value);
    } else {
      customSliderCard.style.display = "none";
      selectedMinutes = parseInt(btn.dataset.minutes);
      slider.value = selectedMinutes <= 180 ? selectedMinutes : 180;
      updateSliderFill();
    }

    updateStartBtn();
  });
});

const dropdownBtn     = document.getElementById("dropdownBtn");
const dropdownMenu    = document.getElementById("dropdownMenu");
const selectedSubject = document.getElementById("selectedSubject");
const arrow           = document.getElementById("arrow");
const otherInputWrap  = document.getElementById("otherInputWrap");
const otherInput      = document.getElementById("otherSubjectInput");

dropdownBtn.addEventListener("click", () => {
  dropdownMenu.classList.toggle("show");
  arrow.classList.toggle("rotate");
});

document.querySelectorAll(".dropdown-item").forEach(item => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".dropdown-item").forEach(i => i.classList.remove("active"));
    item.classList.add("active");

    const isOther = item.dataset.value === "other" || item.textContent.trim() === "Other";

    if (isOther) {
      selectedSubject.textContent = "Other";
      otherInputWrap.style.display = "block";
      setTimeout(() => otherInput.focus(), 50);
    } else {
      selectedSubject.textContent = item.textContent.trim();
      otherInputWrap.style.display = "none";
      otherInput.value = "";
    }

    dropdownMenu.classList.remove("show");
    arrow.classList.remove("rotate");
  });
});

otherInput.addEventListener("input", () => {
  const val = otherInput.value.trim();
  selectedSubject.textContent = val.length > 0 ? val : "Other";
});

document.addEventListener("click", e => {
  if (!e.target.closest(".dropdown")) {
    dropdownMenu.classList.remove("show");
    arrow.classList.remove("rotate");
  }
});

function updateStartBtn() {
  const textNode = startBtn.childNodes[0];
  if (textNode && textNode.nodeType === Node.TEXT_NODE) {
    textNode.textContent = `Start studying — ${formatMinutes(selectedMinutes)} `;
  }
}

updateStartBtn();

function formatMinutes(mins) {
  mins = Number(mins);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h)      return `${h}h`;
  return `${m}m`;
}

startBtn.addEventListener("click", () => {
  const subject = otherInput && otherInput.value.trim().length > 0
    ? otherInput.value.trim()
    : selectedSubject.textContent;

  const session = {
    duration: selectedMinutes,
    subject:  subject
  };

  localStorage.removeItem("remainingSeconds");
  localStorage.removeItem("breaksTaken");

  localStorage.setItem("studySession", JSON.stringify(session));

  window.location.href = "study.html";
});
