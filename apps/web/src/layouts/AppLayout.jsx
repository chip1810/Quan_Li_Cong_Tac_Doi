import { AppSidebar } from "./AppSidebar.jsx";
import { AppHeader } from "./AppHeader.jsx";
import { ContextBar } from "./ContextBar.jsx";
import { MobileNavigation } from "./MobileNavigation.jsx";
import { PageTransition } from "./PageTransition.jsx";
import React, { useState, useEffect } from "react";
import { toast as notify } from "sonner";
import { api } from "../api.js";
import { Password } from "../features/auth/Password.jsx";
import { Alert } from "../components/feedback/Alert.jsx";
import { Button } from "../components/ui/Button.jsx";
import { school } from "../constants/school.js";
import { Dashboard } from "../features/dashboard/Dashboard.jsx";
import { resourcePages } from "../features/resources/pages.js";
import { Reports } from "../features/reports/Reports.jsx";
import { Accounts } from "../features/accounts/Accounts.jsx";
import { Audit } from "../features/audit-logs/Audit.jsx";
import { Notifications } from "../features/notifications/Notifications.jsx";

export function Shell({ user, onLogout, onUser }) {
  const [data, setData] = useState(null),
    [page, setPage] = useState("dashboard"),
    [selectedTask, setSelectedTask] = useState(null),
    [drawer, setDrawer] = useState(false),
    [collapsed, setCollapsed] = useState(() => localStorage.getItem("sth-sidebar") === "compact"),
    [filters, setFilters] = useState({
      yearId: "",
      campusId: user.campusId || "",
    }),
    [notes, setNotes] = useState([]),
    [error, setError] = useState(""),
    [online, setOnline] = useState(navigator.onLine),
    [password, setPassword] = useState(false),
    [theme, setTheme] = useState(
      () =>
        localStorage.getItem("sth-theme") ||
        (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
    );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("sth-theme", theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem("sth-sidebar", collapsed ? "compact" : "expanded"); }, [collapsed]);
  useEffect(() => {
    if (!drawer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = e => { if (e.key === "Escape") setDrawer(false); };
    window.addEventListener("keydown", escape);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", escape); };
  }, [drawer]);
  function toast(text, error = false) {
    error ? notify.error(text) : notify.success(text);
  }
  const refresh = async () => {
    try {
      const b = await api("/bootstrap");
      setData(b.data);
      setError("");
    } catch (e) {
      setError(e.message);
      if (e.status === 401) onLogout(false);
      else throw e;
    }
  };
  const refreshNotes = () =>
    api("/notifications")
      .then(setNotes)
      .catch(() => { });
  useEffect(() => {
    refresh().catch(() => { });
    refreshNotes();
    const poll = setInterval(() => {
      if (navigator.onLine) refreshNotes();
    }, 60000);
    const sync = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) {
        refresh().catch(() => { });
        refreshNotes();
      }
    };
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      clearInterval(poll);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  function navigate(k, id = null) {
    setPage(k);
    setSelectedTask(id);
    setDrawer(false);
    window.scrollTo({ top: 0 });
  }
  const ModulePage = resourcePages[page];
  if (password)
    return (
      <Password
        user={user}
        onDone={async () => {
          onUser(await api("/me"));
          setPassword(false);
        }}
        onLogout={() => setPassword(false)}
      />
    );
  if (!data)
    return (
      <main className="center-page">
        <div className="panel block">
          <h2>Đang tải dữ liệu</h2>
          <Alert message={error} />
          {error && (
            <Button onClick={() => refresh().catch(() => { })}>Thử lại</Button>
          )}
          <Button variant="secondary" onClick={() => onLogout()}>
            Đăng xuất
          </Button>
        </div>
      </main>
    );
  return (
    <div className={"shell" + (collapsed ? " compact-shell" : "")}>
      <AppSidebar {...{ drawer, setDrawer, page, navigate, notes, user, collapsed, setCollapsed }} />
      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}
      <div className="workspace">
        <AppHeader {...{ page, user, theme, setTheme, navigate, notes, setDrawer, setPassword, onLogout, collapsed, setCollapsed }} />
        <main className="content">
          <ContextBar {...{ data, filters, setFilters, user, online }} />
          {!online && (
            <div className="offline-alert">
              Đang ngoại tuyến. Có thể xem dữ liệu đã tải trong phiên này; lưu
              dữ liệu cần kết nối mạng. Không đóng trang nếu đang nhập liệu.
            </div>
          )}
          <Alert message={error} />
          <PageTransition page={page}>
            {page === "dashboard" ? (
              <Dashboard
                data={data}
                filters={filters}
                user={user}
                onNavigate={navigate}
              />
            ) : resourcePages[page] ? (
              <ModulePage
                key={page}
                data={data}
                user={user}
                filters={filters}
                onSaved={refresh}
                toast={toast}
                selectedTask={selectedTask}
                onClearTask={() => setSelectedTask(null)}
              />
            ) : page === "reports" ? (
              <Reports data={data} filters={filters} toast={toast} />
            ) : page === "accounts" ? (
              <Accounts
                data={data}
                filters={filters}
                toast={toast}
                onSaved={refresh}
              />
            ) : page === "audit" ? (
              <Audit />
            ) : (
              <Notifications
                items={notes}
                onRefresh={refreshNotes}
                onNavigate={navigate}
                toast={toast}
              />
            )}
          </PageTransition>
          <footer className="content-footer">{school} · Hệ thống nội bộ</footer>
        </main>
      </div>
      <MobileNavigation {...{ page, navigate, setDrawer }} />
    </div>
  );
}
