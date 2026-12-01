const $ = (selector) => document.querySelector(selector);

const app = $("#app");
const themeColorMeta = $("#themeColorMeta");
const progress = $("#progress");
const progressSegments = $("#progressSegments");
const progressLabel = $("#progressLabel");
const progressStep = $("#progressStep");
const callPill = $("#callPill");
const pillTimer = $("#pillTimer");
const tabbar = $("#tabbar");
const toast = $("#toast");
const introScreen = $("#screen-intro");

const intakeForm = $("#intakeForm");
const preName = $("#preName");
const prePhone = $("#prePhone");
const preLocation = $("#preLocation");

const permLocation = $("#permLocation");
const permCamera = $("#permCamera");
const permNote = $("#permNote");
const permAllowBtn = $("#permAllowBtn");

const screenCall = $("#screen-call");
const callStatus = $("#callStatus");
const callTimer = $("#callTimer");
const callWave = $("#callWave");
const selfVideo = $("#selfVideo");
const selfOff = $("#selfOff");
const callLocText = $("#callLocText");
const chat = $("#chat");
const replies = $("#replies");
const micBtn = $("#micBtn");
const camBtn = $("#camBtn");
const endCallBtn = $("#endCallBtn");
const backFromCallBtn = $("#backFromCallBtn");

const scanLine = $("#scanLine");
const searchTitle = $("#searchTitle");
const searchLead = $("#searchLead");
const unitList = $("#unitList");
const trackBtn = $("#trackBtn");

const routeDone = $("#routeDone");
const ambMarker = $("#ambMarker");
const trackTitle = $("#trackTitle");
const trackSub = $("#trackSub");
const etaBox = $("#etaBox");
const etaMin = $("#etaMin");
const etaUnit = $("#etaUnit");
const trackFill = $("#trackFill");
const trackDist = $("#trackDist");
const trackTip = $("#trackTip");
const pickedUpBtn = $("#pickedUpBtn");

const patientForm = $("#patientForm");
const ratingForm = $("#ratingForm");
const starLabel = $("#starLabel");
const ratingError = $("#ratingError");

const historyList = $("#historyList");
const historyEmpty = $("#historyEmpty");
const clearHistoryBtn = $("#clearHistoryBtn");

const accountAuthView = $("#accountAuthView");
const accountProfileView = $("#accountProfileView");
const accountLead = $("#accountLead");
const loginForm = $("#loginForm");
const registerForm = $("#registerForm");
const loginPhone = $("#loginPhone");
const loginPassword = $("#loginPassword");
const loginFormError = $("#loginFormError");
const regName = $("#regName");
const regPhone = $("#regPhone");
const regAddress = $("#regAddress");
const regPassword = $("#regPassword");
const regFormError = $("#regFormError");

const confirmDialog = $("#confirmDialog");

const SCREENS = [
  "intro",
  "home",
  "guide",
  "history",
  "account",
  "intake",
  "permission",
  "call",
  "search",
  "track",
  "form",
  "rating",
  "done"
];
const TAB_SCREENS = ["home", "guide", "history", "account"];
const TOTAL_STEPS = 7;
const STEP_INFO = {
  intake: [1, "Data darurat"],
  permission: [2, "Izin akses"],
  call: [3, "Video call operator"],
  search: [4, "Mencari ambulans"],
  track: [5, "Pelacakan ambulans"],
  form: [6, "Data pasien"],
  rating: [7, "Penilaian layanan"]
};

const UNITS = [
  { id: "AMB-07", base: "Puskesmas Melati", dist: 3.4, eta: 12, free: false },
  { id: "AMB-02", base: "RS Medika Utama", dist: 2.1, eta: 8, free: true },
  { id: "AMB-04", base: "RSUD Kota Harapan", dist: 1.2, eta: 5, free: true, plate: "B 1190 KX", crew: "Andi (pengemudi) · Ns. Dewi (perawat)" }
];

const CONSCIOUS = ["Sadar & bernapas", "Tidak sadar", "Tidak yakin"];

const TIPS = {
  "Sesak napas": "Dudukkan pasien tegak, longgarkan pakaian, dan buka jendela agar udara segar masuk.",
  "Pingsan / tidak sadar": "Jika pasien bernapas, miringkan tubuhnya perlahan. Jangan beri makan atau minum.",
  "Nyeri dada": "Minta pasien duduk tenang dan hentikan semua aktivitas. Siapkan obat rutinnya.",
  "Kecelakaan / luka": "Tekan luka dengan kain bersih. Jangan pindahkan korban jika ada cedera leher.",
  "Lainnya": "Temani pasien, tetap tenang, dan siapkan kartu identitas serta obat yang dikonsumsi."
};

const STAR_TEXT = ["Ketuk bintang untuk menilai", "Sangat buruk", "Kurang baik", "Cukup", "Baik", "Sangat baik"];

const TRIP_MS = 16000;

