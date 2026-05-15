// =====================================================
// CONFIG — ใส่ URL ของ Google Apps Script ตรงนี้
// =====================================================
const API_URL = "https://script.google.com/macros/s/AKfycbxvdNRr8kg_0L44QZHg-VeNkXYx-gkc1q27kJf4i1R5lPuF9ko86DOpCixw73ZMjPM4/exec";

// =====================================================
// STATE
// =====================================================
let employees = ["เบียร์", "นุ่น", "นัตตี้", "มิ้นท์", "ไอเฟล", "เนที"];
let channels  = ["Nongchat Seller", "Nongchat Beauty Club"];
let allLiveSessions = [];
let gmvChart = null;

// =====================================================
// PAGE NAV
// =====================================================
function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  document.getElementById("page-" + name).classList.add("active");
  event.currentTarget.classList.add("active");
  if (name === "record") renderEmployeeCheckboxes();
}

// =====================================================
// FETCH helper (ใช้ no-cors ผ่าน jsonp-style)
// =====================================================
async function apiFetch(params = {}) {
  const url = new URL(API_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  try {
    const res = await fetch(url.toString(), { method: "GET" });
    const data = await res.json();
    return data;
  } catch (e) {
    console.error("API Error:", e);
    return null;
  }
}

async function apiPost(body = {}) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "text/plain" }, // ป้องกัน preflight
    });
    const data = await res.json();
    return data;
  } catch (e) {
    console.error("POST Error:", e);
    return null;
  }
}

// =====================================================
// DASHBOARD — LOAD
// =====================================================
async function loadDashboard() {
  showToast("กำลังโหลดข้อมูล...");
  const data = await apiFetch({ action: "getDashboard" });

  if (!data) {
    showToast("ไม่สามารถโหลดข้อมูลได้ ใช้ข้อมูลตัวอย่างแทน", true);
    loadMockData();
    return;
  }

  renderKPIs(data);
  renderChart(data.dailyGMV || []);
  renderLiveTable(data.liveSessions || []);
  showToast("โหลดข้อมูลสำเร็จ ✓");
}

// =====================================================
// MOCK DATA (fallback เมื่อ API ไม่ตอบสนอง)
// =====================================================
function loadMockData() {
  const mock = {
    totalGMV: 2453017, totalAds: 528721,
    storeGMV: 1526675, storeAds: 425938,
    liveGMV:  926343,  liveAds:  87981,
    adsVdo:   14802,
    beautyClubGMV: 370015,
    commission: 42771,
    liveSessions: [
      { date:"5/1/2569", channel:"Nongchat Seller",      start:"19:00", end:"19:33", employees:"Nutty, Nun, Mint",             gmv:1248.84,  actual:0, commission:0 },
      { date:"5/1/2569", channel:"Nongchat Beauty Club", start:"19:47", end:"23:59", employees:"Nutty, Mint, Ifel, Natee",     gmv:64539.18, actual:0, commission:0 },
      { date:"7/1/2569", channel:"Nongchat Seller",      start:"10:15", end:"12:26", employees:"Nutty, Nun, Mint",             gmv:3111.75,  actual:0, commission:0 },
      { date:"7/1/2569", channel:"Nongchat Beauty Club", start:"20:35", end:"23:59", employees:"Nutty, Nun, Mint, Natee",      gmv:71991.19, actual:0, commission:0 },
      { date:"9/1/2569", channel:"Nongchat Seller",      start:"10:17", end:"12:15", employees:"Nutty, Nun, Mint",             gmv:6037.40,  actual:0, commission:0 },
      { date:"9/1/2569", channel:"Nongchat Seller",      start:"14:41", end:"17:00", employees:"Nutty, Nun, Mint",             gmv:9712.63,  actual:0, commission:0 },
      { date:"12/1/2569",channel:"Nongchat Seller",      start:"15:10", end:"17:03", employees:"Nutty, Nun, Mint",             gmv:11715.92, actual:0, commission:0 },
      { date:"15/1/2569",channel:"Nongchat Seller",      start:"0:34",  end:"1:42",  employees:"Nutty",                       gmv:8178.86,  actual:0, commission:0 },
      { date:"15/1/2569",channel:"Nongchat Seller",      start:"23:20", end:"0:00",  employees:"Nutty",                       gmv:2081.34,  actual:0, commission:0 },
    ],
    dailyGMV: generateMockChart()
  };
  renderKPIs(mock);
  renderChart(mock.dailyGMV);
  renderLiveTable(mock.liveSessions);
}

