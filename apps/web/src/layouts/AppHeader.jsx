import React from "react";
import { Icon } from "../components/ui/Icon.jsx";
import { Button } from "../components/ui/Button.jsx";
import { ThemeToggle } from "../components/ui/ThemeToggle.jsx";
import { resources, roles } from "../../../../shared/config.mjs";
export function AppHeader({page,user,theme,setTheme,navigate,notes,setDrawer,setPassword,onLogout}) {
  return (
        <header className="topbar">
          <button
            className="menu-toggle"
            aria-label="Mở menu"
            onClick={() => setDrawer(true)}
          >
            <Icon name="menu" />
          </button>
          <div className="top-title">
            <small className="breadcrumb">Không gian làm việc <span>/</span> {resources[page]?.group || "Hệ thống"}</small>
            <b>{resources[page]?.label || ({dashboard:"Tổng quan", reports:"Báo cáo – thống kê", accounts:"Tài khoản", audit:"Nhật ký", notifications:"Thông báo"})[page]}</b>
          </div>
          <div className="top-actions">
            <ThemeToggle theme={theme} onChange={setTheme} />
            <button
              className="bell"
              aria-label="Thông báo"
              onClick={() => navigate("notifications")}
            >
              <Icon name="notifications" />{notes.some((n) => !n.read_at) && <i />}
            </button>
            <details className="profile">
              <summary>
                <span className="avatar">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="profile-label">
                  <b>{user.name}</b>
                  <small>{roles[user.role]}</small>
                </span>
                <Icon name="chevron" size={15} />
              </summary>
              <div className="profile-menu">
                <Button variant="ghost" onClick={() => setPassword(true)}>
                  <Icon name="settings" /> Đổi mật khẩu
                </Button>
                <Button variant="ghost" onClick={() => onLogout()}>
                  <Icon name="logout" /> Đăng xuất
                </Button>
              </div>
            </details>
          </div>
        </header>
  );
}
