import React, { useState } from "react";
import { canEdit, valueText } from "./resourceUtils.js";
import { api } from "../../api.js";
import { Modal } from "../../components/dialogs/Modal.jsx";
import { resources, attachable } from "../../../../../shared/config.mjs";
import { Alert } from "../../components/feedback/Alert.jsx";
import { Status } from "../../components/ui/Status.jsx";
import { today } from "../../utils/format.js";
import { Attachments } from "../documents/Attachments.jsx";
import { Button } from "../../components/ui/Button.jsx";

export function Detail({ kind, r, data, user, onClose, onSaved, onEdit }) {
  const [error, setError] = useState(""),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false);
  const own = r.assigneeId === user.id,
    reviewer =
      user.role === "ADMIN" ||
      (user.role === "CAMPUS" && r.campusId === user.campusId && !own),
    editable =
      canEdit(user, kind, r, data) &&
      !(kind === "tasks" && r.status === "Hoàn thành");
  async function task(action) {
    setBusy(true);
    setError("");
    try {
      await api("/task-action/" + r.id, {
        method: "POST",
        body: { action, result: note, review: note },
      });
      setNote("");
      await onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={r.name || resources[kind].label} onClose={onClose}>
      <div className="modal-body">
        <Alert message={error} />
        {kind === "tasks" && (
          <div className="detail-status">
            <Status value={r.status} />
            {r.dueDate < today() &&
              !["Hoàn thành", "Chờ duyệt"].includes(r.status) && (
                <span className="status red">Quá hạn</span>
              )}
          </div>
        )}
        <dl className="detail-grid">
          {resources[kind].fields
            .filter((f) => r[f.key] !== undefined && r[f.key] !== "")
            .map((f) => (
              <div key={f.key}>
                <dt>{f.label}</dt>
                <dd>{valueText(f, r, data)}</dd>
              </div>
            ))}
          {kind === "competitions" && (
            <div>
              <dt>Tổng điểm</dt>
              <dd>{r.total}/100</dd>
            </div>
          )}
        </dl>
        {attachable.includes(kind) && (
          <Attachments
            kind={kind}
            r={r}
            user={user}
            editable={
              (editable ||
                (kind === "tasks" &&
                  own &&
                  [
                    "Chưa thực hiện",
                    "Đang thực hiện",
                    "Yêu cầu bổ sung",
                  ].includes(r.status))) &&
              !(kind === "tasks" && r.status === "Hoàn thành")
            }
          />
        )}{" "}
        {kind === "tasks" && (
          <section className="task-actions">
            <h3>Xử lý nhiệm vụ</h3>
            {own &&
              ["Chưa thực hiện", "Yêu cầu bổ sung"].includes(r.status) && (
                <Button disabled={busy} onClick={() => task("start")}>
                  Bắt đầu thực hiện
                </Button>
              )}
            {((own &&
              ["Đang thực hiện", "Yêu cầu bổ sung"].includes(r.status)) ||
              (reviewer && r.status === "Chờ duyệt")) && (
              <>
                <label>
                  {r.status === "Chờ duyệt"
                    ? "Nhận xét duyệt"
                    : "Kết quả thực hiện"}
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={4}
                  />
                </label>
                <div className="actions">
                  {r.status === "Chờ duyệt" ? (
                    <>
                      <Button disabled={busy} onClick={() => task("approve")}>
                        Phê duyệt
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={busy || !note.trim()}
                        onClick={() => task("return")}
                      >
                        Yêu cầu bổ sung
                      </Button>
                    </>
                  ) : (
                    <Button
                      disabled={busy || !note.trim()}
                      onClick={() => task("submit")}
                    >
                      Gửi kết quả duyệt
                    </Button>
                  )}
                </div>
              </>
            )}
          </section>
        )}
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          {editable && <Button onClick={onEdit}>Chỉnh sửa</Button>}
        </div>
      </div>
    </Modal>
  );
}
