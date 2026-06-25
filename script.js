function updateSliderFill(slider) {
  const min = parseFloat(slider.min);
  const max = parseFloat(slider.max);
  const val = parseFloat(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
 
  const isBlue = slider.classList.contains('blue-slider');
  const activeColor = isBlue ? '#2d5be3' : '#e83e8c';
  const trackColor  = isBlue ? '#eef3ff'  : '#fff0f6';
 
  slider.style.background =
    `linear-gradient(to right, ${activeColor} 0%, ${activeColor} ${pct}%, ${trackColor} ${pct}%, ${trackColor} 100%)`;
}
 
function setupSlider(sliderId, valueId) {
  const slider = document.getElementById(sliderId);
  const display = document.getElementById(valueId);
 
  if (!slider || !display) return;
 
  
  updateSliderFill(slider);
 
  slider.addEventListener('input', () => {
    display.textContent = slider.value;
    updateSliderFill(slider);
  });
}
 
setupSlider('stressSlider',     'stressValue');
setupSlider('sleepSlider',      'sleepValue');
setupSlider('energySlider',     'energyValue');
setupSlider('focusSlider',      'focusValue');
setupSlider('motivationSlider', 'motivationValue');
 
 

 
function selectMood(btn) {
  
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
 
  const emoji = btn.dataset.emoji;
  const mood  = btn.dataset.mood;
 
  document.querySelector('#selectedMood .sel-emoji').textContent = emoji;
  document.querySelector('#selectedMood .sel-value').textContent = mood;
}
 
 

 
(function setDefaults() {
  const now = new Date();
 
  const dateInput = document.getElementById('dateInput');
  if (dateInput) {
    dateInput.value = now.toISOString().split('T')[0];
  }
 
  const timeInput = document.getElementById('timeInput');
  if (timeInput) {
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    timeInput.value = `${hh}:${mm}`;
  }
})();
 
 

function goToRecommendation() {
  const mood = document.querySelector('.mood-btn.active')?.dataset.mood || 'Neutral';

  const userData = {
    mood:       mood,
    stress:     parseInt(document.getElementById('stressSlider').value),
    sleep:      parseInt(document.getElementById('sleepSlider').value),
    energy:     parseInt(document.getElementById('energySlider').value),
    focus:      parseInt(document.getElementById('focusSlider').value),
    motivation: parseInt(document.getElementById('motivationSlider').value),
    date:       document.getElementById('dateInput').value,
    time:       document.getElementById('timeInput').value,
  };

  localStorage.setItem('moodlog_data', JSON.stringify(userData));
  window.location.href = 'recommendation.html';
}
