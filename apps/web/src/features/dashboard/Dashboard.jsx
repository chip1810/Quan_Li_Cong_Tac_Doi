import { stats } from "./stats.js";
import { dateText, today, num } from "../../utils/format.js";
import { Button } from "../../components/ui/Button.jsx";
import { Icon } from "../../components/ui/Icon.jsx";
import { Status } from "../../components/ui/Status.jsx";
import { Empty } from "../../components/feedback/Empty.jsx";
import React from "react";

export function Dashboard({ data, filters, user, onNavigate }) {
  const { d, tasks, done, overdue, percent } = stats(data, filters);
  const metrics = [
    ["students", "Học sinh", d.students.length, "#2563eb"],
    ["teachers", "Giáo viên", d.teachers.length, "#0f766e"],
    [
      "campuses",
      "Phân hiệu",
      filters.campusId
        ? d.campuses.filter((c) => c.id === filters.campusId).length
        : d.campuses.length,
      "#7c3aed",
    ],
    ["tasks", "Nhiệm vụ", tasks.length, "#b45309"],
  ];
  const waiting = tasks.filter((t) => t.status === "Chờ duyệt").length;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">BẢNG ĐIỀU HÀNH</div>
          <h1>Xin chào, {user.name}</h1>
          <p className="muted">Tổng quan công tác Đội · {dateText(today())}</p>
        </div>
        <Button onClick={() => onNavigate("tasks")}>Xem công việc →</Button>
      </div>
      <section className="welcome">
        <div>
          <span>LIÊN ĐỘI SƠN TÂY HẠ</span>
          <h2>Mỗi nhiệm vụ, một kết quả.</h2>
          <p>Theo dõi hoạt động và kết nối các phân hiệu trên cùng hệ thống.</p>
        </div>
        <img src="/icon.svg" alt="" />
      </section>
      <div className="metrics">
        {metrics.map(([k, l, n, c]) => (
          <button
            className="metric panel"
            key={k}
            onClick={() => onNavigate(k)}
          >
            <span
              className="metric-icon"
              style={{ color: c, background: c + "13" }}
            >
              <Icon name={k} />
            </span>
            <span className="muted">{l}</span>
            <strong>{num(n)}</strong>
            <span className="small muted">Trong phạm vi của bạn</span>
          </button>
        ))}
      </div>
      <div className="dash-grid">
        <section className="panel block">
          <div className="section-heading">
            <h2>Tiến độ nhiệm vụ</h2>
            <span className="muted small">{tasks.length} công việc</span>
          </div>
          <div className="progress-layout">
            <div
              className="donut"
              style={{
                background: `conic-gradient(#0f8b69 ${percent}%, var(--line) 0)`,
              }}
            >
              <div>
                <strong>{percent}%</strong>
                <span>Hoàn thành</span>
              </div>
            </div>
            <div className="legend">
              {[
                ["Hoàn thành", done, "#0f8b69"],
                ["Chờ duyệt", waiting, "#ca8a04"],
                ["Quá hạn", overdue, "#dc2626"],
                [
                  "Còn lại",
                  Math.max(0, tasks.length - done - waiting - overdue),
                  "#2563eb",
                ],
              ].map(([l, n, c]) => (
                <div key={l}>
                  <i style={{ background: c }} />
                  <span>{l}</span>
                  <b>{n}</b>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="panel block">
          <div className="section-heading">
            <h2>Hoạt động đã ghi nhận</h2>
          </div>
          {[
            ["Hoạt động Đội", d.activities.length],
            ["Hoạt động xã hội", d.social.length],
            ["Khen thưởng", d.rewards.length],
            ["Kế hoạch", d.plans.length],
          ].map(([l, n]) => (
            <div className="bar-row" key={l}>
              <div>
                <span>{l}</span>
                <b>{n}</b>
              </div>
              <div className="bar">
                <i
                  style={{
                    width: `${(n / Math.max(1, d.activities.length, d.social.length, d.rewards.length, d.plans.length)) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </section>
      </div>
      <section className="panel block">
        <div className="section-heading">
          <h2>Nhiệm vụ gần đây</h2>
          <Button variant="ghost" onClick={() => onNavigate("tasks")}>
            Xem tất cả
          </Button>
        </div>
        {tasks.length ? (
          tasks.slice(0, 6).map((t) => (
            <button
              className="task-row"
              key={t.id}
              onClick={() => onNavigate("tasks", t.id)}
            >
              <span className="task-icon">✓</span>
              <span className="task-name">
                <b>{t.name}</b>
                <small>
                  Hạn: {dateText(t.dueDate)} ·{" "}
                  {data.campuses.find((c) => c.id === t.campusId)?.name}
                </small>
              </span>
              <Status value={t.status} />
            </button>
          ))
        ) : (
          <Empty text="Chưa có nhiệm vụ." />
        )}
      </section>
    </>
  );
}