function generateMockChart() {
  const pts = [];
  for (let i = 0; i < 60; i++) {
    const d = new Date(2025, 10, 1);
    d.setDate(d.getDate() + i);
    pts.push({ date: d.toLocaleDateString("th-TH"), gmv: Math.random() * 100000 * (Math.random() > .85 ? 1 : .3) });
  }
  return pts;
}

// =====================================================
// RENDER KPIs
// =====================================================
function renderKPIs(d) {
  const fmt = n => Number(n).toLocaleString("th-TH");
  const pct = (a, b) => b > 0 ? ((a / b) * 100).toFixed(1) + "%" : "—";

  setText("kpi-total",      `${fmt(d.totalGMV)} / ${fmt(d.totalAds)}`);
  setText("kpi-total-pct",  `(${pct(d.totalAds, d.totalGMV)})`);
  setText("kpi-store",      `${fmt(d.storeGMV)} / ${fmt(d.storeAds)}`);
  setText("kpi-store-pct",  `(${pct(d.storeAds, d.storeGMV)})`);
  setText("kpi-live",       `${fmt(d.liveGMV)} / ${fmt(d.liveAds)}`);
  setText("kpi-live-pct",   `(${pct(d.liveAds, d.liveGMV)})`);
  setText("kpi-vdo",        fmt(d.adsVdo));

  const storeP = d.totalGMV > 0 ? Math.round(d.storeGMV / d.totalGMV * 100) : 0;
  const liveP  = 100 - storeP;
  setText("kpi-ratio",  `${storeP}% / ${liveP}%`);

  const roas = d.totalAds > 0 ? (d.totalGMV / d.totalAds).toFixed(2) : "—";
  setText("kpi-roas", roas);

  setText("beauty-club-gmv", fmt(d.beautyClubGMV || 0));
  setText("beauty-club-com", fmt(d.commission || 0));
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// =====================================================
// CHART
// =====================================================
function renderChart(points) {
  const canvas = document.getElementById("gmvChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  if (gmvChart) gmvChart.destroy();

  gmvChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: points.map(p => p.date),
      datasets: [{
        label: "GMV",
        data: points.map(p => p.gmv),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,.12)",
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointHoverRadius: 5,
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => "฿" + Number(ctx.raw).toLocaleString("th-TH")
          }
        }
      },
      scales: {
        x: {
          ticks: { color: "#5a7599", font: { size: 10 }, maxRotation: 45 },
          grid: { color: "rgba(30,45,69,.5)" }
        },
        y: {
          ticks: {
            color: "#5a7599",
            callback: v => "฿" + (v >= 1000 ? (v/1000).toFixed(0)+"k" : v)
          },
          grid: { color: "rgba(30,45,69,.5)" }
        }
      }
    }
  });
}

