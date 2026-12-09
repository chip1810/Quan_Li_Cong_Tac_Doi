import { Modal } from "./Modal.jsx";
import { Button } from "../ui/Button.jsx";
import React from "react";

export function ConfirmDialog({
  title = "Xác nhận thao tác",
  description,
  confirmLabel = "Xóa",
  busy,
  onConfirm,
  onClose,
}) {
  return (
    <Modal title={title} onClose={busy ? () => {} : onClose}>
      <div className="modal-body">
        <p>{description}</p>
        <p className="muted small">
          Thao tác này có thể ảnh hưởng đến dữ liệu liên quan và không thể hoàn
          tác.
        </p>
        <div className="modal-actions">
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            Hủy
          </Button>
          <Button variant="danger" disabled={busy} onClick={onConfirm}>
            {busy ? "Đang xử lý…" : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
