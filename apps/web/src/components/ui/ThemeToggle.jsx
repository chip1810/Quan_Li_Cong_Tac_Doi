import { Sun, Moon } from "lucide-react";
import React from "react";

export function ThemeToggle({ theme, onChange }) {
  const next = theme === "light" ? "dark" : "light";
  return (
    <button
      className="theme-toggle"
      aria-label={"Chuyển sang giao diện " + (next === "dark" ? "tối" : "sáng")}
      title="Đổi giao diện"
      onClick={() => onChange(next)}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
