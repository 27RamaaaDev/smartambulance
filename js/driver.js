const $ = (selector) => document.querySelector(selector);

const app = $("#app");
const progress = $("#progress");
const progressSegments = $("#progressSegments");
const progressLabel = $("#progressLabel");
const progressStep = $("#progressStep");
const tabbar = $("#tabbar");
const toast = $("#toast");

const driverStatusPill = $("#driverStatusPill");
const dutyIcon = $("#dutyIcon");
const dutyTitle = $("#dutyTitle");
const dutyDesc = $("#dutyDesc");
const simDispatchBtn = $("#simDispatchBtn");
const todayCount = $("#todayCount");
const profileDutyText = $("#profileDutyText");

const routePath = $("#routePath");
const ambMarker = $("#ambMarker");
const missionTitle = $("#missionTitle");
const missionAddress = $("#missionAddress");
const etaBox = $("#etaBox");
const etaValue = $("#etaValue");
const etaUnit = $("#etaUnit");
const missionFill = $("#missionFill");
const missionDist = $("#missionDist");
const missionPhase = $("#missionPhase");
const missionNextBtn = $("#missionNextBtn");

const historyList = $("#historyList");
const historyEmpty = $("#historyEmpty");
const clearHistoryBtn = $("#clearHistoryBtn");
const confirmDialog = $("#confirmDialog");

const SCREENS = ["home", "incoming", "mission", "done", "history", "profile"];
const TAB_SCREENS = ["home", "history", "profile"];

const SAMPLE_JOBS = [
  {
    id: "TGS-204",
    caller: "Budi Santoso",
    phone: "081234567890",
    condition: "Sesak napas",
    conscious: "Sadar & bernapas",
    address: "Jl. Melati No. 14, pagar hijau dekat Masjid Al-Ikhlas",
    hospital: "RSUD Kota Harapan",
    dist: 1.2,
    eta: 5
  },
  {
    id: "TGS-205",
    caller: "Siti Rahma",
    phone: "081355667788",
    condition: "Nyeri dada",
    conscious: "Sadar & bernapas",
    address: "Jl. Kenanga Blok C2, dekat SDN 02",
    hospital: "RSUD Kota Harapan",
    dist: 1.8,
    eta: 6
  },
  {
    id: "TGS-206",
    caller: "Hendra Wijaya",
    phone: "081988776655",
    condition: "Kecelakaan / luka",
    conscious: "Lemas",
    address: "Jl. Sudirman Kav. 21, Halte Utama",
    hospital: "RSUD Kota Harapan",
    dist: 2.4,
    eta: 8
  }
];

const state = {
  duty: "ready",
  jobIndex: 0,
  activeJob: null,
  stage: 1,
  toastId: null
};

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  if (state.toastId) clearTimeout(state.toastId);
  state.toastId = setTimeout(() => {
    toast.hidden = true;
  }, 3400);
}

function getHistory() {
  try {
    const raw = localStorage.getItem("sa-driver-history");
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {}
  return [];
}

function saveHistory(entry) {
  try {
    const list = getHistory();
    list.unshift(entry);
    localStorage.setItem("sa-driver-history", JSON.stringify(list.slice(0, 15)));
  } catch (e) {}
}

function updateTodayCount() {
  todayCount.textContent = String(getHistory().length);
}

function updateProgress(stepIndex, label) {
  const segments = progressSegments.querySelectorAll("span");
  segments.forEach((seg, index) => {
    seg.className = "";
    if (index + 1 < stepIndex) seg.classList.add("is-done");
    else if (index + 1 === stepIndex) seg.classList.add("is-current");
  });
  progressLabel.textContent = label;
  progressStep.textContent = stepIndex + " / 4";
}

function show(name) {
  SCREENS.forEach((item) => {
    $("#screen-" + item).hidden = item !== name;
  });
  app.dataset.screen = name;

  const isTab = TAB_SCREENS.includes(name);
  tabbar.hidden = !isTab;
  app.classList.toggle("has-tabbar", isTab);
  if (isTab) {
    tabbar.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === name);
    });
  }

  progress.hidden = name !== "incoming" && name !== "mission";
  if (name === "incoming") updateProgress(1, "Konfirmasi tugas");
  if (name === "history") renderHistory();

  window.scrollTo(0, 0);
  const heading = $("#screen-" + name + " h1");
  if (heading) heading.focus({ preventScroll: true });
}

function askConfirm(title, text, yesLabel, onYes) {
  if (typeof confirmDialog.showModal !== "function") {
    if (window.confirm(title + "\n" + text)) onYes();
    return;
  }
  $("#confirmTitle").textContent = title;
  $("#confirmText").textContent = text;
  $("#confirmYes").textContent = yesLabel;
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

function setDuty(mode) {
  state.duty = mode;
  const ready = mode === "ready";
  driverStatusPill.className = "status-pill " + (ready ? "is-ready" : "is-rest");
  driverStatusPill.innerHTML = '<i aria-hidden="true"></i>' + (ready ? "Siaga" : "Istirahat");
  dutyIcon.classList.toggle("is-rest", !ready);
  dutyTitle.textContent = ready ? "Menunggu panggilan darurat" : "Sedang istirahat";
  dutyDesc.textContent = ready
    ? "Anda siap menerima penjemputan pasien di area sekitar."
    : "Ubah status ke Siaga untuk kembali menerima tugas.";
  simDispatchBtn.disabled = !ready;
  profileDutyText.textContent = ready ? "Siaga" : "Istirahat";
}

document.querySelectorAll('input[name="driverDuty"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    setDuty(radio.value);
  });
});

tabbar.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    show(btn.dataset.tab);
  });
});

