import React from "react";

export function statusClass(s) {
  return s === "Hoàn thành"
    ? "green"
    : s === "Chờ duyệt"
      ? "amber"
      : s === "Đang thực hiện"
        ? "blue"
        : s === "Yêu cầu bổ sung"
          ? "red"
          : "gray";
}

export function Status({ value }) {
  return <span className={"status " + statusClass(value)}>{value}</span>;
}
