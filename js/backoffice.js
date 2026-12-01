const $ = (selector) => document.querySelector(selector);

const sidebar = $("#sidebar");
const sidebarBackdrop = $("#sidebarBackdrop");
const viewTitle = $("#viewTitle");
const clockText = $("#clockText");
const activeCallBadge = $("#activeCallBadge");

const statActive = $("#statActive");
const statReady = $("#statReady");
const statTotalFleet = $("#statTotalFleet");
const statEta = $("#statEta");
const statRating = $("#statRating");
const statReportCount = $("#statReportCount");

const overviewCallsBody = $("#overviewCallsBody");
const overviewFleetList = $("#overviewFleetList");
const allCallsBody = $("#allCallsBody");
const fleetGrid = $("#fleetGrid");
const reportsBody = $("#reportsBody");
const mapPins = $("#mapPins");

const callSearch = $("#callSearch");
const dispatchDialog = $("#dispatchDialog");
const dUnitSelect = $("#dUnitSelect");
const dStatusSelect = $("#dStatusSelect");
const toast = $("#toast");

const VIEW_TITLES = {
  overview: "Ringkasan Operasional",
  calls: "Daftar Panggilan Masuk",
  fleet: "Manajemen Armada Ambulans",
  reports: "Riwayat Laporan & Rating"
};

const fleet = [
  { id: "AMB-04", plate: "B 1190 KX", base: "RSUD Kota Harapan", crew: "Andi · Ns. Dewi", status: "Bertugas", eta: "5 mnt", x: 168, y: 94 },
  { id: "AMB-02", plate: "B 2041 SA", base: "RS Medika Utama", crew: "Rudi · Ns. Tari", status: "Siaga", eta: "8 mnt", x: 96, y: 158 },
  { id: "AMB-07", plate: "B 7712 PM", base: "Puskesmas Melati", crew: "Dedi · Ns. Lina", status: "Siaga", eta: "6 mnt", x: 245, y: 66 },
  { id: "AMB-09", plate: "B 9034 RS", base: "RS Jantung Medika", crew: "Bagus · Ns. Rina", status: "Perawatan", eta: "-", x: 288, y: 180 }
];

const calls = [
  {
    id: "CALL-104",
    time: "Baru saja",
    caller: "Budi Santoso",
    phone: "081234567890",
    address: "Jl. Melati No. 14, pagar hijau",
    condition: "Sesak napas",
    unit: "AMB-04",
    status: "Menuju Lokasi",
    x: 288,
    y: 158
  },
  {
    id: "CALL-103",
    time: "4 mnt lalu",
    caller: "Siti Rahma",
    phone: "081355667788",
    address: "Jl. Kenanga Blok C2, dekat SDN 02",
    condition: "Nyeri dada",
    unit: "",
    status: "Menunggu",
    x: 168,
    y: 182
  },
  {
    id: "CALL-102",
    time: "18 mnt lalu",
    caller: "Hendra Wijaya",
    phone: "081988776655",
    address: "Jl. Sudirman Kav. 21, Halte Utama",
    condition: "Kecelakaan / luka",
    unit: "AMB-02",
    status: "Selesai",
    x: 96,
    y: 94
  }
];

const defaultReports = [
  {
    id: "SA-20261201-4821",
    dateText: "01/12 08:15",
    patientName: "Siti Aminah",
    callerName: "Hendra Wijaya",
    complaint: "Kecelakaan / luka",
    unit: "AMB-02",
    hospital: "RS Medika Utama",
    rating: 5
  },
  {
    id: "SA-20261201-3190",
    dateText: "01/12 06:40",
    patientName: "Pak Ahmad",
    callerName: "Rani Putri",
    complaint: "Sesak napas",
    unit: "AMB-04",
    hospital: "RSUD Kota Harapan",
    rating: 5
  },
  {
    id: "SA-20261130-7714",
    dateText: "30/11 21:10",
    patientName: "Dewi Lestari",
    callerName: "Agus Salim",
    complaint: "Pingsan / tidak sadar",
    unit: "AMB-07",
    hospital: "Puskesmas Melati",
    rating: 4
  }
];

