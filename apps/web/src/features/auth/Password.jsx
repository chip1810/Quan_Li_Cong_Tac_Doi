import React, { useState } from "react";
import { api } from "../../api.js";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function Password({ user, onDone, onLogout }) {
  const [current, setCurrent] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <main className="center-page">
      <form
        className="panel password"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          if (password !== confirm)
            return setError("Mật khẩu xác nhận không khớp");
          setBusy(true);
          try {
            await api("/password", {
              method: "POST",
              body: { current, password },
            });
            onDone();
          } catch (e) {
            setError(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2>{user.mustChange ? "Đổi mật khẩu lần đầu" : "Đổi mật khẩu"}</h2>
        <p className="muted">Tối thiểu 12 ký tự. Không dùng lại mật khẩu cũ.</p>
        <Alert message={error} />
        {[
          ["Mật khẩu hiện tại", current, setCurrent, "current-password"],
          ["Mật khẩu mới", password, setPassword, "new-password"],
          ["Nhập lại mật khẩu mới", confirm, setConfirm, "new-password"],
        ].map(([l, v, s, a]) => (
          <label key={l}>
            {l}
            <input
              type="password"
              autoComplete={a}
              value={v}
              onChange={(e) => s(e.target.value)}
              required
            />
          </label>
        ))}
        <button className="btn primary wide" disabled={busy}>
          Lưu mật khẩu
        </button>
        <Button variant="ghost" onClick={onLogout}>
          {user.mustChange ? "Đăng xuất" : "Quay lại"}
        </Button>
      </form>
    </main>
  );
}
