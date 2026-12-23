(() => {
  "use strict";

  const ANIMATION_MS = 58000;
  const cues = [
    { at: 2000, text: "You know it's true" },
    { at: 6800, text: "Yeah I miss you" },
    { at: 11600, text: "You know it's true" },
    { at: 16700, text: "So, what if I call?" },
    { at: 20800, text: "And you pick up the phone" },
    { at: 25900, text: "And I use this holiday" },
    { at: 29300, text: "To make my way to your ghost" },
    { at: 35000, text: "Oh, what if you're lonely?" },
    { at: 40100, text: "You know I am too" },
    { at: 44300, text: "And I get the chance to say" },
    { at: 48300, text: "Merry Christmas, I miss you" },
    { at: 55000, text: "I MISS YOU WENDY" }
  ];

  const stage = document.getElementById("stage");
  const line = document.getElementById("wordLine");
  const reflection = document.getElementById("reflection");
  const progress = document.getElementById("timelineProgress");
  const timeReadout = document.getElementById("timelineTime");
  const soundtrack = document.getElementById("soundtrack");
  const startScreen = document.getElementById("startScreen");
  const startButton = document.getElementById("startButton");
  const startHint = document.getElementById("startHint");
  const noteScreen = document.getElementById("noteScreen");
  const audioToggle = document.getElementById("audioToggle");
  const replayButton = document.getElementById("replayButton");
  const noteReplay = document.getElementById("noteReplay");
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  const snowCanvas = document.getElementById("snowfall");
  const snowCtx = snowCanvas.getContext("2d");

  let snowflakes = [];
  let dust = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let lastCue = -2;
  let animationFinished = false;
  let rafId = 0;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function renderCue(index) {
    if (index === lastCue) return;
    lastCue = index;
    line.replaceChildren();
    reflection.textContent = "";
    line.classList.remove("lyric-in");
    if (index < 0) return;

    const cue = cues[index];
    const nextAt = index + 1 < cues.length ? cues[index + 1].at : ANIMATION_MS;
    const available = Math.max(900, nextAt - cue.at - 350);
    const words = cue.text.split(/\s+/);
    const stagger = clamp(available / (words.length * 2.8), 145, 285);

    words.forEach((word, i) => {
      const span = document.createElement("span");
      const isWendy = /(^|[^a-z])wendy([^a-z]|$)/i.test(word);
      span.className = isWendy ? "lyric-word lyric-word-name" : "lyric-word";
      span.textContent = word + (i < words.length - 1 ? " " : "");
      span.style.setProperty("--delay", `${Math.round(i * stagger)}ms`);
      line.appendChild(span);
    });
    reflection.textContent = cue.text;
    void line.offsetWidth;
    line.classList.add("lyric-in");
  }

  function showNote() {
    if (animationFinished) return;
    animationFinished = true;
    line.replaceChildren();
    noteScreen.classList.remove("hidden");
    noteScreen.setAttribute("aria-hidden", "false");
    stage.classList.add("note-open");
  }

  function updateClock() {
    if (animationFinished) return;
    const elapsed = Math.max(0, soundtrack.currentTime * 1000);
    if (elapsed >= ANIMATION_MS || soundtrack.ended) {
      renderCue(cues.length - 1);
      progress.style.width = "100%";
      timeReadout.innerHTML = '00:58 <i>/</i> 00:58';
      showNote();
      return;
    }

    let active = -1;
    for (let i = cues.length - 1; i >= 0; i--) {
      if (elapsed >= cues[i].at) {
        active = i;
        break;
      }
    }
    renderCue(active);
    progress.style.width = `${(elapsed / ANIMATION_MS) * 100}%`;
    const seconds = Math.floor(elapsed / 1000);
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    timeReadout.innerHTML = `${mm}:${ss} <i>/</i> 00:58`;
    rafId = requestAnimationFrame(updateClock);
  }

  async function begin() {
    try {
      soundtrack.currentTime = 0;
      await soundtrack.play();
    } catch (_) {
      startHint.textContent = "The music could not start. Check the audio file and try again.";
      return;
    }

    animationFinished = false;
    lastCue = -2;
    renderCue(-1);
    progress.style.width = "0%";
    timeReadout.innerHTML = '00:00 <i>/</i> 00:58';
    noteScreen.classList.add("hidden");
    noteScreen.setAttribute("aria-hidden", "true");
    stage.classList.remove("note-open");
    startScreen.classList.add("hidden");
    audioToggle.classList.remove("hidden");
    replayButton.classList.remove("hidden");
    setAudioToggle();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(updateClock);
  }

  function setAudioToggle() {
    const paused = soundtrack.paused;
    audioToggle.textContent = paused ? "♫ PLAY" : "♫ PAUSE";
    audioToggle.setAttribute("aria-label", paused ? "Play music" : "Pause music");
  }

  async function toggleAudio() {
    if (soundtrack.paused) {
      try {
        await soundtrack.play();
      } catch (_) {
        startHint.textContent = "The music could not start. Check the audio file and try again.";
      }
    } else {
      soundtrack.pause();
    }
    setAudioToggle();
  }

  function fit() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    [canvas, snowCanvas].forEach((element) => {
      element.width = Math.floor(width * dpr);
      element.height = Math.floor(height * dpr);
      element.style.width = `${width}px`;
      element.style.height = `${height}px`;
    });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    snowflakes = Array.from({ length: Math.min(220, Math.max(105, Math.floor(width * height / 7000))) }, () => {
      const foreground = Math.random() < 0.22;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: foreground ? Math.random() * 2.5 + 2 : Math.random() * 1.7 + 0.7,
        speed: foreground ? Math.random() * 0.9 + 0.55 : Math.random() * 0.62 + 0.26,
        drift: (Math.random() - 0.5) * (foreground ? 0.75 : 0.42),
        phase: Math.random() * Math.PI * 2,
        alpha: foreground ? Math.random() * 0.48 + 0.32 : Math.random() * 0.36 + 0.16,
        crystal: foreground && Math.random() < 0.62
      };
    });
    dust = Array.from({ length: Math.min(100, Math.max(40, Math.floor(width * height / 13500))) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.15 + 0.3,
      vx: (Math.random() - 0.5) * 0.13,
      vy: Math.random() * -0.16 - 0.025,
      alpha: Math.random() * 0.3 + 0.08,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function animateAtmosphere() {
    snowCtx.clearRect(0, 0, width, height);
    for (const flake of snowflakes) {
      flake.phase += 0.01;
      flake.x += flake.drift + Math.sin(flake.phase) * 0.16;
      flake.y += flake.speed;
      if (flake.y > height + 8) {
        flake.y = -8;
        flake.x = Math.random() * width;
      }
      if (flake.x < -8) flake.x = width + 8;
      if (flake.x > width + 8) flake.x = -8;
      snowCtx.save();
      snowCtx.translate(flake.x, flake.y);
      snowCtx.rotate(flake.phase * 0.16);
      snowCtx.globalAlpha = flake.alpha;
      snowCtx.shadowColor = "rgba(210,228,255,.62)";
      snowCtx.shadowBlur = flake.r * 2.7;
      if (flake.crystal) {
        snowCtx.strokeStyle = "rgba(245,248,255,.98)";
        snowCtx.lineWidth = Math.max(0.8, flake.r * 0.2);
        snowCtx.lineCap = "round";
        for (let arm = 0; arm < 6; arm++) {
          snowCtx.save();
          snowCtx.rotate(arm * Math.PI / 3);
          snowCtx.beginPath();
          snowCtx.moveTo(0, 0);
          snowCtx.lineTo(0, flake.r * 2.05);
          snowCtx.moveTo(0, flake.r * 1.15);
          snowCtx.lineTo(-flake.r * 0.48, flake.r * 1.55);
          snowCtx.moveTo(0, flake.r * 1.15);
          snowCtx.lineTo(flake.r * 0.48, flake.r * 1.55);
          snowCtx.stroke();
          snowCtx.restore();
        }
      } else {
        snowCtx.beginPath();
        snowCtx.fillStyle = "rgba(248,250,255,.98)";
        snowCtx.arc(0, 0, flake.r, 0, Math.PI * 2);
        snowCtx.fill();
      }
      snowCtx.restore();
    }
    snowCtx.shadowBlur = 0;

    ctx.clearRect(0, 0, width, height);
    for (const particle of dust) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.phase += 0.014;
      if (particle.y < -8) {
        particle.y = height + 8;
        particle.x = Math.random() * width;
      }
      if (particle.x < -8) particle.x = width + 8;
      if (particle.x > width + 8) particle.x = -8;
      ctx.beginPath();
      ctx.fillStyle = `rgba(205,225,255,${particle.alpha * (0.7 + Math.sin(particle.phase) * 0.3)})`;
      ctx.shadowColor = "rgba(150,190,255,.4)";
      ctx.shadowBlur = particle.r * 3;
      ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(animateAtmosphere);
  }

  startButton.addEventListener("click", begin);
  audioToggle.addEventListener("click", toggleAudio);
  replayButton.addEventListener("click", begin);
  noteReplay.addEventListener("click", begin);
  soundtrack.addEventListener("play", setAudioToggle);
  soundtrack.addEventListener("pause", setAudioToggle);
  soundtrack.addEventListener("ended", showNote);

  fit();
  animateAtmosphere();
  window.addEventListener("resize", fit);
})();
