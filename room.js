const roomId = "room1";

const roleSelectDiv = document.getElementById("roleSelect");
const mainContentDiv = document.getElementById("mainContent");
const calendarDiv = document.getElementById("calendar");
const checkinBtn = document.getElementById("checkinBtn");
const streakP = document.getElementById("streak");

const checkinModal = document.getElementById("checkinModal");
const modalTypeSelect = document.getElementById("modalTypeSelect");
const modalDuration = document.getElementById("modalDuration");
const modalImgInput = document.getElementById("modalImgInput");

let role = localStorage.getItem(roomId + "_role");
let data = JSON.parse(localStorage.getItem(roomId)) || {
  users: { owl:{records:{}}, fox:{records:{}} }
};

let viewYear, viewMonth;
let chart;

// 北京时间
function getBeijingNow() {
  return new Date(Date.now() + 8 * 3600 * 1000);
}

// 身份
function chooseRole(r) {
  localStorage.setItem(roomId + "_role", r);
  role = r;
  renderPage();
}

function switchRole() {
  localStorage.removeItem(roomId + "_role");
  role = null;
  renderPage();
}

// 页面
function renderPage() {
  if (!role) {
    roleSelectDiv.style.display = "block";
    mainContentDiv.style.display = "none";
    return;
  }

  roleSelectDiv.style.display = "none";
  mainContentDiv.style.display = "block";

  checkinBtn.innerText = role === "owl" ? "🐱 小猫头鹰 · 打卡" : "🐺 小狼 · 打卡";

  const now = getBeijingNow();
  viewYear = now.getFullYear();
  viewMonth = now.getMonth();

  updateMonthLabel();
  renderCalendar();
  renderChart();
  renderStreak();
}

// 月份
function updateMonthLabel() {
  document.getElementById("monthLabel").innerText =
    `${viewYear} 年 ${viewMonth + 1} 月`;
}

function prevMonth() {
  viewMonth--;
  if (viewMonth < 0) { viewMonth = 11; viewYear--; }
  updateMonthLabel();
  renderCalendar();
  renderChart();
}

function nextMonth() {
  viewMonth++;
  if (viewMonth > 11) { viewMonth = 0; viewYear++; }
  updateMonthLabel();
  renderCalendar();
  renderChart();
}

// 日历
function renderCalendar() {
  calendarDiv.innerHTML = "";
  const now = getBeijingNow();
  const todayStr = now.toISOString().slice(0,10);

  const firstDay = new Date(viewYear, viewMonth, 1);
  const firstWeekday = (firstDay.getDay()+6)%7;
  const days = new Date(viewYear, viewMonth+1, 0).getDate();

  for(let i=0;i<firstWeekday;i++) calendarDiv.appendChild(document.createElement("div"));

  for(let d=1; d<=days; d++){
    const dateStr = `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const div = document.createElement("div");
    div.className = "day";
    div.innerText = d;

    if(dateStr === todayStr) div.classList.add("today");

    const o = data.users.owl.records[dateStr];
    const f = data.users.fox.records[dateStr];
    if(o || f) div.classList.add("active");

    div.title =
      `🐱 ${o ? o.type+" "+o.duration+"分钟" : "未打卡"}\n` +
      `🐺 ${f ? f.type+" "+f.duration+"分钟" : "未打卡"}`;

    calendarDiv.appendChild(div);
  }
}

// 打卡
checkinBtn.onclick = ()=>checkinModal.style.display="block";
function closeModal(){ checkinModal.style.display="none"; }

async function confirmCheckin() {
  const type = modalTypeSelect.value;
  const duration = parseInt(modalDuration.value);
  if(!type || !duration) return alert("请完整填写");

  const today = getBeijingNow().toISOString().slice(0,10);
  data.users[role].records[today] = {type,duration};
  localStorage.setItem(roomId, JSON.stringify(data));

  closeModal();
  renderCalendar();
  renderChart();
  renderStreak();
}

function withdrawToday(){
  const today = getBeijingNow().toISOString().slice(0,10);
  delete data.users[role].records[today];
  localStorage.setItem(roomId, JSON.stringify(data));
  renderCalendar();
  renderChart();
  renderStreak();
}

// 连续
function renderStreak(){
  const now = getBeijingNow();
  let streak = 0;
  for(let i=0;i<30;i++){
    const d = new Date(now);
    d.setDate(now.getDate()-i);
    const ds = d.toISOString().slice(0,10);
    if(data.users.owl.records[ds] && data.users.fox.records[ds]) streak++;
    else break;
  }
  streakP.innerText = streak>0 ? `已连续 ${streak} 天 🔥` : "今天还没一起完成";
}

// 折线图（hover 显示类型 + 时长）
function renderChart(){
  const days = new Date(viewYear, viewMonth+1, 0).getDate();
  const labels=[], owl=[], fox=[], owlType=[], foxType=[];
  for(let d=1;d<=days;d++){
    labels.push(d);
    const ds = `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    owl.push(data.users.owl.records[ds]?.duration||0);
    fox.push(data.users.fox.records[ds]?.duration||0);
    owlType.push(data.users.owl.records[ds]?.type||"未打卡");
    foxType.push(data.users.fox.records[ds]?.type||"未打卡");
  }

  if(chart) chart.destroy();
  chart = new Chart(document.getElementById("lineChart"),{
    type:'line',
    data:{
      labels,
      datasets:[
        {label:'🐱 小猫头鹰', data:owl, borderColor:'#ec4899', tension:.3},
        {label:'🐺 小狼', data:fox, borderColor:'#3b82f6', tension:.3}
      ]
    },
    options:{
      plugins:{
        tooltip:{
          callbacks:{
            label(ctx){
              const i = ctx.dataIndex;
              if(ctx.datasetIndex === 0){
                return `🐱 ${owlType[i]} · ${owl[i]} 分钟`;
              }else{
                return `🐺 ${foxType[i]} · ${fox[i]} 分钟`;
              }
            }
          }
        }
      }
    }
  });
}

// ================== 导出数据（Excel） ==================
function exportData() {
  const records = {};

  // 汇总所有日期
  ["owl", "fox"].forEach(u => {
    Object.keys(data.users[u].records).forEach(date => {
      if (!records[date]) records[date] = {};
      records[date][u] = data.users[u].records[date];
    });
  });

  const dates = Object.keys(records).sort();
  if (dates.length === 0) {
    alert("暂无数据可导出");
    return;
  }

  // 构建 HTML 表格（Excel 可识别）
  let table = `
    <table border="1">
      <tr>
        <th>日期</th>
        <th>🐱 小猫头鹰-运动类型</th>
        <th>🐱 小猫头鹰-时长(分钟)</th>
        <th>🐺 小狼-运动类型</th>
        <th>🐺 小狼-时长(分钟)</th>
      </tr>
  `;

  dates.forEach(date => {
    const o = records[date].owl;
    const f = records[date].fox;
    table += `
      <tr>
        <td>${date}</td>
        <td>${o ? o.type : "未打卡"}</td>
        <td>${o ? o.duration : ""}</td>
        <td>${f ? f.type : "未打卡"}</td>
        <td>${f ? f.duration : ""}</td>
      </tr>
    `;
  });

  table += "</table>";

  // 生成下载
  const blob = new Blob(
    [`<html><meta charset="utf-8">${table}</html>`],
    { type: "application/vnd.ms-excel" }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "TwoMoves打卡数据.xlsx";
  a.click();
  URL.revokeObjectURL(url);
}


renderPage();
