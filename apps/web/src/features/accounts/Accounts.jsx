import React, { useState, useEffect } from "react";
import { api } from "../../api.js";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { roles } from "../../../../../shared/config.mjs";
import { Modal } from "../../components/dialogs/Modal.jsx";
import { Search, X, RotateCcw } from "lucide-react";

function normalizeText(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export function Accounts({ data, filters = {}, toast, onSaved }) {
  const [rows, setRows] = useState([]),
    [form, setForm] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const load = () =>
    api("/accounts")
      .then(setRows)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);


  const filteredRows = rows.filter((account) => {
    // Lọc theo phân hiệu
    const matchCampus =
      !filters.campusId ||
      account.campusId === filters.campusId;

    // Lọc theo vai trò
    const matchRole =
      !roleFilter ||
      account.role === roleFilter;

    // Lọc theo trạng thái
    const matchStatus =
      !statusFilter ||
      (statusFilter === "active" && account.active) ||
      (statusFilter === "inactive" && !account.active);

    // Tên phân hiệu
    const campusName = data.campuses.find(
      (c) => c.id === account.campusId
    )?.name || (["ADMIN", "MANAGER"].includes(account.role) ? "Toàn trường" : "");

    // Tìm kiếm không dấu
    const searchText = normalizeText([
      account.name,
      account.email,
      roles[account.role],
      campusName,
    ].join(" "));

    const matchSearch = searchText.includes(
      normalizeText(query)
    );

    return (
      matchCampus &&
      matchRole &&
      matchStatus &&
      matchSearch
    );
  });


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
            setForm({
              role: "TEACHER",
              active: true,
              campusId: filters.campusId || "",
              teacherId: "",
            });
          }}
        >
          ＋ Tạo tài khoản
        </Button>
      </div>
      <Alert message={!form && error} />

      <div className="panel account-toolbar">
        <div className="account-toolbar-heading">
          <div>
            <h2>Danh sách tài khoản</h2>

            <p className="muted small">
              Hiển thị {filteredRows.length}/{rows.length}
              {" "}tài khoản
            </p>
          </div>
        </div>

        <div className="account-filters">

          {/* Search */}
          <div className="search account-search">
            <Search size={19} />

            <input
              type="search"
              aria-label="Tìm kiếm tài khoản"
              placeholder="Tìm họ tên, email..."
              value={query}
              onChange={(e) =>
                setQuery(e.target.value)
              }
            />

            {query && (
              <button
                type="button"
                className="account-clear-search"
                aria-label="Xóa từ khóa"
                title="Xóa từ khóa"
                onClick={() => setQuery("")}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Role Filter */}
          <select
            aria-label="Lọc theo vai trò"
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value)
            }
          >
            <option value="">Mọi vai trò</option>

            {Object.entries(roles).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="">Mọi trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Đã khóa</option>
          </select>

          {/* Reset Filters */}
          <Button
            variant="secondary"
            onClick={() => {
              setQuery("");
              setRoleFilter("");
              setStatusFilter("");
            }}
          >
            <RotateCcw size={16} />
            Xóa bộ lọc
          </Button>

        </div>
      </div>

      <section className="panel table-wrap responsive-table">
        <table>
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Vai trò</th>
              <th>Phân hiệu</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: "48px 16px",
                  }}
                >
                  <div className="account-empty">
                    <Search size={32} />

                    <h3>Không tìm thấy tài khoản</h3>

                    <p className="muted">
                      Thử thay đổi từ khóa, phân hiệu
                      hoặc bộ lọc đang sử dụng.
                    </p>

                    <Button
                      variant="secondary"
                      onClick={() => {
                        setQuery("");
                        setRoleFilter("");
                        setStatusFilter("");
                      }}
                    >
                      Xóa bộ lọc tìm kiếm
                    </Button>
                  </div>
                </td>
              </tr>
            )}
            {filteredRows.map((r) => (
              <tr key={r.id}>
                <td data-label="Họ tên" className="first-cell">
                  {r.name}
                </td>
                <td data-label="Email">{r.email}</td>
                <td data-label="Vai trò">{roles[r.role]}</td>
                <td data-label="Phân hiệu">
                  {r.campusId
                    ? data.campuses.find((c) => c.id === r.campusId)?.name || "Không xác định"
                    : ["ADMIN", "MANAGER"].includes(r.role)
                      ? "Toàn trường"
                      : "Chưa phân hiệu"}
                </td>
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
