import { resources } from "../../../../../shared/config.mjs";
import React, { useState } from "react";
import { initial } from "./resourceUtils.js";
import { api } from "../../api.js";
import { Modal } from "../../components/dialogs/Modal.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function RecordForm({ kind, record, data, user, filters, onSaved, onClose }) {
  const cfg = resources[kind],
    [form, setForm] = useState(() =>
      initial(kind, data, user, filters, record),
    ),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const fields = cfg.fields.filter(
    (f) => !(kind === "tasks" && ["result", "review"].includes(f.key)),
  );
  function change(key, value) {
    setForm((old) => {
      const n = { ...old, [key]: value };
      if (["campusId", "yearId", "classId"].includes(key)) {
        for (const f of fields.filter(
          (f) => f.type === "ref" && !["campusId", "yearId"].includes(f.key),
        )) {
          const r = data[f.resource]?.find((x) => x.id === n[f.key]);
          if (
            r &&
            ((r.campusId && n.campusId && r.campusId !== n.campusId) ||
              (r.yearId && n.yearId && r.yearId !== n.yearId) ||
              (r.classId && n.classId && r.classId !== n.classId))
          )
            n[f.key] = "";
        }
      }
      return n;
    });
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/records/" + kind + (record ? "/" + record.id : ""), {
        method: record ? "PUT" : "POST",
        body: form,
      });
      await onSaved();
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={(record ? "Chỉnh sửa " : "Thêm ") + cfg.label.toLowerCase()}
      onClose={onClose}
    >
      <form onSubmit={save} className="modal-body">
        <Alert message={error} />
        <div className="form-grid">
          {fields.map((f) => {
            const val = form[f.key] ?? "",
              opts =
                f.type === "ref"
                  ? (data[f.resource] || []).filter(
                      (r) =>
                        !(
                          r.campusId &&
                          form.campusId &&
                          r.campusId !== form.campusId
                        ) &&
                        !(
                          r.yearId &&
                          form.yearId &&
                          r.yearId !== form.yearId
                        ) &&
                        !(
                          r.classId &&
                          form.classId &&
                          r.classId !== form.classId
                        ),
                    )
                  : [];
            return (
              <label
                key={f.key}
                className={f.type === "textarea" ? "span2" : ""}
              >
                {f.label}
                {f.required && <span className="required"> *</span>}
                {f.type === "textarea" ? (
                  <textarea
                    rows={4}
                    required={f.required}
                    value={val}
                    onChange={(e) => change(f.key, e.target.value)}
                  />
                ) : ["select", "ref"].includes(f.type) ? (
                  <select
                    required={f.required}
                    value={val}
                    onChange={(e) => change(f.key, e.target.value)}
                  >
                    <option value="">— Chọn —</option>
                    {f.type === "select"
                      ? f.options.map((o) => <option key={o}>{o}</option>)
                      : opts.map((r) => (
                          <option value={r.id} key={r.id}>
                            {r.name || r.id}
                          </option>
                        ))}
                  </select>
                ) : (
                  <input
                    type={
                      f.type === "number"
                        ? "number"
                        : f.type === "date"
                          ? "date"
                          : f.type === "email"
                            ? "email"
                            : "text"
                    }
                    min={f.type === "number" ? (f.min ?? 0) : undefined}
                    max={f.max}
                    step={f.type === "number" ? "1" : undefined}
                    required={f.required}
                    value={val}
                    onChange={(e) => change(f.key, e.target.value)}
                  />
                )}
              </label>
            );
          })}
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <button className="btn primary" disabled={busy}>
            {busy ? "Đang lưu…" : "Lưu dữ liệu"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
