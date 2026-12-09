import React, { useState, useEffect } from "react";
import { api } from "../../api.js";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { roles } from "../../../../../shared/config.mjs";
import { Modal } from "../../components/dialogs/Modal.jsx";

export function Accounts({ data, toast, onSaved }) {
  const [rows, setRows] = useState([]),
    [form, setForm] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const load = () =>
    api("/accounts")
      .then(setRows)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Quản lý tài khoản</h1>
          <p className="muted">
            Cấp quyền theo vai trò, phân hiệu và hồ sơ giáo viên.
          </p>
        </div>
        <Button
          onClick={() => {
            setError("");
            setForm({ role: "TEACHER", active: true });
          }}
        >
          ＋ Tạo tài khoản
        </Button>
      </div>
      <Alert message={!form && error} />
      <section className="panel table-wrap responsive-table">
        <table>
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Vai trò</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Họ tên" className="first-cell">
                  {r.name}
                </td>
                <td data-label="Email">{r.email}</td>
                <td data-label="Vai trò">{roles[r.role]}</td>
                <td data-label="Trạng thái">
                  {r.active ? "Hoạt động" : "Đã khóa"}
                </td>
                <td data-label="Thao tác">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setError("");
                      setForm({ ...r, password: "" });
                    }}
                  >
                    Chỉnh sửa
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {form && (
        <Modal
          title={form.id ? "Chỉnh sửa tài khoản" : "Tạo tài khoản"}
          onClose={() => setForm(null)}
        >
          <form
            className="modal-body"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              try {
                await api("/accounts" + (form.id ? "/" + form.id : ""), {
                  method: form.id ? "PUT" : "POST",
                  body: form,
                });
                setForm(null);
                await load();
                await onSaved();
                toast("Đã lưu tài khoản");
              } catch (e) {
                setError(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <Alert message={error} />
            <div className="form-grid">
              {[
                ["name", "Họ tên", "text"],
                ["email", "Email", "email"],
                [
                  "password",
                  form.id
                    ? "Mật khẩu mới (để trống nếu giữ nguyên)"
                    : "Mật khẩu tạm",
                  "password",
                ],
              ].map(([k, l, t]) => (
                <label key={k}>
                  {l}
                  <input
                    type={t}
                    required={k !== "password" || !form.id}
                    value={form[k] || ""}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                </label>
              ))}
              <label>
                Vai trò
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value,
                      teacherId: "",
                      campusId: "",
                    })
                  }
                >
                  {Object.entries(roles).map(([k, l]) => (
                    <option value={k} key={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              {!["ADMIN", "MANAGER"].includes(form.role) && (
                <label>
                  Phân hiệu
                  <select
                    required
                    value={form.campusId || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        campusId: e.target.value,
                        teacherId: "",
                      })
                    }
                  >
                    <option value="">— Chọn —</option>
                    {data.campuses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {form.role === "TEACHER" && (
                <label>
                  Hồ sơ giáo viên
                  <select
                    required
                    value={form.teacherId || ""}
                    onChange={(e) =>
                      setForm({ ...form, teacherId: e.target.value })
                    }
                  >
                    <option value="">— Chọn —</option>
                    {data.teachers
                      .filter((t) => t.campusId === form.campusId)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              <label className="check">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    setForm({ ...form, active: e.target.checked })
                  }
                />
                Tài khoản hoạt động
              </label>
            </div>
            <p className="muted small">
              Người dùng phải đổi mật khẩu tạm ở lần đăng nhập tiếp theo.
            </p>
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>
                Hủy
              </Button>
              <button className="btn primary" disabled={busy}>
                Lưu tài khoản
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