const state = {
  stream: null,
  coords: null,
  permDone: false,
  callActive: false,
  dispatched: false,
  callSeconds: 0,
  callTimerId: null,
  returnScreen: "search",
  intake: null,
  condition: "",
  conscious: "",
  unit: null,
  trackTimerId: null,
  trackStart: 0,
  arrived: false,
  patient: null,
  rating: 0,
  timeouts: [],
  toastId: null
};

function later(fn, ms) {
  const id = setTimeout(fn, ms);
  state.timeouts.push(id);
  return id;
}

function clearAllLater() {
  state.timeouts.forEach(clearTimeout);
  state.timeouts = [];
}

function formatTime(total) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function formatKm(value) {
  if (value < 1) {
    return Math.max(10, Math.round((value * 1000) / 10) * 10) + " m";
  }
  return value.toFixed(1).replace(".", ",") + " km";
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  if (state.toastId) clearTimeout(state.toastId);
  state.toastId = setTimeout(() => {
    toast.hidden = true;
  }, 3800);
}

function updateProgress(stepIndex, label) {
  const segments = progressSegments.querySelectorAll("span");
  segments.forEach((seg, index) => {
    seg.className = "";
    if (index + 1 < stepIndex) seg.classList.add("is-done");
    else if (index + 1 === stepIndex) seg.classList.add("is-current");
  });
  progressLabel.textContent = label;
  progressStep.textContent = stepIndex + " / " + TOTAL_STEPS;
}

function updateTabbar(name) {
  const isTab = TAB_SCREENS.includes(name);
  tabbar.hidden = !isTab;
  app.classList.toggle("has-tabbar", isTab);
  if (isTab) {
    tabbar.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === name);
    });
  }
}

function show(name) {
  SCREENS.forEach((item) => {
    $("#screen-" + item).hidden = item !== name;
  });
  app.dataset.screen = name;
  if (themeColorMeta) {
    if (name === "call") themeColorMeta.setAttribute("content", "#1c1c1e");
    else if (name === "intro") themeColorMeta.setAttribute("content", "#ffffff");
    else themeColorMeta.setAttribute("content", "#f2f2f7");
  }

  const info = STEP_INFO[name];
  progress.hidden = !info || name === "call";
  if (info) {
    updateProgress(info[0], info[1]);
  }

  updateTabbar(name);
  if (name === "history") {
    renderHistory();
  } else if (name === "account") {
    renderAccount();
  }

  callPill.hidden = !(state.callActive && state.dispatched && (name === "search" || name === "track"));

  window.scrollTo(0, 0);
  const heading = $("#screen-" + name + " h1");
  if (heading) heading.focus({ preventScroll: true });
}

function runIntro() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const delay = reduced ? 500 : 1750;
  let finished = false;

  const finishIntro = () => {
    if (finished || app.dataset.screen !== "intro") return;
    finished = true;
    if (reduced) {
      show("home");
      return;
    }
    introScreen.classList.add("is-leaving");
    setTimeout(() => {
      introScreen.classList.remove("is-leaving");
      if (app.dataset.screen === "intro") show("home");
    }, 280);
  };

  setTimeout(finishIntro, delay);
}

function askConfirm(title, text, yesLabel, onYes) {
  if (typeof confirmDialog.showModal !== "function") {
    if (window.confirm(title + "\n" + text)) onYes();
    return;
  }
  $("#confirmTitle").textContent = title;
  $("#confirmText").textContent = text;
  $("#confirmYes").textContent = yesLabel;
  confirmDialog.onclose = null;
  $("#confirmYes").onclick = () => {
    confirmDialog.close();
    onYes();
  };
  $("#confirmNo").onclick = () => confirmDialog.close();
  confirmDialog.showModal();
}

function applyTextSize(large) {
  document.documentElement.classList.toggle("large-text", large);
  const btn = $("#textSizeBtn");
  btn.setAttribute("aria-pressed", String(large));
  btn.setAttribute("aria-label", large ? "Kembalikan ukuran tulisan normal" : "Perbesar ukuran tulisan");
}

try {
  applyTextSize(localStorage.getItem("sa-large-text") === "true");
} catch (e) {
  applyTextSize(false);
}

$("#textSizeBtn").addEventListener("click", () => {
  const next = !document.documentElement.classList.contains("large-text");
  applyTextSize(next);
  try {
    localStorage.setItem("sa-large-text", String(next));
  } catch (e) {}
  showToast(next ? "Tulisan diperbesar" : "Ukuran tulisan normal");
});

tabbar.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    show(btn.dataset.tab);
  });
});

$("#guideCallBtn").addEventListener("click", () => {
  openIntake();
});

function setFieldError(input, errorEl, message) {
  const field = input.closest(".field");
  if (message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    if (field) field.classList.add("has-error");
  } else {
    errorEl.hidden = true;
    if (field) field.classList.remove("has-error");
  }
}

