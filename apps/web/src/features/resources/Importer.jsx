import React, { useState } from "react";
import { resources } from "../../../../../shared/config.mjs";
import { api, download, csv } from "../../api.js";
import { Modal } from "../../components/dialogs/Modal.jsx";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function Importer({ kind, data, filters, user, onClose, onSaved }) {
  const [rows, setRows] = useState([]),
    [error, setError] = useState(""),
    [result, setResult] = useState(null),
    [busy, setBusy] = useState(false);
  const fields = resources[kind].fields;
  async function read(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const parsed = await api("/parse-excel", { method: "POST", body: f });
      const mapped = parsed.rows.map((r) =>
        Object.fromEntries(
          fields.map((field) => {
            let v = r[field.key] ?? r[field.label] ?? "";
            if (field.type === "ref") {
              if (!v && field.key === "yearId") v = filters.yearId;
              if (!v && field.key === "campusId")
                v = user.campusId || filters.campusId;
              const matches = (data[field.resource] || []).filter(
                (x) => x.id === v || x.name === v || x.code === v,
              );
              if (matches.length === 1) v = matches[0].id;
            }
            return [field.key, v];
          }),
        ),
      );
      setRows(mapped);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={"Nhập Excel · " + resources[kind].label} onClose={onClose}>
      <div className="modal-body">
        <Alert message={error} />
        <p>
          File .xlsx, sheet đầu tiên, tối đa 500 dòng. Tiêu đề cột dùng tên
          trường hoặc nhãn tiếng Việt. Phân hiệu, lớp và năm học có thể dùng ID
          hoặc tên duy nhất. Nên tải mẫu, mở bằng Excel rồi lưu dưới dạng .xlsx.
        </p>
        <Button
          variant="secondary"
          onClick={() =>
            download(csv([fields.map((f) => f.label)]), "mau-" + kind + ".csv")
          }
        >
          Tải mẫu tiêu đề CSV
        </Button>
        <label>
          Chọn file Excel
          <input type="file" accept=".xlsx" onChange={read} disabled={busy} />
        </label>
        {rows.length > 0 && (
          <>
            <p>{rows.length} dòng được đọc.</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {fields.slice(0, 5).map((f) => (
                      <th key={f.key}>{f.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 5).map((r, i) => (
                    <tr key={i}>
                      {fields.slice(0, 5).map((f) => (
                        <td key={f.key}>{String(r[f.key] || "")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button
              disabled={busy || !!result}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  setResult(
                    await api("/import/" + kind, {
                      method: "POST",
                      body: { rows },
                    }),
                  );
                  await onSaved();
                } catch (e) {
                  setError(e.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Nhập {rows.length} dòng
            </Button>
          </>
        )}
        {result && (
          <div>
            <strong>
              Đã thêm {result.added} dòng, lỗi {result.errors.length} dòng.
            </strong>
            {result.errors.map((e) => (
              <p className="small" key={e.row}>
                Dòng {e.row}: {e.message}
              </p>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
