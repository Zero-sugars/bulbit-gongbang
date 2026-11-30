(() => {
  "use strict";

  const { levels, press, solve, restoreRun } = window.LampCircuit;
  const { icon, paintLamp, readout, Wiring } = window.LampInstruments;
  const byId = id => document.getElementById(id);
  const key = "bulbit-workshop-v2";
  const label = i => String.fromCharCode(65 + i);
  const padded = n => String(n).padStart(2, "0");
  const minimum = levels.map(level => solve(level, level.initial).distance);
  const saved = (() => {
    try {
      const currentSave = localStorage.getItem(key);
      if (currentSave !== null) return JSON.parse(currentSave) || {};
      // Stage and sound preferences carry over. Moves and scores depend on the switch rule.
      const previous = JSON.parse(localStorage.getItem("bulbit-workshop-v1")) || {};
      return { stage: previous.stage, sound: previous.sound };
    }
    catch { return {}; }
  })();
  let current = Number.isInteger(saved.stage) && levels[saved.stage] ? saved.stage : 0;
  let sound = saved.sound !== false;
  let hint = null;
  let audio = null;
  let lampButtons = [];
  const runs = levels.map((level, i) => restoreRun(level, saved.runs?.[i]));
  const records = levels.map((level, i) => {
    const best = saved.records?.[i];
    const valid = Number.isSafeInteger(best) && best >= minimum[i] ? best : null;
    if (runs[i].mask === level.full) return Math.min(valid ?? Infinity, runs[i].steps.length);
    return valid;
  });
  const field = byId("playfield");
  const ruleText = byId("guide-detail").textContent;
  const wiring = new Wiring(field, byId("wire-layer"));
  const helpDialog = byId("help-dialog");
  const mainButton = byId("main-action");
  const stageButtons = levels.map((level, i) => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "stage-key";
    button.textContent = padded(i + 1);
    button.addEventListener("click", () => { if (current !== i) openStage(i); });
    byId("stage-picker").append(button);
    return button;
  });

  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({ stage: current, sound, records, runs: runs.map(run => run.steps) }));
    } catch { /* The game also works when the browser has no writable storage. */ }
  }

  function announce(message) { byId("announcement").textContent = message; }

  function playSound(kind) {
    if (!sound) return;
    try {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return;
      audio ||= new AudioEngine();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const now = audio.currentTime;
      function note(frequency, start, duration, volume, type = "sine", endFrequency = frequency) {
        const oscillator = audio.createOscillator(), gain = audio.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, start);
        oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + .007);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        oscillator.connect(gain); gain.connect(audio.destination);
        oscillator.start(start); oscillator.stop(start + duration + .015);
      }
      if (kind === "win") {
        [392, 494, 587, 784].forEach((frequency, i) => note(frequency, now + .05 + i * .09, .29, .047));
      } else {
        note(kind === "off" ? 300 : 470, now, .052, .06, "triangle", 135);
        note(kind === "off" ? 330 : 659, now + .08, .16, .027);
      }
    } catch { /* Sound is optional on devices without an audio output. */ }
  }

  function makeLamp(i) {
    const button = document.createElement("button");
    button.type = "button"; button.className = "lamp";
    button.classList.toggle("is-on", Boolean(runs[current].mask & (1 << i)));
    const glass = document.createElement("span"); glass.className = "lamp-glass"; glass.setAttribute("aria-hidden", "true");
    for (const lit of [false, true]) {
      const skin = document.createElement("canvas");
      skin.className = lit ? "glass-on" : "glass-off";
      paintLamp(skin, lit); glass.append(skin);
    }
    const tag = document.createElement("span"); tag.className = "lamp-tag"; tag.textContent = label(i);
    tag.setAttribute("aria-hidden", "true");
    button.append(glass, tag);
    button.addEventListener("click", () => flip(i));
    return button;
  }

  function nextUnfinished() {
    for (let offset = 1; offset < levels.length; offset++) {
      const candidate = (current + offset) % levels.length;
      if (records[candidate] === null) return candidate;
    }
    return null;
  }

  function updateLamps(visualMask) {
    const level = levels[current], run = runs[current], complete = run.mask === level.full;
    for (let i = 0; i < lampButtons.length; i++) {
      const button = lampButtons[i], on = Boolean(run.mask & (1 << i));
      button.classList.toggle("is-on", Boolean(visualMask & (1 << i)));
      button.classList.toggle("hinted", hint?.next === i);
      button.setAttribute("aria-label", label(i) + " 전구");
      button.setAttribute("aria-pressed", String(on));
      button.setAttribute("aria-disabled", String(complete));
      button.title = label(i) + " 전구 · " + (on ? "켜짐" : "꺼짐");
    }
    field.classList.toggle("is-complete", complete);
  }

  function guide(title, detail, glyph, feedback) {
    byId("guide-title").textContent = title;
    byId("guide-detail").textContent = detail;
    byId("guide-strip").classList.toggle("feedback", feedback);
    icon(document.querySelector(".guide-icon canvas"), glyph);
  }

  function render(visualMask = runs[current].mask) {
    const level = levels[current], run = runs[current], complete = run.mask === level.full;
    const litCount = level.points.reduce((count, _, i) => count + ((run.mask >> i) & 1), 0);
    byId("stage-name").textContent = level.name;
    byId("stage-index").textContent = padded(current + 1) + " / " + padded(levels.length);
    stageButtons.forEach((button, i) => {
      if (i === current) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      button.classList.toggle("done", records[i] !== null);
      const name = (i + 1) + "단계 " + levels[i].name + (records[i] === null ? "" : " · 최고 기록 " + records[i] + "회");
      button.setAttribute("aria-label", name); button.title = name;
    });
    byId("meter-caption").textContent = complete ? "점등 완료" : "켜진 전구";
    readout(byId("readout"), litCount, level.points.length);
    byId("readout-text").textContent = "전체 " + level.points.length + "개 중 " + litCount + "개 켜짐";
    [...byId("segments").children].forEach((segment, i) => segment.classList.toggle("lit", i < litCount));
    byId("moves").textContent = run.steps.length;
    byId("minimum").textContent = minimum[current];
    byId("undo").disabled = !run.steps.length;
    icon(byId("undo").querySelector("canvas"));
    updateLamps(visualMask);
    let actionText = "힌트 보기", actionIcon = "hint";
    if (complete) {
      const allDone = records.every(record => record !== null);
      const solvedIn = run.steps.length === minimum[current] ? "최소 " + run.steps.length + "회" : run.steps.length + "회";
      guide(allDone ? "여섯 회로를 모두 밝혔어요!" : level.name + " 완성!",
        solvedIn + " 조작으로 모든 전구를 켰습니다. 이 회로의 최고 기록은 " + records[current] + "회입니다.", "check", true);
      actionText = allDone ? "이 회로 다시 풀기" : "다음 회로";
      actionIcon = allDone ? "restart" : "diagram";
    } else if (hint) {
      guide(label(hint.next) + " 전구를 눌러 보세요.", "지금 상태에서는 " + hint.distance + "회면 모든 전구를 켤 수 있어요.", "hint", true);
      actionText = "힌트 닫기";
    } else {
      guide("모든 전구를 켜세요.", ruleText, "bulb", false);
    }
    byId("main-action-text").textContent = actionText;
    icon(mainButton.querySelector("canvas"), actionIcon);
  }

  function openStage(i, save = true) {
    current = i; hint = null;
    const level = levels[i];
    lampButtons = level.points.map((_, index) => makeLamp(index));
    byId("lamps").replaceChildren(...lampButtons);
    byId("segments").replaceChildren(...level.points.map(() => document.createElement("i")));
    wiring.install(level, lampButtons, runs[i].mask);
    render();
    if (save) {
      persist();
      announce((i + 1) + "단계 " + level.name + ". " + byId("readout-text").textContent + ".");
    }
  }

  function flip(i) {
    const level = levels[current], run = runs[current];
    if (run.mask === level.full) return;
    const previous = run.mask;
    run.mask = press(level, previous, i); run.steps.push(i); hint = null;
    const complete = run.mask === level.full;
    if (complete) records[current] = Math.min(records[current] ?? Infinity, run.steps.length);
    persist();
    const immediate = previous ^ (1 << i);
    lampButtons.forEach(button => button.classList.remove("receiving"));
    render(immediate);
    wiring.transmit(i, immediate, run.mask, () => {
      updateLamps(run.mask);
      lampButtons.forEach((button, j) => {
        if (level.neighbors[i] & (1 << j)) button.classList.add("receiving");
      });
    });
    playSound(complete ? "win" : (immediate & (1 << i) ? "on" : "off"));
    announce(complete
      ? byId("guide-title").textContent + " " + byId("guide-detail").textContent
      : label(i) + " 전구 " + (immediate & (1 << i) ? "켜짐. " : "꺼짐. ") + byId("readout-text").textContent + ".");
  }

  function undo() {
    const level = levels[current], run = runs[current];
    if (!run.steps.length) return;
    run.steps.pop();
    runs[current] = restoreRun(level, run.steps);
    hint = null; wiring.show(runs[current].mask);
    lampButtons.forEach(button => button.classList.remove("receiving"));
    render(); persist(); announce("한 수 되돌렸습니다. " + byId("readout-text").textContent + ".");
  }

  function restart() {
    runs[current] = restoreRun(levels[current], []);
    openStage(current);
    announce("현재 회로를 처음부터 시작합니다. " + byId("readout-text").textContent + ".");
  }

  function toggleHint() {
    if (runs[current].mask === levels[current].full) return;
    hint = hint ? null : solve(levels[current], runs[current].mask);
    wiring.show(runs[current].mask); render();
    announce(hint ? byId("guide-title").textContent + " " + byId("guide-detail").textContent : "힌트를 닫았습니다.");
  }

  function updateSound() {
    byId("sound").setAttribute("aria-pressed", String(sound));
    byId("sound").title = sound ? "효과음 끄기" : "효과음 켜기";
    byId("sound-text").textContent = sound ? "소리 켜짐" : "소리 꺼짐";
    icon(byId("sound").querySelector("canvas"), sound ? "sound" : "muted");
  }

  mainButton.addEventListener("click", () => {
    if (runs[current].mask !== levels[current].full) { toggleHint(); return; }
    const next = nextUnfinished();
    if (next === null) restart();
    else openStage(next);
    lampButtons[0].focus({ preventScroll: true });
  });
  byId("undo").addEventListener("click", undo);
  byId("restart").addEventListener("click", restart);
  byId("sound").addEventListener("click", () => {
    sound = !sound; updateSound(); persist(); if (sound) playSound("on");
  });
  byId("help").addEventListener("click", () => helpDialog.showModal());
  byId("close-help").addEventListener("click", () => helpDialog.close());
  byId("resume").addEventListener("click", () => helpDialog.close());
  helpDialog.addEventListener("click", event => {
    if (event.target !== helpDialog) return;
    const rect = helpDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) helpDialog.close();
  });
  document.addEventListener("keydown", event => {
    if (helpDialog.open || event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const shortcuts = { KeyZ: undo, KeyR: restart, KeyH: toggleHint };
    const action = shortcuts[event.code];
    if (action) { event.preventDefault(); action(); }
  });

  document.querySelectorAll("[data-icon]").forEach(canvas => icon(canvas));
  updateSound();
  openStage(current, false);
})();