function openIntake() {
  intakeForm.querySelectorAll(".field-error").forEach((el) => {
    el.hidden = true;
  });
  intakeForm.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
  const user = getCurrentUser();
  if (user) {
    if (!preName.value.trim()) preName.value = user.name || "";
    if (!prePhone.value.trim()) prePhone.value = user.phone || "";
    if (!preLocation.value.trim()) preLocation.value = user.address || "";
  }
  show("intake");
}

$("#sosBtn").addEventListener("click", openIntake);

$("#fillIntakeBtn").addEventListener("click", () => {
  preName.value = "Budi Santoso";
  prePhone.value = "081234567890";
  preLocation.value = "Jl. Melati No. 14, pagar hijau dekat Masjid Al-Ikhlas";
  const firstCond = intakeForm.querySelector('input[name="preCondition"]');
  if (firstCond) firstCond.checked = true;
  intakeForm.querySelectorAll(".field-error").forEach((el) => {
    el.hidden = true;
  });
  intakeForm.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
});

["#preName", "#prePhone", "#preLocation"].forEach((selector) => {
  $(selector).addEventListener("input", () => {
    const input = $(selector);
    const err = $(selector + "Error");
    if (!err.hidden) setFieldError(input, err, "");
  });
});

intakeForm.querySelectorAll('input[name="preCondition"]').forEach((input) => {
  input.addEventListener("change", () => {
    $("#preConditionError").hidden = true;
  });
});

intakeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameVal = preName.value.trim();
  const phoneVal = prePhone.value.trim();
  const phoneDigits = phoneVal.replace(/\D/g, "");
  const locVal = preLocation.value.trim();
  const condInput = intakeForm.querySelector('input[name="preCondition"]:checked');

  const nameMsg = nameVal ? "" : "Mohon isi nama Anda.";
  const phoneMsg = phoneDigits.length >= 8 && phoneDigits.length <= 15 ? "" : "Masukkan nomor HP 8–15 angka.";
  const locMsg = locVal ? "" : "Mohon tuliskan alamat atau patokan lokasi.";

  setFieldError(preName, $("#preNameError"), nameMsg);
  setFieldError(prePhone, $("#prePhoneError"), phoneMsg);
  setFieldError(preLocation, $("#preLocationError"), locMsg);
  $("#preConditionError").hidden = Boolean(condInput);

  if (nameMsg) {
    preName.focus();
    return;
  }
  if (phoneMsg) {
    prePhone.focus();
    return;
  }
  if (locMsg) {
    preLocation.focus();
    return;
  }
  if (!condInput) {
    $("#preConditionChips").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  state.intake = {
    name: nameVal,
    phone: phoneVal,
    location: locVal,
    condition: condInput.value
  };
  state.condition = condInput.value;

  resetPermissionScreen();
  show("permission");
});

function setPerm(el, value, text) {
  el.dataset.state = value;
  el.querySelector(".status-badge").textContent = text;
}

function requestLocation() {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          acc: Math.round(pos.coords.accuracy)
        };
        resolve(true);
      },
      () => resolve(false),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

function requestCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return Promise.resolve(false);
  }
  return navigator.mediaDevices
    .getUserMedia({ video: { facingMode: "user" }, audio: true })
    .catch(() => navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } }))
    .then((stream) => {
      state.stream = stream;
      return true;
    })
    .catch(() => false);
}

function resetPermissionScreen() {
  state.permDone = false;
  setPerm(permLocation, "idle", "Menunggu");
  setPerm(permCamera, "idle", "Menunggu");
  permNote.hidden = true;
  permAllowBtn.disabled = false;
  permAllowBtn.textContent = "Izinkan & Lanjutkan";
}

permAllowBtn.addEventListener("click", async () => {
  if (state.permDone) {
    startCall();
    return;
  }

  permAllowBtn.disabled = true;
  permAllowBtn.textContent = "Meminta izin…";

  setPerm(permLocation, "loading", "Meminta…");
  const locOk = await requestLocation();
  setPerm(permLocation, locOk ? "ok" : "denied", locOk ? "Diizinkan" : "Tidak aktif");

  setPerm(permCamera, "loading", "Meminta…");
  const camOk = await requestCamera();
  setPerm(permCamera, camOk ? "ok" : "denied", camOk ? "Diizinkan" : "Tidak aktif");

  state.permDone = true;
  permAllowBtn.disabled = false;

  if (locOk && camOk) {
    permAllowBtn.textContent = "Menghubungkan…";
    later(startCall, 600);
    return;
  }

  const notes = [];
  if (!locOk) notes.push("GPS tidak aktif, operator memakai alamat dari formulir Anda.");
  if (!camOk) notes.push("Kamera tidak aktif, panggilan tetap berjalan.");
  if (!window.isSecureContext) notes.push("Untuk akses kamera, buka halaman melalui https atau localhost.");
  permNote.textContent = notes.join(" ");
  permNote.hidden = false;
  permAllowBtn.textContent = "Lanjutkan Panggilan";
});

