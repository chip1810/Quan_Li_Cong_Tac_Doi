import React, { useState } from "react";
import { api } from "../../api.js";
import { motion } from "motion/react";
import { school } from "../../constants/school.js";
import { Alert } from "../../components/feedback/Alert.jsx";
import { EyeOff, Eye } from "lucide-react";

export function Login({ onLogin }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [passwordVisible, setPasswordVisible] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onLogin(
        await api("/login", { method: "POST", body: { email, password } }),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <motion.main
      className="login"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <div className="login-hero">
        <img src="/icon.svg" alt="" />
        <div className="eyebrow">SƠN TÂY HẠ · LIÊN ĐỘI</div>
        <h1>
          Kết nối 3 phân hiệu.
          <br />
          Một hệ thống điều hành.
        </h1>
        <p>
          Quản lý kế hoạch, nhiệm vụ, học sinh và hoạt động Đội trên cùng một
          nền tảng.
        </p>
        <div className="hero-foot">{school}</div>
      </div>
      <div className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <img className="mobile-logo" src="/icon.svg" alt="" />
          <div className="eyebrow">QUẢN LÝ CÔNG TÁC ĐỘI</div>
          <h2>Đăng nhập</h2>
          <p className="muted">Sử dụng tài khoản do nhà trường cấp.</p>
          <Alert message={error} />
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@school.local"
            />
          </label>
          <label>
            Mật khẩu
            <input
              type={passwordVisible ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
            />
          </label>
          <button
            type="button"
            className="password-toggle"
            onClick={() => setPasswordVisible((value) => !value)}
            aria-pressed={passwordVisible}
          >
            {passwordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
            {passwordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          </button>
          <button className="btn primary wide" disabled={busy}>
            {busy ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
          <p className="muted small">
            Liên hệ quản trị viên nếu quên mật khẩu.
          </p>
        </form>
      </div>
    </motion.main>
  );
}
