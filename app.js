/*
  DC Generator Monitoring Dashboard
  Mode DEMO aktif secara default.
  Untuk memakai API ESP32/server, ubah CONFIG.mode menjadi "api"
  dan isi CONFIG.apiUrl dengan endpoint JSON milik Anda.
*/
const CONFIG = {
  mode: "demo",                 // "demo" atau "api"
  apiUrl: "http://localhost:3000/api/generator/latest",
  pollIntervalMs: 2000,
  maxRecords: 100
};

const state = { records: [], energyWh: 0, paused: false, chart: null, previous: null };
const $ = (id) => document.getElementById(id);
const fmt = (n, d=2) => Number(n || 0).toFixed(d);
const nowLabel = (date = new Date()) => date.toLocaleTimeString("id-ID", {hour:"2-digit",minute:"2-digit",second:"2-digit"});
const cssVar = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();

function setConnection(online, label) {
  $("connectionText").textContent = label;
  $("deviceState").textContent = online ? "Aktif" : "Tidak terhubung";
  $("deviceState").className = online ? "state-online" : "";
  $("sideDot").style.background = online ? "#21c58e" : "#e45c67";
  document.querySelector(".connection-pill .online-dot").style.background = online ? "#21c58e" : "#e45c67";
  $("generatorStatus").textContent = online ? "Sistem Beroperasi" : "Menunggu Koneksi";
  $("statusDescription").textContent = online ? (CONFIG.mode === "demo" ? "Data simulasi sedang ditampilkan." : "Perangkat mengirimkan data monitoring.") : "Belum menerima data dari perangkat.";
}

function initChart() {
  if (!window.Chart) {
    $("monitorChart").parentElement.innerHTML = '<p style="color:var(--muted);font-size:12px">Grafik memerlukan koneksi internet untuk memuat Chart.js.</p>';
    return;
  }
  const ctx = $("monitorChart").getContext("2d");
  state.chart = new Chart(ctx, {
    type: "line",
    data: { labels: [], datasets: [
      {label:"Tegangan (V)", data:[], borderColor:"#4d85ed", backgroundColor:"#4d85ed18", yAxisID:"y", tension:.35, pointRadius:0, borderWidth:2, fill:false},
      {label:"Arus (A)", data:[], borderColor:"#23b486", backgroundColor:"#23b48618", yAxisID:"y1", tension:.35, pointRadius:0, borderWidth:2, fill:false},
      {label:"Daya (W)", data:[], borderColor:"#efa33d", backgroundColor:"#efa33d18", yAxisID:"y", tension:.35, pointRadius:0, borderWidth:2, fill:false}
    ]},
    options: {responsive:true, maintainAspectRatio:false, interaction:{mode:"index",intersect:false},
      plugins:{legend:{display:false},tooltip:{backgroundColor:"#14243a",padding:11,titleFont:{family:"DM Sans"},bodyFont:{family:"DM Sans"}}},
      scales:{
        x:{grid:{display:false},ticks:{color:"#8998ac",maxTicksLimit:7,font:{size:9}}},
        y:{position:"left",grid:{color:cssVar("--line")},ticks:{color:"#8998ac",font:{size:9}}},
        y1:{position:"right",grid:{drawOnChartArea:false},ticks:{color:"#8998ac",font:{size:9}}}
      }
    }
  });
}

function addRecord(data) {
  const voltage = Number(data.voltage ?? data.bus_voltage ?? 0);
  // API arus diharapkan dalam Ampere. Jika API mengirim mA, kirim current_mA.
  const current = data.current_mA !== undefined ? Number(data.current_mA)/1000 : Number(data.current ?? data.current_a ?? 0);
  const power = data.power !== undefined ? Number(data.power) : voltage * current;
  const record = {time: new Date(), voltage, current, power};
  state.records.push(record);
  if (state.records.length > CONFIG.maxRecords) state.records.shift();
  if (state.previous) {
    const elapsedHours = Math.max(0, (record.time - state.previous.time) / 3600000);
    state.energyWh += Math.max(0, (record.power + state.previous.power) / 2) * elapsedHours;
  }
  state.previous = record;
  render();
}