function addBubble(text, who) {
  const el = document.createElement("div");
  el.className = "bubble bubble-" + who;
  el.textContent = text;
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
}

function operatorSay(text, then) {
  callWave.classList.add("is-speaking");
  later(() => {
    addBubble(text, "op");
    later(() => {
      callWave.classList.remove("is-speaking");
      if (then) then();
    }, 800);
  }, 650);
}

function setReplies(options, handler) {
  replies.innerHTML = "";
  options.forEach((label) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "reply-btn";
    btn.textContent = label;
    btn.addEventListener("click", () => {
      replies.innerHTML = "";
      addBubble(label, "me");
      handler(label);
    });
    replies.appendChild(btn);
  });
}

function hasTrack(kind) {
  if (!state.stream) return false;
  return (kind === "video" ? state.stream.getVideoTracks() : state.stream.getAudioTracks()).length > 0;
}

function startCallTimer() {
  state.callSeconds = 0;
  callTimer.textContent = "00:00";
  pillTimer.textContent = "00:00";
  state.callTimerId = setInterval(() => {
    state.callSeconds += 1;
    const text = formatTime(state.callSeconds);
    callTimer.textContent = text;
    pillTimer.textContent = text;
  }, 1000);
}

function startCall() {
  state.callActive = true;
  state.dispatched = false;
  chat.innerHTML = "";
  replies.innerHTML = "";
  screenCall.classList.remove("is-connected");
  callStatus.textContent = "Menghubungkan…";
  callTimer.textContent = "00:00";
  backFromCallBtn.hidden = true;

  if (hasTrack("video")) {
    selfVideo.srcObject = state.stream;
    selfVideo.hidden = false;
    selfOff.hidden = true;
    const playing = selfVideo.play();
    if (playing && playing.catch) playing.catch(() => {});
  } else {
    selfVideo.hidden = true;
    selfOff.hidden = false;
  }

  micBtn.disabled = !hasTrack("audio");
  camBtn.disabled = !hasTrack("video");
  micBtn.setAttribute("aria-pressed", "false");
  camBtn.setAttribute("aria-pressed", "false");

  const formLoc = state.intake ? state.intake.location : "Jl. Melati No. 14";
  callLocText.textContent = state.coords
    ? state.coords.lat.toFixed(4) + ", " + state.coords.lng.toFixed(4) + " · " + formLoc
    : formLoc;

  show("call");
  addBubble("Menghubungkan ke operator PSC 119…", "sys");

  const caller = state.intake ? state.intake.name : "Bapak/Ibu";
  const cond = state.condition ? state.condition.toLowerCase() : "keadaan darurat";

  later(() => {
    screenCall.classList.add("is-connected");
    callStatus.textContent = "Terhubung · Rina";
    addBubble("Terhubung dengan operator", "sys");
    startCallTimer();
    operatorSay(
      "Halo " + caller + ", saya Rina dari PSC 119. Laporan " + cond + " di " + formLoc + " sudah kami terima. Apakah pasien masih sadar dan bernapas?",
      () => {
        setReplies(CONSCIOUS, onConscious);
      }
    );
  }, 2000);
}

function onConscious(label) {
  state.conscious = label;
  operatorSay("Baik, terima kasih. Sistem sedang mencari ambulans terdekat dari lokasi Anda. Tetap tenang.", () => {
    state.dispatched = true;
    state.returnScreen = "search";
    later(startSearch, 1100);
  });
}

micBtn.addEventListener("click", () => {
  if (!hasTrack("audio")) return;
  const off = micBtn.getAttribute("aria-pressed") !== "true";
  state.stream.getAudioTracks().forEach((t) => {
    t.enabled = !off;
  });
  micBtn.setAttribute("aria-pressed", String(off));
  micBtn.setAttribute("aria-label", off ? "Nyalakan mikrofon" : "Matikan mikrofon");
});

camBtn.addEventListener("click", () => {
  if (!hasTrack("video")) return;
  const off = camBtn.getAttribute("aria-pressed") !== "true";
  state.stream.getVideoTracks().forEach((t) => {
    t.enabled = !off;
  });
  camBtn.setAttribute("aria-pressed", String(off));
  camBtn.setAttribute("aria-label", off ? "Nyalakan kamera" : "Matikan kamera");
  selfVideo.hidden = off;
  selfOff.hidden = !off;
});

function stopStream() {
  if (state.stream) {
    state.stream.getTracks().forEach((t) => t.stop());
    state.stream = null;
  }
  selfVideo.srcObject = null;
}

function endCall() {
  state.callActive = false;
  if (state.callTimerId) clearInterval(state.callTimerId);
  state.callTimerId = null;
  callWave.classList.remove("is-speaking");
  callPill.hidden = true;
  stopStream();
}