const SIM_SAMPLES = [
  { caller: "Tono Prasetyo", phone: "081299887711", address: "Jl. Mawar No. 8, depan Apotek Sehat", condition: "Pingsan / tidak sadar", x: 230, y: 120 },
  { caller: "Ibu Hartati", phone: "081522334455", address: "Perum Griya Indah B4", condition: "Nyeri dada", x: 120, y: 135 },
  { caller: "Dimas Pratama", phone: "085711223344", address: "Simpang Jl. Merdeka No. 3", condition: "Kecelakaan / luka", x: 260, y: 94 }
];

let currentView = "overview";
let currentCallFilter = "all";
let editingCallId = null;
let simCounter = 105;
let simSampleIndex = 0;
let toastTimer = null;

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3400);
}

function updateClock() {
  const now = new Date();
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const text =
    "PSC 119 · " +
    days[now.getDay()] +
    ", " +
    String(now.getDate()).padStart(2, "0") +
    "/" +
    String(now.getMonth() + 1).padStart(2, "0") +
    " · " +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0") +
    ":" +
    String(now.getSeconds()).padStart(2, "0");
  clockText.textContent = text;
}

function getMobileReports() {
  try {
    const raw = localStorage.getItem("sa-reports");
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {}
  return [];
}

function getAllReports() {
  return [...getMobileReports(), ...defaultReports];
}

function badgeClassForCall(status) {
  if (status === "Menunggu") return "badge-wait";
  if (status === "Menuju Lokasi") return "badge-route";
  if (status === "Menuju RS") return "badge-hospital";
  return "badge-done";
}

function badgeClassForFleet(status) {
  if (status === "Siaga") return "badge-done";
  if (status === "Bertugas") return "badge-route";
  return "badge-idle";
}

function toggleSidebar(open) {
  sidebar.classList.toggle("is-open", open);
  sidebarBackdrop.hidden = !open;
}

function setView(name) {
  currentView = name;
  Object.keys(VIEW_TITLES).forEach((key) => {
    $("#view-" + key).hidden = key !== name;
  });
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === name);
  });
  viewTitle.textContent = VIEW_TITLES[name] || "Dashboard";
  toggleSidebar(false);
}

function renderStats() {
  const activeCount = calls.filter((c) => c.status !== "Selesai").length;
  const readyCount = fleet.filter((u) => u.status === "Siaga").length;
  const reports = getAllReports();
  const rated = reports.filter((r) => Number(r.rating) > 0);
  const avgRating = rated.length
    ? (rated.reduce((sum, r) => sum + Number(r.rating), 0) / rated.length).toFixed(1).replace(".", ",")
    : "0,0";

  statActive.textContent = String(activeCount);
  statReady.textContent = String(readyCount);
  statTotalFleet.textContent = "Dari " + fleet.length + " unit terdaftar";
  statEta.textContent = readyCount > 0 ? "5 mnt" : "9 mnt";
  statRating.textContent = avgRating + " ★";
  statReportCount.textContent = reports.length + " laporan tersimpan";

  activeCallBadge.textContent = String(activeCount);
  activeCallBadge.hidden = activeCount === 0;
}

function createActionCell(call) {
  const td = document.createElement("td");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = call.status === "Menunggu" ? "btn btn-primary btn-sm" : "btn btn-light btn-sm";
  btn.textContent = call.status === "Menunggu" ? "Kirim Unit" : "Kelola";
  btn.addEventListener("click", () => openDispatchModal(call.id));
  td.appendChild(btn);
  return td;
}