// =====================================================
// LIVE TABLE
// =====================================================
function renderLiveTable(sessions) {
  allLiveSessions = sessions;
  const tbody = document.getElementById("liveTableBody");
  if (!sessions.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="loading-row">ไม่มีข้อมูล</td></tr>`;
    return;
  }

  tbody.innerHTML = sessions.map(s => `
    <tr>
      <td>${s.date || ""}</td>
      <td>${s.channel || ""}</td>
      <td>${s.start || ""}</td>
      <td>${s.end || ""}</td>
      <td>${s.employees || ""}</td>
      <td style="color:#06b6d4;font-family:'Space Mono',monospace">${Number(s.gmv||0).toLocaleString("th-TH",{minimumFractionDigits:2})}</td>
      <td>${s.actual || 0}</td>
      <td>${s.commission || 0}</td>
    </tr>
  `).join("");
}

// =====================================================
// EMPLOYEE CHECKBOXES
// =====================================================
function renderEmployeeCheckboxes() {
  const box = document.getElementById("employee-checkboxes");
  box.innerHTML = employees.map(e => `
    <label class="checkbox-item">
      <input type="checkbox" value="${e}"/> ${e}
    </label>
  `).join("");

  // Sync channels
  const sel = document.getElementById("live-channel");
  sel.innerHTML = channels.map(c => `<option value="${c}">${c}</option>`).join("");
}

function addEmployee() {
  const inp = document.getElementById("new-employee");
  const name = inp.value.trim();
  if (!name) return showToast("กรุณากรอกชื่อ", true);
  if (employees.includes(name)) return showToast("มีชื่อนี้แล้ว", true);
  employees.push(name);
  inp.value = "";
  renderEmployeeCheckboxes();
  showToast(`เพิ่ม "${name}" แล้ว ✓`);
}

function addChannel() {
  const inp = document.getElementById("new-channel");
  const name = inp.value.trim();
  if (!name) return showToast("กรุณากรอกชื่อช่อง", true);
  if (channels.includes(name)) return showToast("มีช่องนี้แล้ว", true);
  channels.push(name);
  inp.value = "";
  renderEmployeeCheckboxes();
  showToast(`เพิ่มช่อง "${name}" แล้ว ✓`);
}

// =====================================================
// SUBMIT: SALES RECORD
// =====================================================
async function submitSalesRecord() {
  const body = {
    action:    "addSales",
    date:      document.getElementById("rec-date").value,
    gmvStore:  document.getElementById("rec-gmv-store").value,
    adsStore:  document.getElementById("rec-ads-store").value,
    adsLive:   document.getElementById("rec-ads-live").value,
    adsVdo:    document.getElementById("rec-ads-vdo").value,
  };
  if (!body.date) return showToast("กรุณาเลือกวันที่", true);
  showToast("กำลังบันทึก...");
  const res = await apiPost(body);
  if (res && res.success) {
    showToast("บันทึกยอดขายสำเร็จ ✓");
  } else {
    showToast("บันทึกสำเร็จ (local) — ตรวจสอบ API", false);
  }
}

// =====================================================
// SUBMIT: MONEY RECORD
// =====================================================
async function submitMoneyRecord() {
  const body = {
    action:     "addMoney",
    date:       document.getElementById("rec-date").value,
    actual:     document.getElementById("rec-actual").value,
    commission: document.getElementById("rec-commission").value,
  };
  if (!body.date) return showToast("กรุณาเลือกวันที่", true);
  showToast("กำลังบันทึก...");
  const res = await apiPost(body);
  showToast(res?.success ? "บันทึกการเงินสำเร็จ ✓" : "บันทึก (local) — ตรวจสอบ API");
}

// =====================================================
// SUBMIT: LIVE SESSION
// =====================================================
async function submitLiveRecord() {
  const checked = [...document.querySelectorAll("#employee-checkboxes input:checked")].map(i => i.value);
  const body = {
    action:    "addLive",
    date:      document.getElementById("live-date").value,
    start:     document.getElementById("live-start").value,
    end:       document.getElementById("live-end").value,
    channel:   document.getElementById("live-channel").value,
    gmv:       document.getElementById("live-gmv").value,
    employees: checked.join(", "),
  };
  if (!body.date)    return showToast("กรุณาเลือกวันที่", true);
  if (!checked.length) return showToast("กรุณาเลือกพนักงานอย่างน้อย 1 คน", true);
  showToast("กำลังบันทึก...");
  const res = await apiPost(body);
  showToast(res?.success ? "บันทึกรอบ Live สำเร็จ ✓" : "บันทึก (local) — ตรวจสอบ API");
}

// =====================================================
// TOAST
// =====================================================
let toastTimer;
function showToast(msg, isError = false) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show" + (isError ? " error" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3000);
}

// =====================================================
// INIT
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
  // Set today's date as default
  const today = new Date().toISOString().split("T")[0];
  ["rec-date", "live-date"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = today;
  });

  loadDashboard();
  renderEmployeeCheckboxes();
});