endCallBtn.addEventListener("click", () => {
  if (!state.dispatched) {
    askConfirm("Akhiri panggilan?", "Permintaan ambulans akan dibatalkan.", "Akhiri", () => {
      resetAll();
      show("home");
    });
    return;
  }
  askConfirm("Akhiri panggilan?", "Ambulans tetap menuju lokasi Anda.", "Akhiri", () => {
    endCall();
    show(state.returnScreen);
    showToast("Panggilan diakhiri. Ambulans tetap menuju lokasi Anda.");
  });
});

callPill.addEventListener("click", () => {
  state.returnScreen = app.dataset.screen;
  backFromCallBtn.hidden = false;
  backFromCallBtn.setAttribute("aria-label", state.returnScreen === "search" ? "Kembali ke pencarian" : "Kembali ke pelacakan");
  show("call");
});

backFromCallBtn.addEventListener("click", () => {
  show(state.returnScreen);
});

function addUnit(unit) {
  const li = document.createElement("li");
  li.className = "unit-item" + (unit.free ? "" : " is-busy");
  li.dataset.id = unit.id;
  li.innerHTML =
    '<span class="unit-dot" aria-hidden="true"></span>' +
    '<span class="unit-text"><strong></strong><small></small></span>' +
    '<span class="unit-badge"></span>';
  li.querySelector("strong").textContent = unit.id + " · " + unit.base;
  li.querySelector("small").textContent = formatKm(unit.dist) + " · sekitar " + unit.eta + " menit";
  li.querySelector(".unit-badge").textContent = unit.free ? "Siaga" : "Bertugas";
  unitList.appendChild(li);
}

function startSearch() {
  state.returnScreen = "search";
  unitList.innerHTML = "";
  trackBtn.hidden = true;
  scanLine.classList.add("is-scanning");
  searchTitle.textContent = "Mencari ambulans terdekat…";
  searchLead.textContent = "Memeriksa unit siaga di sekitar lokasi Anda.";

  show("search");

  UNITS.forEach((unit, i) => {
    later(() => addUnit(unit), 950 + i * 900);
  });

  later(onUnitFound, 950 + UNITS.length * 900 + 450);
}

function onUnitFound() {
  const best = UNITS.filter((u) => u.free).sort((a, b) => a.dist - b.dist)[0];
  state.unit = best;

  scanLine.classList.remove("is-scanning");

  const li = unitList.querySelector('[data-id="' + best.id + '"]');
  if (li) {
    li.classList.add("is-best");
    li.querySelector("small").textContent = formatKm(best.dist) + " · ~" + best.eta + " menit · " + best.crew;
    li.querySelector(".unit-badge").textContent = "Terdekat";
  }

  searchTitle.textContent = "Ambulans ditemukan";
  searchLead.textContent = best.id + " (" + best.plate + ") dari " + best.base + " telah ditugaskan.";
  trackBtn.hidden = false;

  if (state.callActive) {
    addBubble("Ambulans " + best.id + " sudah berangkat. Perkiraan tiba " + best.eta + " menit. Silakan pantau di layar pelacakan.", "op");
  }

  if (navigator.vibrate) navigator.vibrate(150);
  if (app.dataset.screen === "search") trackBtn.focus();
}

trackBtn.addEventListener("click", startTracking);

function placeMarker(progressValue) {
  const length = routeDone.getTotalLength();
  const point = routeDone.getPointAtLength(length * progressValue);
  ambMarker.style.transform = "translate(" + point.x + "px, " + point.y + "px)";
  routeDone.style.strokeDashoffset = String(length * (1 - progressValue));
}

function renderTrack(p) {
  const unit = state.unit;
  const left = 1 - p;

  placeMarker(p);
  trackFill.style.width = p * 100 + "%";

  if (p >= 1) {
    state.arrived = true;
    trackTitle.textContent = "Ambulans sudah tiba";
    trackSub.textContent = "Petugas sedang menangani pasien";
    etaBox.classList.add("is-arrived");
    etaMin.textContent = "Tiba";
    etaUnit.textContent = "di lokasi";
    trackDist.textContent = "Di lokasi Anda";
    trackTip.textContent = "Ikuti arahan petugas. Siapkan kartu identitas dan obat pasien.";
    pickedUpBtn.hidden = false;
    return;
  }

  etaMin.textContent = String(Math.max(1, Math.ceil(unit.eta * left)));
  trackDist.textContent = formatKm(unit.dist * left) + " lagi";

  if (p < 0.14) {
    trackTitle.textContent = "Ambulans berangkat";
  } else if (p < 0.75) {
    trackTitle.textContent = "Ambulans dalam perjalanan";
  } else {
    trackTitle.textContent = "Ambulans hampir tiba";
    trackTip.textContent = "Buka pagar dan nyalakan lampu agar ambulans mudah menemukan Anda.";
  }
}

