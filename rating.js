(() => {
  const key = "joraiin_private_visual_ratings_v1";
  const panel = document.getElementById("ratingPanel");
  const choices = document.getElementById("ratingChoices");
  const next = document.getElementById("ratingContinue");
  const confirm = document.getElementById("ratingConfirm");
  const selectedScore = document.getElementById("selectedScore");
  const nameForm = document.getElementById("ratingNameForm");
  const thanks = document.getElementById("ratingThanks");
  const average = document.getElementById("ratingAverage");
  const count = document.getElementById("ratingCount");
  let score = 0;

  function read() {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); }
    catch (_) { return []; }
  }
  function summary() {
    const rows = read();
    count.textContent = rows.length;
    average.textContent = rows.length ? (rows.reduce((n, item) => n + item.score, 0) / rows.length).toFixed(1) : "—";
  }
  choices.addEventListener("click", event => {
    const btn = event.target.closest("button[data-score]");
    if (!btn) return;
    score = Number(btn.dataset.score);
    choices.querySelectorAll("button").forEach(b => b.classList.toggle("selected", Number(b.dataset.score) === score));
    next.disabled = false;
  });
  next.addEventListener("click", () => {
    if (!score) return;
    selectedScore.textContent = score;
    choices.classList.add("hidden"); next.classList.add("hidden"); confirm.classList.remove("hidden");
  });
  document.getElementById("ratingBack").addEventListener("click", () => {
    confirm.classList.add("hidden"); choices.classList.remove("hidden"); next.classList.remove("hidden");
  });
  document.getElementById("ratingAccept").addEventListener("click", () => {
    confirm.classList.add("hidden"); nameForm.classList.remove("hidden"); nameForm.querySelector("input").focus();
  });
  nameForm.addEventListener("submit", event => {
    event.preventDefault();
    const nickname = nameForm.querySelector("input").value.trim();
    if (nickname.length < 2 || nickname.length > 20) return;
    const rows = read();
    rows.push({ nickname, score, at: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(rows));
    nameForm.classList.add("hidden"); thanks.classList.remove("hidden");
    thanks.innerHTML = `THANK YOU, ${nickname.replace(/[&<>"']/g, "") } <span>♥</span>`;
    summary();
  });
  // Keep rating tucked away at first; the animation remains the main focus.
  setTimeout(() => panel.classList.remove("hidden"), 18000);
  summary();
})();
