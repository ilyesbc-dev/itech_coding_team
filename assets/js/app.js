(function () {
  "use strict";

const ENDPOINT = "https://script.google.com/macros/s/AKfycbwFF4xUrztEEStmpihHrRm026txuaV0DPPUU_32JfpoFFDb27KtPK9D2gSxFOUv1kc7zQ/exec";
  const form = document.getElementById("form");
  const steps = [...document.querySelectorAll(".step")];
  const stepperItems = [...document.querySelectorAll("#stepper li")];
  let current = 0;

  function showStep(i) {
    current = i;
    steps.forEach((s, idx) => s.classList.toggle("active", idx === i));
    stepperItems.forEach((li, idx) => {
      li.classList.toggle("done", idx < i);
      li.classList.toggle("current", idx === i);
      if (idx === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    document.getElementById("mStatusText").textContent = i === 2 ? "Ready to submit" : "Draft";
    document.getElementById("mStatus").classList.toggle("ready", i === 2);
    if (!initialised) { initialised = true; return; }
    const first = steps[i].querySelector("h2");
    window.scrollTo({ top: Math.max(0, document.querySelector("main").offsetTop - 20), behavior: "smooth" });
    first.setAttribute("tabindex", "-1");
    first.focus({ preventScroll: true });
  }
  let initialised = false;

  function setErr(id, msg, input) {
    document.getElementById("err-" + id).textContent = msg;
    if (input) input.classList.toggle("invalid", !!msg);
  }

  function validateStep1() {
    const name = form.fullName, mail = form.email;
    let ok = true;
    if (!name.value.trim()) { setErr("fullName", "Enter your full name.", name); ok = false; }
    else setErr("fullName", "", name);
    if (!mail.value.trim()) { setErr("email", "Enter your email address.", mail); ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { setErr("email", "Enter a valid email address, for example name@university.edu.", mail); ok = false; }
    else setErr("email", "", mail);
    if (!ok) (name.value.trim() ? mail : name).focus();
    return ok;
  }

  document.querySelectorAll("[data-next]").forEach(b => b.addEventListener("click", () => {
    if (current === 0 && !validateStep1()) return;
    showStep(Math.min(current + 1, steps.length - 1));
  }));
  document.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", () => showStep(Math.max(current - 1, 0))));

  // "Other" text boxes
  form.querySelectorAll("[data-other]").forEach(cb => {
    cb.addEventListener("change", () => {
      const box = document.getElementById(cb.dataset.other);
      box.hidden = !cb.checked;
      if (cb.checked) box.focus();
    });
  });

  // Live member card
  const LEVELS = { Beginner: 1, Intermediate: 2, Advanced: 3 };
  function vals(name) { return [...form.querySelectorAll(`[name="${name}"]:checked`)].map(i => i.value); }
  function withOther(name, otherName) {
    return vals(name).map(v => v === "Other" ? (form[otherName].value.trim() || "Other") : v);
  }
  function fillChips(el, items, emptyText) {
    el.replaceChildren();
    if (!items.length) {
      const n = document.createElement("span"); n.className = "m-none"; n.textContent = emptyText; el.appendChild(n); return;
    }
    items.slice(0, 7).forEach(t => { const s = document.createElement("span"); s.textContent = t; el.appendChild(s); });
    if (items.length > 7) { const s = document.createElement("span"); s.className = "alt"; s.textContent = "+" + (items.length - 7) + " more"; el.appendChild(s); }
  }
  function renderCard() {
    const name = form.fullName.value.trim();
    const nameEl = document.getElementById("mName");
    nameEl.textContent = name || "Your name";
    nameEl.classList.toggle("empty", !name);
    document.getElementById("mMail").textContent = form.email.value.trim();
    const lvl = (form.querySelector('[name="level"]:checked') || {}).value;
    document.querySelectorAll("#mMeter i").forEach((el, idx) => el.classList.toggle("on", lvl && idx < LEVELS[lvl]));
    document.getElementById("mLevel").textContent = lvl || "Not selected yet";
    fillChips(document.getElementById("mStack"), [...withOther("languages", "languagesOther"), ...withOther("frameworks", "frameworksOther")], "Nothing selected yet");
    fillChips(document.getElementById("mInterests"), withOther("fields", "fieldsOther"), "Nothing selected yet");
    const role = (form.querySelector('[name="role"]:checked') || {}).value;
    document.getElementById("mFoot").textContent = "Preferred role: " + (role || "not selected yet");
  }
  form.addEventListener("input", renderCard);
  form.addEventListener("change", renderCard);

  // Submit
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateStep1()) { showStep(0); return; }
    const btn = document.getElementById("submitBtn");
    btn.disabled = true; btn.textContent = "Submitting…";
    setErr("submit", "");

    const pick = (n) => (form.querySelector(`[name="${n}"]:checked`) || {}).value || "";
    const payload = {
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim(),
      github: form.github.value.trim(),
      portfolio: form.portfolio.value.trim(),
      languages: withOther("languages", "languagesOther").join(", "),
      frameworks: withOther("frameworks", "frameworksOther").join(", "),
      level: pick("level"),
      fields: withOther("fields", "fieldsOther").join(", "),
      role: pick("role"),
      projects: form.projects.value.trim(),
      idea: form.idea.value.trim(),
      hackathons: pick("hackathons")
    };

    try {
      if (ENDPOINT) {
        await fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
      } else {
        console.log("Demo mode, payload:", payload);
        document.getElementById("demoNote").hidden = false;
      }
      form.style.display = "none";
      document.getElementById("stepper").style.display = "none";
      document.getElementById("thanksName").textContent = payload.fullName.split(" ")[0];
      document.getElementById("success").classList.add("active");
      document.getElementById("mStatusText").textContent = "Registered";
      document.getElementById("mStatus").classList.add("ready");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErr("submit", "Your registration could not be sent. Check your connection and try again.");
      btn.disabled = false; btn.textContent = "Submit registration";
    }
  });

  showStep(0);
  renderCard();
})();