function renderOverviewCalls() {
  overviewCallsBody.innerHTML = "";
  calls.slice(0, 5).forEach((call) => {
    const tr = document.createElement("tr");

    const tdCaller = document.createElement("td");
    const wrap = document.createElement("div");
    wrap.className = "cell-main";
    const strong = document.createElement("strong");
    strong.textContent = call.caller;
    const small = document.createElement("small");
    small.textContent = call.address;
    wrap.append(strong, small);
    tdCaller.appendChild(wrap);

    const tdCond = document.createElement("td");
    tdCond.textContent = call.condition;

    const tdUnit = document.createElement("td");
    tdUnit.textContent = call.unit || "Belum ada";

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge " + badgeClassForCall(call.status);
    badge.textContent = call.status;
    tdStatus.appendChild(badge);

    tr.append(tdCaller, tdCond, tdUnit, tdStatus, createActionCell(call));
    overviewCallsBody.appendChild(tr);
  });
}

function renderAllCalls() {
  allCallsBody.innerHTML = "";
  const q = callSearch.value.trim().toLowerCase();

  const filtered = calls.filter((c) => {
    if (currentCallFilter === "active" && c.status === "Selesai") return false;
    if (currentCallFilter === "done" && c.status !== "Selesai") return false;
    if (!q) return true;
    return (
      c.caller.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q) ||
      c.condition.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = "Tidak ada panggilan yang sesuai filter.";
    tr.appendChild(td);
    allCallsBody.appendChild(tr);
    return;
  }

  filtered.forEach((call) => {
    const tr = document.createElement("tr");

    const tdId = document.createElement("td");
    const idWrap = document.createElement("div");
    idWrap.className = "cell-main";
    const idStrong = document.createElement("strong");
    idStrong.textContent = call.id;
    const timeSmall = document.createElement("small");
    timeSmall.textContent = call.time;
    idWrap.append(idStrong, timeSmall);
    tdId.appendChild(idWrap);

    const tdCaller = document.createElement("td");
    const cWrap = document.createElement("div");
    cWrap.className = "cell-main";
    const cStrong = document.createElement("strong");
    cStrong.textContent = call.caller;
    const cSmall = document.createElement("small");
    cSmall.textContent = call.phone;
    cWrap.append(cStrong, cSmall);
    tdCaller.appendChild(cWrap);

    const tdAddr = document.createElement("td");
    tdAddr.textContent = call.address;

    const tdCond = document.createElement("td");
    tdCond.textContent = call.condition;

    const tdUnit = document.createElement("td");
    tdUnit.textContent = call.unit || "Belum ada";

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge " + badgeClassForCall(call.status);
    badge.textContent = call.status;
    tdStatus.appendChild(badge);

    tr.append(tdId, tdCaller, tdAddr, tdCond, tdUnit, tdStatus, createActionCell(call));
    allCallsBody.appendChild(tr);
  });
}

function renderMapPins() {
  mapPins.innerHTML = "";
  const ns = "http://www.w3.org/2000/svg";

  calls
    .filter((c) => c.status !== "Selesai")
    .forEach((c) => {
      const g = document.createElementNS(ns, "g");
      g.setAttribute("transform", "translate(" + c.x + " " + c.y + ")");

      const halo = document.createElementNS(ns, "circle");
      halo.setAttribute("r", "12");
      halo.setAttribute("fill", "#007aff");
      halo.setAttribute("opacity", "0.22");

      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("r", "5.5");
      dot.setAttribute("fill", "#007aff");
      dot.setAttribute("stroke", "#ffffff");
      dot.setAttribute("stroke-width", "2");

      g.append(halo, dot);
      mapPins.appendChild(g);
    });

  fleet
    .filter((u) => u.status !== "Perawatan")
    .forEach((u) => {
      const g = document.createElementNS(ns, "g");
      g.setAttribute("transform", "translate(" + u.x + " " + u.y + ")");

      const circle = document.createElementNS(ns, "circle");
      circle.setAttribute("r", "9");
      circle.setAttribute("fill", u.status === "Siaga" ? "#34c759" : "#ff3b30");
      circle.setAttribute("stroke", "#ffffff");
      circle.setAttribute("stroke-width", "2");

      const label = document.createElementNS(ns, "text");
      label.setAttribute("y", "-12");
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "9");
      label.setAttribute("font-weight", "700");
      label.setAttribute("fill", "#111315");
      label.textContent = u.id;

      g.append(circle, label);
      mapPins.appendChild(g);
    });
}

