import { Button } from "../../components/ui/Button.jsx";
import { api } from "../../api.js";
import { timeText } from "../../utils/format.js";
import { Empty } from "../../components/feedback/Empty.jsx";
import React from "react";

export function Notifications({ items, onRefresh, onNavigate, toast }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Thông báo</h1>
          <p className="muted">Nhiệm vụ mới, nhắc hạn và kết quả phê duyệt.</p>
        </div>
        <Button variant="secondary" onClick={onRefresh}>
          ↻ Làm mới
        </Button>
      </div>
      <div className="panel block">
        {items.length ? (
          items.map((n) => (
            <button
              className={"notification " + (!n.read_at ? "unread" : "")}
              key={n.id}
              onClick={async () => {
                try {
                  await api("/notifications/" + n.id, { method: "POST" });
                  await onRefresh();
                  if (n.task_id) onNavigate("tasks", n.task_id);
                } catch (e) {
                  toast(e.message, true);
                }
              }}
            >
              <span className="task-icon">♢</span>
              <span className="task-name">
                <b>{n.title}</b>
                <span>{n.message}</span>
                <small>{timeText(n.created_at)}</small>
              </span>
              {!n.read_at && <i className="unread-dot" />}
            </button>
          ))
        ) : (
          <Empty text="Không có thông báo." />
        )}
      </div>
    </>
  );
}
