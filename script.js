let audioContext;
let isPlaying = false;
let stepIndex = 0;
let tempo = 120;
let timerId;

let tracks = [
  { name: 'kick', steps: Array(16).fill(false), color: '#ff6b6b' },
  { name: 'snare', steps: Array(16).fill(false), color: '#4ecdc4' },
  { name: 'hihat', steps: Array(16).fill(false), color: '#ffa502' },
  { name: 'clap', steps: Array(16).fill(false), color: '#5563de' }
];

function initSequencer() {
  createSteps();
  createVisualizer();
  setupEventListeners();
}

function createSteps() {
  tracks.forEach((track, trackIndex) => {
    const stepsContainer = document.getElementById(`${track.name}-steps`);
    stepsContainer.innerHTML = '';

    for (let i = 0; i < 16; i++) {
      const step = document.createElement('div');
      step.className = 'step';
      step.dataset.track = trackIndex;
      step.dataset.step = i;

      if (track.steps[i]) step.classList.add('active');

      step.addEventListener('click', () => toggleStep(trackIndex, i));
      stepsContainer.appendChild(step);
    }
  });
}

function createVisualizer() {
  const visualizer = document.getElementById('visualizer');
  visualizer.innerHTML = '';

  for (let i = 0; i < 32; i++) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = '5px';
    visualizer.appendChild(bar);
  }
}

function toggleStep(trackIndex, stepIndex) {
  tracks[trackIndex].steps[stepIndex] = !tracks[trackIndex].steps[stepIndex];
  updateStepDisplay(trackIndex, stepIndex);
}

function updateStepDisplay(trackIndex, stepIndex) {
  const step = document.querySelector(`.step[data-track="${trackIndex}"][data-step="${stepIndex}"]`);
  if (tracks[trackIndex].steps[stepIndex]) {
    step.classList.add('active');
  } else {
    step.classList.remove('active');
  }
}

function playSequence() {
  if (isPlaying) return;

  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  isPlaying = true;
  document.getElementById('playBtn').textContent = '⏸ Pause';

  const interval = (60 / tempo) * 250; // step duration

  timerId = setInterval(() => {
    document.querySelectorAll('.step').forEach(step => step.classList.remove('playing'));

    tracks.forEach((track, trackIndex) => {
      const step = document.querySelector(`.step[data-track="${trackIndex}"][data-step="${stepIndex}"]`);
      if (step) step.classList.add('playing');
    });

    tracks.forEach(track => {
      if (track.steps[stepIndex]) playSound(track.name);
    });

    updateVisualizer();
    stepIndex = (stepIndex + 1) % 16;
  }, interval);
}

function stopSequence() {
  isPlaying = false;
  clearInterval(timerId);
  document.getElementById('playBtn').textContent = '▶️ Play';
}

// ✅ SOUND ENGINE
function playSound(type) {
  if (!audioContext) return;

  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.connect(gain);
  gain.connect(audioContext.destination);

  if (type === "kick") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
    gain.gain.setValueAtTime(1, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
  }

  if (type === "snare") {
    const bufferSize = audioContext.sampleRate * 0.2;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    const noiseFilter = audioContext.createBiquadFilter();
    noiseFilter.type = "highpass";
    noiseFilter.frequency.value = 1000;
    noise.connect(noiseFilter).connect(gain);
    noise.start();
    noise.stop(audioContext.currentTime + 0.2);
  }

  if (type === "hihat") {
    const bufferSize = audioContext.sampleRate * 0.05;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    const bandpass = audioContext.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 8000;
    noise.connect(bandpass).connect(gain);
    noise.start();
    noise.stop(audioContext.currentTime + 0.05);
  }

  if (type === "clap") {
    const bufferSize = audioContext.sampleRate * 0.2;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    const noiseFilter = audioContext.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 2000;
    noise.connect(noiseFilter).connect(gain);
    noise.start();
    noise.stop(audioContext.currentTime + 0.3);
  }

  osc.start();
  osc.stop(audioContext.currentTime + 0.5);
}

// ✅ VISUALIZER
function updateVisualizer() {
  const bars = document.querySelectorAll('.bar');
  bars.forEach(bar => {
    bar.style.height = `${Math.random() * 100}px`;
  });
}

// ✅ EVENT LISTENERS
function setupEventListeners() {
  document.getElementById('playBtn').addEventListener('click', () => {
    if (isPlaying) stopSequence();
    else playSequence();
  });

  document.getElementById('tempo').addEventListener('input', (e) => {
    tempo = parseInt(e.target.value, 10);
    if (isPlaying) {
      stopSequence();
      playSequence();
    }
  });
}

window.onload = initSequencer;