function render() {
  const r = state.records[state.records.length-1];
  if (!r) return;
  $("voltageValue").textContent = fmt(r.voltage,2);
  $("currentValue").textContent = fmt(r.current,3);
  $("powerValue").textContent = fmt(r.power,2);
  $("energyValue").textContent = fmt(state.energyWh,3);
  $("lastUpdate").textContent = nowLabel(r.time);
  $("recordCount").textContent = `${state.records.length} data`;
  const range = Number($("timeRange").value);
  const records = state.records.slice(-range);
  const labels = records.map(x => nowLabel(x.time));
  if (state.chart) {
    state.chart.data.labels = labels;
    state.chart.data.datasets[0].data = records.map(x=>x.voltage);
    state.chart.data.datasets[1].data = records.map(x=>x.current);
    state.chart.data.datasets[2].data = records.map(x=>x.power);
    const mode = $("chartMetric").value;
    state.chart.data.datasets.forEach((ds,i)=>ds.hidden = mode !== "all" && ["voltage","current","power"][i] !== mode);
    state.chart.update("none");
  }
  const body = $("historyBody");
  body.innerHTML = state.records.slice(-8).reverse().map(x => `<tr>
    <td>${nowLabel(x.time)}</td><td>${fmt(x.voltage,2)} V</td><td>${fmt(x.current,3)} A</td>
    <td>${fmt(x.power,2)} W</td><td><span class="status-badge"><i></i> Normal</span></td></tr>`).join("");
  updateTrends(r);
}

function updateTrends(r) {
  const prev = state.records.length > 1 ? state.records[state.records.length-2] : r;
  [["voltageTrend",r.voltage,prev.voltage],["currentTrend",r.current,prev.current],["powerTrend",r.power,prev.power]].forEach(([id,a,b])=>{
    const el=$(id), diff=a-b;
    el.textContent = Math.abs(diff)<0.005 ? "● Stabil" : diff>0 ? "↑ Naik" : "↓ Turun";
    el.style.color = Math.abs(diff)<0.005 ? "#8998ac" : diff>0 ? "#16a579" : "#e16c6c";
  });
}

function demoSample() {
  const t = Date.now()/1000;
  const voltage = 5.1 + Math.sin(t/8)*.35 + (Math.random()-.5)*.08;
  const current = Math.max(0, .18 + Math.sin(t/6)*.045 + (Math.random()-.5)*.012);
  addRecord({voltage, current, power:voltage*current});
  setConnection(true,"Mode Demo Aktif");
}

async function fetchApi() {
  try {
    const response = await fetch(CONFIG.apiUrl, {cache:"no-store"});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const data = json.data ?? json;
    addRecord(data);
    setConnection(true,"ESP32 Terhubung");
  } catch (error) {
    setConnection(false,"API Tidak Terhubung");
    console.error("Gagal mengambil data API:", error);
  }
}

function tick() {
  if (state.paused) return;
  if (CONFIG.mode === "demo") demoSample();
  else fetchApi();
}

function exportCSV() {
  if (!state.records.length) return alert("Belum ada data untuk diekspor.");
  const rows = [["Waktu","Tegangan_V","Arus_A","Daya_W"], ...state.records.map(r=>[r.time.toISOString(),r.voltage,r.current,r.power])];
  const csv = rows.map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob), a=document.createElement("a");
  a.href=url; a.download=`generator-monitoring-${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url);
}

$("chartMetric").addEventListener("change",render);
$("timeRange").addEventListener("change",render);
$("exportButton").addEventListener("click",exportCSV);
$("pauseButton").addEventListener("click",()=>{
  state.paused=!state.paused;
  $("pauseButton").textContent=state.paused?"Lanjutkan simulasi":"Jeda simulasi";
  if(!state.paused) tick();
});
$("themeToggle").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  if(state.chart){state.chart.options.scales.y.grid.color=cssVar("--line");state.chart.update();}
});
$("menuToggle").addEventListener("click",()=>{
  $("sidebar").classList.toggle("open");
  let overlay=document.querySelector(".mobile-overlay");
  if(!overlay){overlay=document.createElement("div");overlay.className="mobile-overlay";document.body.appendChild(overlay);overlay.onclick=()=>$("sidebar").classList.remove("open");}
  overlay.classList.toggle("show",$("sidebar").classList.contains("open"));
});

initChart();
$("communicationMode").textContent = CONFIG.mode === "demo" ? "Simulasi lokal" : "HTTP API";
$("intervalLabel").textContent = `${CONFIG.pollIntervalMs/1000} detik`;
setConnection(true,CONFIG.mode==="demo"?"Mode Demo Aktif":"Menghubungkan...");
tick();
setInterval(tick,CONFIG.pollIntervalMs);
