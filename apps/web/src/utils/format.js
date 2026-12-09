

export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export const dateText = (s) =>
  s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—";

export const timeText = (s) =>
  s
    ? new Date(s).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
    : "—";

export const num = (n) => Number(n || 0).toLocaleString("vi-VN");