$("#simDispatchBtn").addEventListener("click", () => {
  const job = SAMPLE_JOBS[state.jobIndex % SAMPLE_JOBS.length];
  state.jobIndex += 1;
  state.activeJob = job;

  $("#incCondition").textContent = job.condition;
  $("#incEta").textContent = "~" + job.eta + " menit · " + String(job.dist).replace(".", ",") + " km";
  $("#incAddress").textContent = job.address;
  $("#incCaller").textContent = job.caller;
  $("#incPhone").textContent = job.phone;
  $("#incConscious").textContent = job.conscious;
  $("#incHospital").textContent = job.hospital;

  show("incoming");
});

$("#declineBtn").addEventListener("click", () => {
  state.activeJob = null;
  show("home");
  showToast("Tugas dialihkan ke unit terdekat lain.");
});

$("#acceptBtn").addEventListener("click", () => {
  if (!state.activeJob) return;
  state.stage = 2;
  show("mission");
  renderMission();
});

function placeAmbulance(progressRatio) {
  const len = routePath.getTotalLength();
  routePath.style.strokeDasharray = len + " " + len;
  routePath.style.strokeDashoffset = String(len * (1 - progressRatio));
  const pt = routePath.getPointAtLength(len * progressRatio);
  ambMarker.style.transform = "translate(" + pt.x + "px, " + pt.y + "px)";
}

function renderMission() {
  const job = state.activeJob;
  if (!job) return;

  missionAddress.textContent = job.address;
  $("#mCaller").textContent = job.caller;
  $("#mCondition").textContent = job.condition + " · " + job.conscious;

  if (state.stage === 2) {
    updateProgress(2, "Menuju lokasi pasien");
    missionTitle.textContent = "Menuju lokasi pasien";
    etaBox.classList.remove("is-arrived");
    etaValue.textContent = String(job.eta);
    etaUnit.textContent = "menit";
    missionFill.style.width = "40%";
    missionDist.textContent = String(job.dist).replace(".", ",") + " km lagi";
    missionPhase.textContent = "Berangkat";
    missionNextBtn.textContent = "Sudah Tiba di Lokasi";
    placeAmbulance(0.45);
  } else if (state.stage === 3) {
    updateProgress(3, "Penanganan di lokasi");
    missionTitle.textContent = "Tiba di lokasi pasien";
    etaBox.classList.add("is-arrived");
    etaValue.textContent = "Tiba";
    etaUnit.textContent = "di titik";
    missionFill.style.width = "70%";
    missionDist.textContent = "Di lokasi penjemputan";
    missionPhase.textContent = "Stabilisasi";
    missionNextBtn.textContent = "Pasien Naik · Menuju RS";
    placeAmbulance(1);
  } else if (state.stage === 4) {
    updateProgress(4, "Menuju IGD rumah sakit");
    missionTitle.textContent = "Menuju " + job.hospital;
    etaBox.classList.remove("is-arrived");
    etaValue.textContent = "4";
    etaUnit.textContent = "menit";
    missionFill.style.width = "88%";
    missionDist.textContent = "Menuju IGD";
    missionPhase.textContent = "Evakuasi";
    missionNextBtn.textContent = "Selesai · Tiba di IGD";
    placeAmbulance(0.22);
  }
}

missionNextBtn.addEventListener("click", () => {
  if (state.stage === 2) {
    state.stage = 3;
    renderMission();
    showToast("Tiba di lokasi penjemputan.");
    return;
  }
  if (state.stage === 3) {
    state.stage = 4;
    renderMission();
    showToast("Membawa pasien menuju RSUD Kota Harapan.");
    return;
  }
  finishMission();
});

$("#missionCancelBtn").addEventListener("click", () => {
  askConfirm("Batalkan tugas?", "Operator akan mencari unit pengganti.", "Batalkan", () => {
    state.activeJob = null;
    show("home");
    showToast("Tugas dibatalkan.");
  });
});

$("#callCallerBtn").addEventListener("click", () => {
  if (!state.activeJob) return;
  showToast("Simulasi: menghubungi " + state.activeJob.caller + " (" + state.activeJob.phone + ").");
});

function finishMission() {
  const job = state.activeJob;
  const now = new Date();
  const timeStr =
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  $("#doneHospital").textContent = job.hospital;
  $("#sumId").textContent = job.id;
  $("#sumCaller").textContent = job.caller;
  $("#sumCondition").textContent = job.condition;
  $("#sumAddress").textContent = job.address;
  $("#sumTime").textContent = timeStr;

  saveHistory({
    id: job.id,
    caller: job.caller,
    condition: job.condition,
    address: job.address,
    hospital: job.hospital,
    time: timeStr
  });
  updateTodayCount();
  show("done");
}

$("#backHomeBtn").addEventListener("click", () => {
  state.activeJob = null;
  show("home");
});

function renderHistory() {
  const list = getHistory();
  historyList.innerHTML = "";
  const empty = list.length === 0;
  historyList.hidden = empty;
  historyEmpty.hidden = !empty;
  clearHistoryBtn.hidden = empty;

  list.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const top = document.createElement("div");
    top.className = "history-top";
    const strong = document.createElement("strong");
    strong.textContent = item.caller + " · " + item.condition;
    const time = document.createElement("span");
    time.textContent = item.time;
    top.append(strong, time);

    const meta = document.createElement("div");
    meta.className = "history-meta";
    meta.textContent = item.id + " · " + item.address + " → " + item.hospital;

    li.append(top, meta);
    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  askConfirm("Hapus riwayat?", "Semua catatan tugas di perangkat ini akan dihapus.", "Hapus", () => {
    try {
      localStorage.removeItem("sa-driver-history");
    } catch (e) {}
    updateTodayCount();
    renderHistory();
    showToast("Riwayat tugas dihapus.");
  });
});

updateTodayCount();
setDuty("ready");
show("home");
