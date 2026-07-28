"use strict";

// サンプルデータエリア

window.attendanceData = {
  monthLabel: "2026年6月",
  totalWorkingDays: 20,
  elapsedWorkingDays: 12,
  employees: [
    {
      name: "佐藤 美咲",
      role: "カスタマーサポート",
      overtimePlan: 18,
      workDays: [8.0, 8.2, 8.1, 8.7, 8.5, 8.0, 8.3, 8.4, 8.7, 9.0, 8.6, 8.5],
    },
    {
      name: "鈴木 健太",
      role: "営業",
      overtimePlan: 20,
      workDays: [8.5, 8.4, 8.6, 9.2, 9.5, 9.1, 8.9, 9.3, 9.0, 9.4, 9.1, 9.2],
    },
    {
      name: "高橋 由衣",
      role: "人事",
      overtimePlan: 15,
      workDays: [7.9, 8.0, 8.1, 8.2, 8.0, 8.1, 8.0, 8.0, 8.2, 8.1, 8.2, 8.0],
    },
    {
      name: "田中 翔",
      role: "開発",
      overtimePlan: 18,
      workDays: [9.0, 9.2, 9.5, 9.8, 10.1, 9.7, 9.6, 9.9, 10.0, 9.8, 10.2, 9.9],
    },
    {
      name: "伊藤 彩",
      role: "経理",
      overtimePlan: 16,
      workDays: [8.1, 8.0, 8.2, 8.4, 8.6, 8.5, 8.7, 8.4, 8.8, 8.9, 8.7, 8.8],
    },
  ],
};