function renderOverviewFleet() {
  overviewFleetList.innerHTML = "";
  fleet.forEach((u) => {
    const li = document.createElement("li");
    const info = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = u.id + " · " + u.plate;
    const small = document.createElement("small");
    small.textContent = u.base + " (" + u.crew + ")";
    info.append(strong, small);

    const badge = document.createElement("span");
    badge.className = "badge " + badgeClassForFleet(u.status);
    badge.textContent = u.status;

    li.append(info, badge);
    overviewFleetList.appendChild(li);
  });
}

function renderFleetGrid() {
  fleetGrid.innerHTML = "";
  fleet.forEach((u) => {
    const card = document.createElement("article");
    card.className = "fleet-card";

    const top = document.createElement("div");
    top.className = "fleet-top";
    const left = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = u.id + " · " + u.plate;
    const sub = document.createElement("small");
    sub.textContent = u.base;
    left.append(title, sub);

    const badge = document.createElement("span");
    badge.className = "badge " + badgeClassForFleet(u.status);
    badge.textContent = u.status;
    top.append(left, badge);

    const meta = document.createElement("div");
    meta.className = "fleet-meta";
    meta.innerHTML =
      "<div><span>Petugas</span><strong></strong></div>" +
      "<div><span>Estimasi Tiba</span><strong></strong></div>";
    meta.querySelectorAll("strong")[0].textContent = u.crew;
    meta.querySelectorAll("strong")[1].textContent = u.eta;

    const actions = document.createElement("div");
    actions.className = "fleet-actions";
    const lbl = document.createElement("span");
    lbl.textContent = "Ubah status:";
    lbl.style.color = "var(--ink-soft)";
    lbl.style.fontSize = "0.82rem";

    const sel = document.createElement("select");
    sel.setAttribute("aria-label", "Status " + u.id);
    ["Siaga", "Bertugas", "Perawatan"].forEach((st) => {
      const opt = document.createElement("option");
      opt.value = st;
      opt.textContent = st;
      opt.selected = u.status === st;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", () => {
      u.status = sel.value;
      renderAll();
      showToast("Status " + u.id + " diperbarui menjadi " + u.status + ".");
    });

    actions.append(lbl, sel);
    card.append(top, meta, actions);
    fleetGrid.appendChild(card);
  });
}

function renderReports() {
  reportsBody.innerHTML = "";
  const reports = getAllReports();
  reports.forEach((r) => {
    const tr = document.createElement("tr");

    const tdId = document.createElement("td");
    tdId.textContent = r.id;

    const tdDate = document.createElement("td");
    tdDate.textContent = r.dateText || "-";

    const tdPatient = document.createElement("td");
    tdPatient.textContent = r.patientName || "-";

    const tdCaller = document.createElement("td");
    tdCaller.textContent = r.callerName || "-";

    const tdComp = document.createElement("td");
    tdComp.textContent = r.complaint || "-";

    const tdUnit = document.createElement("td");
    tdUnit.textContent = (r.unit || "-") + " · " + (r.hospital || "-");

    const tdRating = document.createElement("td");
    const stars = document.createElement("span");
    stars.className = "rating-stars";
    const num = Number(r.rating) || 0;
    stars.textContent = num ? "★".repeat(num) + "☆".repeat(5 - num) : "Tanpa nilai";
    tdRating.appendChild(stars);

    tr.append(tdId, tdDate, tdPatient, tdCaller, tdComp, tdUnit, tdRating);
    reportsBody.appendChild(tr);
  });
}

function renderAll() {
  renderStats();
  renderOverviewCalls();
  renderAllCalls();
  renderMapPins();
  renderOverviewFleet();
  renderFleetGrid();
  renderReports();
}