function startTracking() {
  const unit = state.unit;
  state.returnScreen = "track";
  state.arrived = false;

  $("#crewName").textContent = unit.id + " · " + unit.plate;
  $("#crewInfo").textContent = unit.crew;
  trackSub.textContent = "Dari " + unit.base + " menuju lokasi Anda";
  trackTip.textContent = TIPS[state.condition] || TIPS["Lainnya"];
  etaBox.classList.remove("is-arrived");
  etaUnit.textContent = "menit";
  pickedUpBtn.hidden = true;

  show("track");

  const length = routeDone.getTotalLength();
  routeDone.style.strokeDasharray = length + " " + length;
  ambMarker.style.transition = "none";
  renderTrack(0);
  ambMarker.getBoundingClientRect();
  ambMarker.style.transition = "";

  if (state.trackTimerId) clearInterval(state.trackTimerId);
  state.trackStart = Date.now();
  state.trackTimerId = setInterval(() => {
    const p = Math.min(1, (Date.now() - state.trackStart) / TRIP_MS);
    renderTrack(p);
    if (p >= 1) {
      clearInterval(state.trackTimerId);
      state.trackTimerId = null;
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      showToast("Ambulans sudah tiba di lokasi Anda.");
    }
  }, 1000);
}

$("#callCrewBtn").addEventListener("click", () => {
  showToast("Simulasi: menghubungi petugas " + (state.unit ? state.unit.id : "ambulans") + ".");
});

pickedUpBtn.addEventListener("click", () => {
  if (state.callActive) endCall();
  $("#fComplaint").value = state.condition && state.condition !== "Lainnya" ? state.condition : "";
  show("form");
});

patientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#fName");
  const age = $("#fAge");
  const complaint = $("#fComplaint");

  const nameMsg = name.value.trim() ? "" : "Mohon isi nama pasien.";
  const ageVal = age.value.trim();
  const ageMsg = ageVal && (Number(ageVal) < 0 || Number(ageVal) > 120) ? "Usia 0–120." : "";
  const complaintMsg = complaint.value.trim() ? "" : "Mohon isi keluhan utama.";

  setFieldError(name, $("#fNameError"), nameMsg);
  setFieldError(age, $("#fAgeError"), ageMsg);
  setFieldError(complaint, $("#fComplaintError"), complaintMsg);

  if (nameMsg) {
    name.focus();
    return;
  }
  if (ageMsg) {
    age.focus();
    return;
  }
  if (complaintMsg) {
    complaint.focus();
    return;
  }

  const sex = patientForm.querySelector('input[name="fSex"]:checked');
  state.patient = {
    name: name.value.trim(),
    age: ageVal,
    sex: sex ? sex.value : "",
    complaint: complaint.value.trim(),
    note: $("#fNote").value.trim()
  };
  show("rating");
});

["#fName", "#fAge", "#fComplaint"].forEach((selector) => {
  $(selector).addEventListener("input", () => {
    const input = $(selector);
    const err = $(selector + "Error");
    if (!err.hidden) setFieldError(input, err, "");
  });
});

function paintStars(value) {
  ratingForm.querySelectorAll(".stars label").forEach((label, i) => {
    label.classList.toggle("is-on", i < value);
  });
}

ratingForm.querySelectorAll('input[name="star"]').forEach((input) => {
  input.addEventListener("change", () => {
    state.rating = Number(input.value);
    paintStars(state.rating);
    starLabel.textContent = STAR_TEXT[state.rating];
    ratingError.hidden = true;
  });
});

ratingForm.querySelectorAll(".stars label").forEach((label, i) => {
  label.addEventListener("mouseenter", () => paintStars(i + 1));
  label.addEventListener("mouseleave", () => paintStars(state.rating));
});

ratingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.rating) {
    ratingError.hidden = false;
    return;
  }
  finish();
});

$("#skipRatingBtn").addEventListener("click", () => {
  state.rating = 0;
  finish();
});

function getReports() {
  try {
    const raw = localStorage.getItem("sa-reports");
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {}
  return [];
}

function saveReport(entry) {
  try {
    const list = getReports();
    list.unshift(entry);
    localStorage.setItem("sa-reports", JSON.stringify(list.slice(0, 10)));
  } catch (e) {}
}

function renderHistory() {
  const reports = getReports();
  historyList.innerHTML = "";
  const empty = reports.length === 0;
  historyList.hidden = empty;
  historyEmpty.hidden = !empty;
  clearHistoryBtn.hidden = empty;

  reports.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const top = document.createElement("div");
    top.className = "history-top";
    const title = document.createElement("strong");
    title.textContent = item.patientName + " · " + item.complaint;
    const dateSpan = document.createElement("span");
    dateSpan.textContent = item.dateText || item.id;
    top.append(title, dateSpan);

    const meta = document.createElement("div");
    meta.className = "history-meta";
    meta.textContent = item.hospital + " (" + item.unit + ") · Pelapor: " + item.callerName;

    const foot = document.createElement("div");
    foot.className = "history-foot";
    const idSpan = document.createElement("span");
    idSpan.textContent = item.id;
    const starsSpan = document.createElement("span");
    starsSpan.className = "history-stars";
    starsSpan.textContent = item.rating ? "★".repeat(item.rating) + "☆".repeat(5 - item.rating) : "Tanpa nilai";
    foot.append(idSpan, starsSpan);

    li.append(top, meta, foot);
    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  askConfirm("Hapus riwayat?", "Semua catatan laporan di perangkat ini akan dihapus.", "Hapus", () => {
    try {
      localStorage.removeItem("sa-reports");
    } catch (e) {}
    renderHistory();
    showToast("Riwayat laporan dihapus.");
  });
});

