import React, { useState } from "react";
import { stats } from "../dashboard/stats.js";
import { Button } from "../../components/ui/Button.jsx";
import { download, api, csv } from "../../api.js";
import { school } from "../../constants/school.js";
import { dateText, num, today } from "../../utils/format.js";
import { Empty } from "../../components/feedback/Empty.jsx";

export function Reports({ data, filters, toast }) {
  const [from, setFrom] = useState(""),
    [to, setTo] = useState("");
  const selected = { ...data };
  for (const k of [
    "tasks",
    "plans",
    "activities",
    "social",
    "rewards",
    "violations",
    "competitions",
    "documents",
  ])
    selected[k] = data[k].filter((r) => {
      const d = r.date || r.startDate;
      return (!from || d >= from) && (!to || d <= to);
    });
  const { d, tasks, done, overdue, percent } = stats(selected, filters);
  const rows = [
    ["Học sinh", d.students.length],
    ["Đội viên", d.students.filter((s) => s.membership === "Đội viên").length],
    ["Nhi đồng", d.students.filter((s) => s.membership === "Nhi đồng").length],
    ["Lớp học", d.classes.length],
    ["Giáo viên", d.teachers.length],
    ["Kế hoạch", d.plans.length],
    ["Nhiệm vụ", tasks.length],
    ["Hoàn thành", done],
    ["Quá hạn", overdue],
    ["Tỷ lệ hoàn thành (%)", percent],
    ["Hoạt động Đội", d.activities.length],
    ["Hoạt động xã hội", d.social.length],
    [
      "Kinh phí hoạt động Đội (VNĐ)",
      d.activities.reduce((a, r) => a + Number(r.cost || 0), 0),
    ],
    [
      "Tiền vận động (VNĐ)",
      d.social.reduce((a, r) => a + Number(r.amount || 0), 0),
    ],
    ["Khen thưởng", d.rewards.length],
  ];
  const ranking = Object.values(
    d.competitions.reduce((a, r) => {
      const c = a[r.classId] || { id: r.classId, total: 0, n: 0 };
      c.total += r.total;
      c.n++;
      a[r.classId] = c;
      return a;
    }, {}),
  ).sort((a, b) => b.total / b.n - a.total / a.n);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">THỐNG KÊ</div>
          <h1>Báo cáo tổng hợp</h1>
          <p className="muted">
            Thống kê trong phạm vi được phân quyền. Hồ sơ nền không lọc theo
            ngày hoạt động.
          </p>
        </div>
        <div className="actions">
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                download(
                  await api("/report-excel", {
                    method: "POST",
                    body: { ...filters, from, to },
                  }),
                  "bao-cao.xlsx",
                );
              } catch (e) {
                toast(e.message, true);
              }
            }}
          >
            ↓ Excel
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              download(csv([["Chỉ tiêu", "Giá trị"], ...rows]), "bao-cao.csv")
            }
          >
            CSV
          </Button>
          <Button onClick={() => window.print()}>In / Lưu PDF</Button>
        </div>
      </div>
      <section className="panel block no-print">
        <div className="form-grid">
          <label>
            Từ ngày
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            Đến ngày
            <input
              type="date"
              min={from || undefined}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
        </div>
      </section>
      <section className="panel block print-panel">
        <div className="report-title">
          <h2>{school}</h2>
          <h2>BÁO CÁO CÔNG TÁC ĐỘI</h2>
          <p>
            {data.years.find((y) => y.id === filters.yearId)?.name ||
              "Tất cả năm học"}{" "}
            ·{" "}
            {data.campuses.find((c) => c.id === filters.campusId)?.name ||
              "Tất cả phân hiệu được phép"}
          </p>
          <p>
            {from ? dateText(from) : "Đầu kỳ"} – {to ? dateText(to) : "Cuối kỳ"}
          </p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Chỉ tiêu</th>
              <th>Giá trị</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([l, n]) => (
              <tr key={l}>
                <td>{l}</td>
                <td>{num(n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Thi đua tập thể · điểm trung bình</h3>
        <table>
          <thead>
            <tr>
              <th>Hạng</th>
              <th>Lớp</th>
              <th>Số lần chấm</th>
              <th>Điểm TB /100</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>{data.classes.find((c) => c.id === r.id)?.name || "—"}</td>
                <td>{r.n}</td>
                <td>{(r.total / r.n).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!ranking.length && <Empty />}
        <p className="muted small">
          Ngày xuất: {dateText(today())}. Dữ liệu chỉ trong phạm vi tài khoản
          hiện tại.
        </p>
      </section>
    </>
  );
}
