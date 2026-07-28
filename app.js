"use strict";

console.log("入門コースの再構築");

// 外部ファイルから受け取る
const attendanceData = window.attendanceData;
const lessonConfig = window.lessonConfig || {};

const monthLabel = attendanceData.monthLabel;
const forecastTotalWorkingDays = lessonConfig.forecastWorkingDays || attendanceData.totalWorkingDays;
const elapsedWorkingDays = attendanceData.elapsedWorkingDays;
const employees = attendanceData.employees;
const lessonStandardWorkHoursPerDay = lessonConfig.standardWorkHoursPerDay || 8;

function applyLessonColors() {
  const root = document.documentElement;

  if (lessonConfig.accentColor) {
    root.style.setProperty("--accent", lessonConfig.accentColor);
  }
  if (lessonConfig.accentSoftColor) {
    root.style.setProperty("--accent-soft", lessonConfig.accentSoftColor);
  }
  if (lessonConfig.warningColor) {
    root.style.setProperty("--warn", lessonConfig.warningColor);
  }
  if (lessonConfig.warningSoftColor) {
    root.style.setProperty("--warn-soft", lessonConfig.warningSoftColor);
  }
  if (lessonConfig.dangerColor) {
    root.style.setProperty("--danger", lessonConfig.dangerColor);
  }
  if (lessonConfig.dangerSoftColor) {
    root.style.setProperty("--danger-soft", lessonConfig.dangerSoftColor);
  }
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function sum(values) {
  return values.reduce(function (total, value) {
    return total + value;
  }, 0);
}

function buildEmployeeRecord(employee) {
  const totalWorkedHours = sum(employee.workDays);
  const actualOvertime = round1(
    totalWorkedHours - employee.workDays.length * lessonStandardWorkHoursPerDay
  );
  const averageDailyOvertime = actualOvertime / elapsedWorkingDays;
  const predictedOvertime = round1(averageDailyOvertime * forecastTotalWorkingDays);
  const actualRatio = employee.overtimePlan === 0 ? 0 : actualOvertime / employee.overtimePlan;
  const predictedRatio = employee.overtimePlan === 0 ? 0 : predictedOvertime / employee.overtimePlan;

  let status = "ok";
  let statusLabel = "計画内";
  let note = "現在の実績と予測のどちらも残業計画の範囲内です。";

  if (actualOvertime > employee.overtimePlan) {
    status = "danger";
    statusLabel = "実績超過";
    note = "上司が設定した残業計画をすでに超えています。シフト調整や業務再配分が必要です。";
  } else if (predictedOvertime > employee.overtimePlan) {
    status = "warning";
    statusLabel = "予測注意";
    note = "現時点では計画内ですが、この傾向のまま進むと月末までに超過する見込みです。";
  }

  return {
    name: employee.name,
    role: employee.role,
    overtimePlan: employee.overtimePlan,
    actualOvertime,
    predictedOvertime,
    actualRatio,
    predictedRatio,
    status,
    statusLabel,
    note,
    workDays: employee.workDays,
  };
}

function statusClassName(status) {
  if (status === "danger") {
    return "danger";
  }
  if (status === "warning") {
    return "warning";
  }
  return "ok";
}

function meterClass(status) {
  if (status === "danger") {
    return "progress-fill danger";
  }
  if (status === "warning") {
    return "progress-fill warning";
  }
  return "progress-fill";
}

function highlightMetricClass(status, metricType) {
  if (metricType === "actual" && status === "danger") {
    return "metric-danger";
  }
  if (metricType === "predicted" && status === "warning") {
    return "metric-warning";
  }
  if (metricType === "predicted" && status === "danger") {
    return "metric-danger";
  }
  return "";
}

function buildTrendRows(workDays) {
  return workDays
    .map(function (hours, index) {
      const overtime = round1(hours - lessonStandardWorkHoursPerDay);
      return (
        "<tr><td>" +
        (index + 1) +
        "日</td><td>" +
        hours.toFixed(1) +
        "h</td><td>" +
        overtime.toFixed(1) +
        "h</td></tr>"
      );
    })
    .join("");
}

function renderEmployeeCard(employee) {
  const ratio = Math.max(employee.actualRatio, employee.predictedRatio);
  const width = Math.min(ratio * 100, 100);
  const actualMetricClass = highlightMetricClass(employee.status, "actual");
  const predictedMetricClass = highlightMetricClass(employee.status, "predicted");

  return ""
    + "<article class=\"employee-card status-" + employee.status + "\">"
    + "<div class=\"employee-top\">"
    + "<div><h3>" + employee.name + "</h3><p class=\"employee-role\">" + employee.role + "</p></div>"
    + "<span class=\"status-pill " + statusClassName(employee.status) + "\">" + employee.statusLabel + "</span>"
    + "</div>"
    + "<dl class=\"employee-metrics\">"
    + "<div><dt>計画残業</dt><dd>" + employee.overtimePlan.toFixed(1) + "h</dd></div>"
    + "<div><dt>実績残業</dt><dd class=\"" + actualMetricClass + "\">" + employee.actualOvertime.toFixed(1) + "h</dd></div>"
    + "<div><dt>予測残業</dt><dd class=\"" + predictedMetricClass + "\">" + employee.predictedOvertime.toFixed(1) + "h</dd></div>"
    + "</dl>"
    + "<div class=\"progress-block\">"
    + "<div><strong>計画消化率</strong> " + Math.round(width) + "%</div>"
    + "<div class=\"progress-line\"><div class=\"" + meterClass(employee.status) + "\" style=\"width:" + width + "%\"></div></div>"
    + "</div>"
    + "<p class=\"employee-note\">" + employee.note + "</p>"
    + "<table class=\"detail-table\">"
    + "<thead><tr><th>日付</th><th>勤務時間</th><th>残業</th></tr></thead>"
    + "<tbody>" + buildTrendRows(employee.workDays) + "</tbody>"
    + "</table>"
    + "</article>";
}

function renderApp(records) {
  const overLimitCount = records.filter(function (record) {
    return record.status === "danger";
  }).length;

  const warningCount = records.filter(function (record) {
    return record.status === "warning";
  }).length;

  const safeCount = records.length - overLimitCount - warningCount;

  const averagePredicted = round1(
    sum(
      records.map(function (record) {
        return record.predictedOvertime;
      })
    ) / records.length
  );

  const highestRisk = records.slice().sort(function (left, right) {
    return right.predictedRatio - left.predictedRatio;
  })[0];

  const badgeClass = overLimitCount > 0 ? "alert" : warningCount > 0 ? "warn" : "ok";
  const badgeText = overLimitCount > 0
    ? overLimitCount + "名が計画を超過中"
    : warningCount > 0
      ? warningCount + "名が超過見込み"
      : "全員が計画内で推移";

  const app = document.getElementById("app");

  app.innerHTML = ""
    + "<section class=\"hero\">"
    + "<div class=\"hero-card\">"
    + "<p class=\"eyebrow\">JavaScript Lesson</p>"
    + "<h1 class=\"hero-title\">" + monthLabel + " の勤怠管理教材</h1>"
    + "<p class=\"hero-copy\">[config.js] の変数を書き換えると、画面の色や残業予測が変わります。数値や文字色の変化を見ながら、変数代入とアプリのつながりを体感するための教材です。</p>"
    + "<div class=\"hero-metrics\">"
    + "<div class=\"metric\"><span class=\"metric-label\">対象人数</span><strong class=\"metric-value\">" + records.length + "名</strong></div>"
    + "<div class=\"metric\"><span class=\"metric-label\">経過営業日</span><strong class=\"metric-value\">" + elapsedWorkingDays + "/" + forecastTotalWorkingDays + "日</strong></div>"
    + "<div class=\"metric\"><span class=\"metric-label\">基準勤務時間</span><strong class=\"metric-value\">" + lessonStandardWorkHoursPerDay.toFixed(1) + "h</strong></div>"
    + "<div class=\"metric\"><span class=\"metric-label\">予測残業平均</span><strong class=\"metric-value\">" + averagePredicted.toFixed(1) + "h</strong></div>"
    + "</div>"
    + "</div>"
    + "<aside class=\"summary-card\">"
    + "<div>"
    + "<p class=\"eyebrow\">Try Editing</p>"
    + "<h2>まず変えてみる変数</h2>"
    + "</div>"
    + "<span class=\"summary-badge " + badgeClass + "\">" + badgeText + "</span>"
    + "<div class=\"summary-list\">"
    + "<div><strong>色を変える</strong><p>accentColor や dangerColor を書き換える</p></div>"
    + "<div><strong>予測を変える</strong><p>forecastWorkingDays や standardWorkHoursPerDay を書き換える</p></div>"
    + "<div><strong>結果を見る</strong><p>赤表示: " + overLimitCount + "名 / 黄表示: " + warningCount + "名 / 通常表示: " + safeCount + "名</p></div>"
    + "<div><strong>最注視対象</strong><p>" + highestRisk.name + " が最も計画超過に近い状態です</p></div>"
    + "</div>"
    + "</aside>"
    + "</section>"
    + "<section>"
    + "<div class=\"section-head\">"
    + "<div><p class=\"eyebrow\">Employee Status</p><h2>社員別サマリー</h2><p class=\"section-copy\">実績超過は赤、予測超過は黄で表示しています。</p></div>"
    + "<div class=\"legend\">"
    + "<span><i style=\"background:#d84a44\"></i>実績が計画超過</span>"
    + "<span><i style=\"background:#d79600\"></i>予測で計画超過</span>"
    + "<span><i style=\"background:#1f6f78\"></i>計画内</span>"
    + "</div>"
    + "</div>"
    + "<div class=\"employee-grid\">" + records.map(renderEmployeeCard).join("") + "</div>"
    + "</section>";
}

function init() {
  if (!attendanceData) {
    console.error("attendanceData が読み込まれていません。");
    return;
  }

  const employeeRecords = employees.map(buildEmployeeRecord);
  applyLessonColors();
  renderApp(employeeRecords);
}

init();
