import React, { useState, useEffect } from "react";
import { api } from "../../api.js";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { ConfirmDialog } from "../../components/dialogs/ConfirmDialog.jsx";
import { toast as notify } from "sonner";

export function Attachments({ kind, r, user, editable }) {
  const [files, setFiles] = useState([]),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false),
    [deleteFile, setDeleteFile] = useState(null);
  const path = "/files?kind=" + kind + "&id=" + r.id;
  const refresh = () =>
    api(path)
      .then(setFiles)
      .catch((e) => setErr(e.message));
  useEffect(() => {
    refresh();
  }, [r.id]);
  const upload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setErr("");
    try {
      await api(path + "&name=" + encodeURIComponent(f.name), {
        method: "POST",
        body: f,
      });
      await refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };
  return (
    <section className="attachment">
      <h3>Minh chứng và tệp đính kèm</h3>
      <Alert message={err} />
      {files.length === 0 && <p className="muted small">Chưa có minh chứng.</p>}
      {files.map((f) => (
        <div className="file-row" key={f.id}>
          <span>
            ▱ {f.name} <small>({Math.ceil(f.size / 1024)} KB)</small>
          </span>
          <a className="btn secondary" href={"/api/files/" + f.id}>
            Tải xuống
          </a>
          {(user.role === "ADMIN" ||
            (editable && f.created_by === user.id)) && (
            <Button variant="danger" onClick={() => setDeleteFile(f)}>
              Xóa
            </Button>
          )}
        </div>
      ))}
      {editable && (
        <label className="upload">
          {busy ? "Đang tải lên…" : "＋ Chọn tệp minh chứng (tối đa 20 MB)"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.docx,.xlsx,video/mp4"
            disabled={busy}
            onChange={upload}
          />
        </label>
      )}
      {deleteFile && (
        <ConfirmDialog
          description={"Xóa minh chứng “" + deleteFile.name + "”?"}
          busy={busy}
          onClose={() => setDeleteFile(null)}
          onConfirm={async () => {
            setBusy(true);
            try {
              await api("/files/" + deleteFile.id, { method: "DELETE" });
              await refresh();
              setDeleteFile(null);
              notify.success("Đã xóa minh chứng");
            } catch (e) {
              setErr(e.message);
            } finally {
              setBusy(false);
            }
          }}
        />
      )}
    </section>
  );
}