function finish() {
  const now = new Date();
  const id =
    "SA-" +
    now.getFullYear() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0") +
    "-" +
    String(Math.floor(1000 + Math.random() * 9000));
  const unit = state.unit || UNITS[2];
  const patient = state.patient || { name: "-", complaint: "-", age: "" };
  const caller = state.intake ? state.intake.name : "-";
  const ratingStr = state.rating ? "★".repeat(state.rating) + "☆".repeat(5 - state.rating) : "Tidak dinilai";

  $("#doneHospital").textContent = unit.base;
  $("#sumId").textContent = id;
  $("#sumCaller").textContent = caller;
  $("#sumPatient").textContent = patient.name + (patient.age ? ", " + patient.age + " th" : "");
  $("#sumComplaint").textContent = patient.complaint;
  $("#sumUnit").textContent = unit.id + " · " + unit.plate;
  $("#sumRating").textContent = ratingStr;

  const dateText =
    String(now.getDate()).padStart(2, "0") +
    "/" +
    String(now.getMonth() + 1).padStart(2, "0") +
    " " +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  saveReport({
    id: id,
    callerName: caller,
    patientName: patient.name,
    complaint: patient.complaint,
    unit: unit.id,
    hospital: unit.base,
    rating: state.rating,
    dateText: dateText
  });

  show("done");
}

function resetAll() {
  clearAllLater();
  endCall();
  if (state.trackTimerId) clearInterval(state.trackTimerId);
  state.trackTimerId = null;
  state.coords = null;
  state.dispatched = false;
  state.returnScreen = "search";
  state.intake = null;
  state.condition = "";
  state.conscious = "";
  state.unit = null;
  state.arrived = false;
  state.patient = null;
  state.rating = 0;
  chat.innerHTML = "";
  replies.innerHTML = "";
  unitList.innerHTML = "";
  intakeForm.reset();
  patientForm.reset();
  ratingForm.reset();
  paintStars(0);
  starLabel.textContent = STAR_TEXT[0];
  ratingError.hidden = true;
  [intakeForm, patientForm].forEach((frm) => {
    frm.querySelectorAll(".field-error").forEach((el) => {
      el.hidden = true;
    });
    frm.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
  });
  resetPermissionScreen();
}

document.querySelectorAll("[data-cancel]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if ((app.dataset.screen === "intake" || app.dataset.screen === "permission") && !state.stream) {
      resetAll();
      show("home");
      return;
    }
    askConfirm("Batalkan permintaan?", "Ambulans tidak akan dikirim ke lokasi Anda.", "Batalkan", () => {
      resetAll();
      show("home");
      showToast("Permintaan ambulans dibatalkan.");
    });
  });
});

$("#homeBtn").addEventListener("click", () => {
  resetAll();
  show("home");
});

window.addEventListener("pagehide", stopStream);

function normalizePhone(val) {
  return String(val || "").replace(/\D/g, "");
}

function getUsers() {
  try {
    const raw = localStorage.getItem("sa-users");
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {}
  return [];
}

function saveUsers(list) {
  try {
    localStorage.setItem("sa-users", JSON.stringify(list));
  } catch (e) {}
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem("sa-session");
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}

function setCurrentUser(user) {
  try {
    if (user) localStorage.setItem("sa-session", JSON.stringify(user));
    else localStorage.removeItem("sa-session");
  } catch (e) {}
}

function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function switchAuthMode(mode) {
  const isLogin = mode === "login";
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
  loginFormError.hidden = true;
  regFormError.hidden = true;
}

function renderAccount() {
  const user = getCurrentUser();
  if (user) {
    accountAuthView.hidden = true;
    accountProfileView.hidden = false;
    accountLead.textContent = "Data akun otomatis mengisi formulir darurat.";
    $("#profileAvatar").textContent = getInitials(user.name);
    $("#profileName").textContent = user.name || "-";
    $("#profilePhone").textContent = user.phone || "-";
    $("#profileAddress").textContent = user.address || "-";
    return;
  }
  accountAuthView.hidden = false;
  accountProfileView.hidden = true;
  accountLead.textContent = "Masuk atau daftar agar data Anda otomatis terisi saat darurat.";
}

document.querySelectorAll('input[name="authMode"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    switchAuthMode(radio.value);
  });
});

document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = $("#" + btn.dataset.togglePw);
    if (!input) return;
    const isPw = input.type === "password";
    input.type = isPw ? "text" : "password";
    btn.textContent = isPw ? "Sembunyi" : "Lihat";
  });
});

