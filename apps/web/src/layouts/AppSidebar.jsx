import React from "react";
import { Icon } from "../components/ui/Icon.jsx";
import { groups } from "../constants/school.js";
import { resources } from "../../../../shared/config.mjs";
export function AppSidebar({drawer, setDrawer, page, navigate, notes, user, collapsed, setCollapsed}) {
  const nav = (k, l) => (
    <button
      key={k}
      className={"nav-link " + (page === k ? "active" : "")}
      title={l}
      aria-current={page === k ? "page" : undefined}
      onClick={() => navigate(k)}
    >
      <Icon name={k} />
      <span className="nav-text">{l}</span>
      {k === "notifications" && notes.some((n) => !n.read_at) && (
        <span className="nav-count">
          {notes.filter((n) => !n.read_at).length}
        </span>
      )}
    </button>
  );
  return (
      <aside className={"sidebar " + (drawer ? "open" : "")}>
        <div className="brand">
          <img src="/icon.svg" alt="" />
          <div className="brand-copy">
            <b>SƠN TÂY HẠ</b>
            <small>Quản lý công tác Đội</small>
          </div>
          <button
            className="mobile-close"
            onClick={() => setDrawer(false)}
            aria-label="Đóng menu"
          >
            <Icon name="close" />
          </button>
        </div>
        <nav>
          {nav("dashboard", "Tổng quan")}
          {groups.map((g) => (
            <div className="nav-group" key={g}>
              <div className="nav-heading">{g}</div>
              {Object.entries(resources)
                .filter(
                  ([k, r]) =>
                    r.group === g &&
                    !(
                      user.role === "MANAGER" &&
                      ["violations", "enrollments"].includes(k)
                    ) &&
                    !(
                      user.role === "MEMBER" &&
                      ![
                        "years",
                        "campuses",
                        "plans",
                        "tasks",
                        "activities",
                        "social",
                        "documents",
                      ].includes(k)
                    ),
                )
                .map(([k, r]) => nav(k, r.label))}
            </div>
          ))}
          <div className="nav-heading">Hệ thống</div>
          {nav("reports", "Báo cáo – thống kê")}
          {nav("notifications", "Thông báo")}
          {user.role === "ADMIN" && (
            <>
              {nav("accounts", "Tài khoản")}
              {nav("audit", "Nhật ký")}
            </>
          )}
        </nav>
        <div className="sidebar-footer"><span className="sidebar-version">HỆ THỐNG NỘI BỘ · V3</span><button className="collapse-control" title={collapsed ? "Mở rộng menu" : "Thu gọn menu"} aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"} onClick={() => setCollapsed(!collapsed)}><Icon name={collapsed ? "expand" : "collapse"} /><span>Thu gọn</span></button></div>
      </aside>
  );
}
