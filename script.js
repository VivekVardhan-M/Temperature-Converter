// script.js
// Full behavior: conversion, history, theme persistence, bottom-bar opacity control, animated wallpaper lifecycle
// Adjusted: default opacity 50%, more star-shaped stars, rest unchanged

// --- DOM references
const tempInput = document.getElementById('tempInput');
const unitSelect = document.getElementById('unitSelect');
const resultEl = document.getElementById('result');
const historyList = document.getElementById('historyList');
const convertBtn = document.getElementById('convertBtn');
const resetBtn = document.getElementById('resetBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const themeToggle = document.getElementById('themeToggle');
const barThemeToggle = document.getElementById('barThemeToggle');
const opacityRange = document.getElementById('opacityRange');
const opacityValue = document.getElementById('opacityValue');
const converterCard = document.getElementById('converterCard');
const starsContainer = document.getElementById('stars');
const bodyEl = document.body;
const sunEl = document.querySelector('.sun');
const moonEl = document.querySelector('.moon');
const orbits = document.querySelectorAll('.orbit');

// --- Conversion logic
function convertTemp() {
  let temp = tempInput.value;
  let unit = unitSelect.value;

  if (temp === '' || isNaN(temp)) {
    showResult('⚠️ Please enter a valid number!', true);
    return;
  }

  temp = parseFloat(temp);
  let celsius, fahrenheit, kelvin;
  let display = '';

  if (unit === 'celsius') {
    fahrenheit = (temp * 9/5) + 32;
    kelvin = temp + 273.15;
    display = `${temp.toFixed(2)} °C = ${fahrenheit.toFixed(2)} °F = ${kelvin.toFixed(2)} K`;
  } else if (unit === 'fahrenheit') {
    celsius = (temp - 32) * 5/9;
    kelvin = celsius + 273.15;
    display = `${temp.toFixed(2)} °F = ${celsius.toFixed(2)} °C = ${kelvin.toFixed(2)} K`;
  } else if (unit === 'kelvin') {
    celsius = temp - 273.15;
    fahrenheit = (celsius * 9/5) + 32;
    display = `${temp.toFixed(2)} K = ${celsius.toFixed(2)} °C = ${fahrenheit.toFixed(2)} °F`;
  }

  showResult(display, false);
  addToHistory(display);
}

// Show result with animation
function showResult(text, isError) {
  resultEl.textContent = text;
  resultEl.style.color = isError ? 'crimson' : '';
  resultEl.style.opacity = '1';
  resultEl.style.transform = 'translateY(0)';
  if (!isError) {
    setTimeout(() => {
      resultEl.style.opacity = '0';
      resultEl.style.transform = 'translateY(8px)';
    }, 6000);
  }
}

// Reset form
function resetForm() {
  tempInput.value = '';
  unitSelect.value = 'celsius';
  resultEl.textContent = '';
  resultEl.style.opacity = '0';
}

// --- History
function addToHistory(entry) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString()} — ${entry}`;
  historyList.prepend(li);
  while (historyList.children.length > 50) historyList.removeChild(historyList.lastChild);
}

function clearHistory() {
  historyList.innerHTML = '';
}

// --- Theme persistence & toggle
function loadTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') {
    bodyEl.classList.remove('light');
    bodyEl.classList.add('dark');
  } else {
    bodyEl.classList.remove('dark');
    bodyEl.classList.add('light');
  }
  updateUIForTheme();
}

function toggleTheme() {
  bodyEl.classList.toggle('dark');
  bodyEl.classList.toggle('light');
  const current = bodyEl.classList.contains('dark') ? 'dark' : 'light';
  localStorage.setItem('theme', current);
  updateUIForTheme();
}

// Update UI elements that depend on theme
function updateUIForTheme() {
  if (bodyEl.classList.contains('dark')) {
    converterCard.style.background = 'rgba(12,16,22,0.78)';
    converterCard.style.color = '#eee';
    ensureStars();
    moonEl.style.opacity = '1';
    sunEl.style.opacity = '0';
  } else {
    converterCard.style.background = 'rgba(255,255,255,0.92)';
    converterCard.style.color = '#111';
    removeStars();
    moonEl.style.opacity = '0';
    sunEl.style.opacity = '1';
  }
}

// --- Opacity control (bottom bar)
// Default opacity is 50% unless user saved a different value
function loadOpacity() {
  const saved = localStorage.getItem('converterOpacity');
  const value = saved !== null ? Number(saved) : 50;
  opacityRange.value = value;
  opacityValue.textContent = `${value}%`;
  applyOpacity(value);
}

function applyOpacity(value) {
  const alpha = Math.max(0, Math.min(100, Number(value))) / 100;
  converterCard.style.opacity = String(alpha);
  localStorage.setItem('converterOpacity', String(value));
  opacityValue.textContent = `${value}%`;
}

// --- Stars generation for dark theme (blink & dim) with star shape
function ensureStars() {
  if (starsContainer.childElementCount > 0) return;
  // increase star density: area-based but denser than before
  const area = window.innerWidth * window.innerHeight;
  const count = Math.min(400, Math.max(80, Math.floor(area / 6000))); // more stars, capped
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const size = Math.random() * 3.6 + 0.8; // slightly larger range
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${left}%`;
    star.style.top = `${top}%`;
    const delay = Math.random() * 6;
    const dur = 1.2 + Math.random() * 3.8;
    star.style.animationDelay = `${delay}s`;
    star.style.animationDuration = `${dur}s`;
    const tint = Math.random() > 0.92 ? 'rgba(255,240,200,0.98)' : 'rgba(255,255,255,0.9)';
    star.style.background = tint;
    star.style.boxShadow = `0 0 ${Math.random() * 6 + 2}px ${tint}`;
    // slight rotation for variety
    star.style.transform = `rotate(${Math.random() * 360}deg)`;
    starsContainer.appendChild(star);
  }
  starsContainer.style.opacity = '1';
}

// Remove stars when switching to light theme
function removeStars() {
  starsContainer.innerHTML = '';
  starsContainer.style.opacity = '0';
}

// --- Initialize planets rotation offsets for liveliness
function initPlanets() {
  orbits.forEach((o, idx) => {
    const offset = Math.random() * 360;
    o.style.transform = `translate(-50%,-50%) rotate(${offset}deg)`;
    const base = [12, 18, 24, 30, 40, 52][idx] || (20 + idx * 6);
    const speed = base + Math.random() * 8;
    o.style.animationDuration = `${speed}s`;
  });
  sunEl.style.animationDuration = `${5 + Math.random() * 3}s`;
}

// --- Event listeners
convertBtn.addEventListener('click', convertTemp);
resetBtn.addEventListener('click', resetForm);
clearHistoryBtn.addEventListener('click', clearHistory);
themeToggle.addEventListener('click', () => {
  toggleTheme();
  if (bodyEl.classList.contains('dark')) ensureStars();
  else removeStars();
});
barThemeToggle.addEventListener('click', () => {
  toggleTheme();
  if (bodyEl.classList.contains('dark')) ensureStars();
  else removeStars();
});

opacityRange.addEventListener('input', (e) => {
  applyOpacity(e.target.value);
});

// Keyboard: Enter to convert
tempInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') convertTemp();
});

// On load: restore theme, opacity, init planets and stars if needed
window.addEventListener('load', () => {
  loadTheme();
  loadOpacity();
  initPlanets();
  if (bodyEl.classList.contains('dark')) ensureStars();
});

// Re-generate stars on resize for better distribution
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (bodyEl.classList.contains('dark')) {
      starsContainer.innerHTML = '';
      ensureStars();
    }
  }, 300);
});