$("#fillDemoAccountBtn").addEventListener("click", () => {
  const demoUser = {
    name: "Budi Santoso",
    phone: "081234567890",
    address: "Jl. Melati No. 14, pagar hijau dekat Masjid Al-Ikhlas",
    password: "123456"
  };
  const users = getUsers();
  if (!users.some((u) => normalizePhone(u.phone) === normalizePhone(demoUser.phone))) {
    users.push(demoUser);
    saveUsers(users);
  }
  loginPhone.value = demoUser.phone;
  loginPassword.value = demoUser.password;
  loginFormError.hidden = true;
  setFieldError(loginPhone, $("#loginPhoneError"), "");
  setFieldError(loginPassword, $("#loginPasswordError"), "");
});

["#loginPhone", "#loginPassword", "#regName", "#regPhone", "#regAddress", "#regPassword"].forEach((selector) => {
  $(selector).addEventListener("input", () => {
    const input = $(selector);
    const err = $(selector + "Error");
    if (err && !err.hidden) setFieldError(input, err, "");
    loginFormError.hidden = true;
    regFormError.hidden = true;
  });
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const phoneVal = loginPhone.value.trim();
  const phoneDigits = normalizePhone(phoneVal);
  const pwVal = loginPassword.value;

  const phoneMsg = phoneDigits.length >= 8 && phoneDigits.length <= 15 ? "" : "Masukkan nomor HP yang valid.";
  const pwMsg = pwVal ? "" : "Mohon isi kata sandi.";

  setFieldError(loginPhone, $("#loginPhoneError"), phoneMsg);
  setFieldError(loginPassword, $("#loginPasswordError"), pwMsg);

  if (phoneMsg) {
    loginPhone.focus();
    return;
  }
  if (pwMsg) {
    loginPassword.focus();
    return;
  }

  const users = getUsers();
  const matched = users.find((u) => normalizePhone(u.phone) === phoneDigits);
  if (!matched) {
    loginFormError.textContent = "Nomor HP belum terdaftar. Silakan pilih tab Daftar terlebih dahulu.";
    loginFormError.hidden = false;
    return;
  }
  if (matched.password !== pwVal) {
    loginFormError.textContent = "Kata sandi tidak sesuai. Silakan periksa kembali.";
    loginFormError.hidden = false;
    return;
  }

  setCurrentUser({
    name: matched.name,
    phone: matched.phone,
    address: matched.address
  });
  loginForm.reset();
  renderAccount();
  showToast("Berhasil masuk sebagai " + matched.name + ".");
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameVal = regName.value.trim();
  const phoneVal = regPhone.value.trim();
  const phoneDigits = normalizePhone(phoneVal);
  const addrVal = regAddress.value.trim();
  const pwVal = regPassword.value;

  const nameMsg = nameVal ? "" : "Mohon isi nama lengkap.";
  const phoneMsg = phoneDigits.length >= 8 && phoneDigits.length <= 15 ? "" : "Masukkan nomor HP 8–15 angka.";
  const addrMsg = addrVal ? "" : "Mohon isi alamat rumah.";
  const pwMsg = pwVal.length >= 6 ? "" : "Kata sandi minimal 6 karakter.";

  setFieldError(regName, $("#regNameError"), nameMsg);
  setFieldError(regPhone, $("#regPhoneError"), phoneMsg);
  setFieldError(regAddress, $("#regAddressError"), addrMsg);
  setFieldError(regPassword, $("#regPasswordError"), pwMsg);

  if (nameMsg) {
    regName.focus();
    return;
  }
  if (phoneMsg) {
    regPhone.focus();
    return;
  }
  if (addrMsg) {
    regAddress.focus();
    return;
  }
  if (pwMsg) {
    regPassword.focus();
    return;
  }

  const users = getUsers();
  if (users.some((u) => normalizePhone(u.phone) === phoneDigits)) {
    regFormError.textContent = "Nomor HP sudah terdaftar. Silakan masuk melalui tab Masuk.";
    regFormError.hidden = false;
    return;
  }

  const newUser = {
    name: nameVal,
    phone: phoneVal,
    address: addrVal,
    password: pwVal
  };
  users.push(newUser);
  saveUsers(users);
  setCurrentUser({
    name: newUser.name,
    phone: newUser.phone,
    address: newUser.address
  });
  registerForm.reset();
  renderAccount();
  showToast("Pendaftaran berhasil. Selamat datang, " + newUser.name + ".");
});

$("#logoutBtn").addEventListener("click", () => {
  askConfirm("Keluar dari akun?", "Anda tetap dapat menggunakan layanan darurat tanpa akun.", "Keluar", () => {
    setCurrentUser(null);
    const loginRadio = document.querySelector('input[name="authMode"][value="login"]');
    if (loginRadio) loginRadio.checked = true;
    switchAuthMode("login");
    renderAccount();
    showToast("Anda telah keluar dari akun.");
  });
});

runIntro();