function openDispatchModal(callId) {
  const call = calls.find((c) => c.id === callId);
  if (!call) return;
  editingCallId = callId;

  $("#modalCallId").textContent = call.id + " · " + call.time;
  $("#dCaller").textContent = call.caller;
  $("#dPhone").textContent = call.phone;
  $("#dCondition").textContent = call.condition;
  $("#dAddress").textContent = call.address;

  dUnitSelect.innerHTML = "";
  const noneOpt = document.createElement("option");
  noneOpt.value = "";
  noneOpt.textContent = "-- Belum ditugaskan --";
  dUnitSelect.appendChild(noneOpt);

  fleet.forEach((u) => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = u.id + " (" + u.status + " · " + u.base + ")";
    opt.selected = call.unit === u.id;
    dUnitSelect.appendChild(opt);
  });

  if (!call.unit) {
    const readyUnit = fleet.find((u) => u.status === "Siaga");
    if (readyUnit) dUnitSelect.value = readyUnit.id;
  }

  dStatusSelect.value = call.status === "Menunggu" && dUnitSelect.value ? "Menuju Lokasi" : call.status;
  dispatchDialog.showModal();
}

$("#saveDispatchBtn").addEventListener("click", () => {
  const call = calls.find((c) => c.id === editingCallId);
  if (!call) {
    dispatchDialog.close();
    return;
  }

  const prevUnit = call.unit;
  const nextUnit = dUnitSelect.value;
  const nextStatus = dStatusSelect.value;

  if (prevUnit && prevUnit !== nextUnit) {
    const oldFleet = fleet.find((u) => u.id === prevUnit);
    if (oldFleet && oldFleet.status === "Bertugas") oldFleet.status = "Siaga";
  }

  if (nextUnit) {
    const assignedFleet = fleet.find((u) => u.id === nextUnit);
    if (assignedFleet) {
      assignedFleet.status = nextStatus === "Selesai" ? "Siaga" : "Bertugas";
    }
  }

  call.unit = nextUnit;
  call.status = nextStatus;

  dispatchDialog.close();
  renderAll();
  showToast("Pembaruan " + call.id + " disimpan.");
});

$("#closeDispatchBtn").addEventListener("click", () => dispatchDialog.close());
$("#cancelDispatchBtn").addEventListener("click", () => dispatchDialog.close());
dispatchDialog.addEventListener("click", (event) => {
  if (event.target === dispatchDialog) dispatchDialog.close();
});

document.querySelectorAll("[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => setView(btn.dataset.view));
});

document.querySelectorAll("[data-goto]").forEach((btn) => {
  btn.addEventListener("click", () => setView(btn.dataset.goto));
});

document.querySelectorAll("[data-call-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentCallFilter = btn.dataset.callFilter;
    document.querySelectorAll("[data-call-filter]").forEach((pill) => {
      pill.classList.toggle("is-active", pill === btn);
    });
    renderAllCalls();
  });
});

callSearch.addEventListener("input", renderAllCalls);

$("#simCallBtn").addEventListener("click", () => {
  const sample = SIM_SAMPLES[simSampleIndex % SIM_SAMPLES.length];
  simSampleIndex += 1;
  simCounter += 1;

  const newCall = {
    id: "CALL-" + simCounter,
    time: "Baru saja",
    caller: sample.caller,
    phone: sample.phone,
    address: sample.address,
    condition: sample.condition,
    unit: "",
    status: "Menunggu",
    x: sample.x,
    y: sample.y
  };

  calls.unshift(newCall);
  renderAll();
  showToast("Panggilan darurat baru masuk: " + newCall.caller + ".");
});

$("#refreshBtn").addEventListener("click", () => {
  renderAll();
  showToast("Data dashboard diperbarui.");
});

$("#menuBtn").addEventListener("click", () => toggleSidebar(true));
$("#sidebarClose").addEventListener("click", () => toggleSidebar(false));
sidebarBackdrop.addEventListener("click", () => toggleSidebar(false));

window.addEventListener("storage", (event) => {
  if (event.key === "sa-reports") {
    renderAll();
    showToast("Laporan baru dari aplikasi mobile diterima.");
  }
});

updateClock();
setInterval(updateClock, 1000);
renderAll();
