import React, { useState, useEffect } from "react";
import { api } from "./api.js";
import { Alert } from "./components/feedback/Alert.jsx";
import { Button } from "./components/ui/Button.jsx";
import { Login } from "./features/auth/Login.jsx";
import { Password } from "./features/auth/Password.jsx";
import { Shell } from "./layouts/AppLayout.jsx";

export function App() {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  async function check() {
    setLoading(true);
    setError("");
    try {
      setUser(await api("/me"));
    } catch (e) {
      if (e.status !== 401)
        setError("Không kết nối được máy chủ. Kiểm tra kết nối rồi thử lại.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    check();
  }, []);
  async function logout(remote = true) {
    try {
      if (remote) await api("/logout", { method: "POST" });
    } catch (e) {
      setError(e.message);
      return;
    }
    setUser(null);
  }
  if (loading)
    return (
      <main className="center-page">
        <p>Đang kết nối…</p>
      </main>
    );
  if (error && !user)
    return (
      <main className="center-page">
        <div className="panel block">
          <Alert message={error} />
          <Button onClick={check}>Thử lại</Button>
        </div>
      </main>
    );
  if (!user) return <Login onLogin={setUser} />;
  if (user.mustChange)
    return (
      <Password
        user={user}
        onDone={async () => setUser(await api("/me"))}
        onLogout={() => logout()}
      />
    );
  return <Shell key={user.id} user={user} onLogout={logout} onUser={setUser} />;
}
