import React, { useState, useEffect } from "react";
import { resources, taskStatuses } from "../../../../../shared/config.mjs";
import { filterRows, valueText, canEdit } from "./resourceUtils.js";
import { today, dateText } from "../../utils/format.js";
import { download, api } from "../../api.js";
import { Button } from "../../components/ui/Button.jsx";
import { Icon } from "../../components/ui/Icon.jsx";
import { Status } from "../../components/ui/Status.jsx";
import { Empty } from "../../components/feedback/Empty.jsx";
import { RecordForm } from "./RecordForm.jsx";
import { Detail } from "./Detail.jsx";
import { Importer } from "./Importer.jsx";
import { ResourceCards } from "./ResourceCards.jsx";
import { ResourceOverview } from "./ResourceOverview.jsx";
import { ConfirmDialog } from "../../components/dialogs/ConfirmDialog.jsx";

export function ResourcePage({
  kind,
  description,
  defaultView = "table",
  data,
  user,
  filters,
  onSaved,
  toast,
  selectedTask,
  onClearTask,
}) {
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState(""),
    [view, setView] = useState(defaultView),
    [page, setPage] = useState(1),
    [modal, setModal] = useState(null),
    [busy, setBusy] = useState(false),
    [deleteRecord, setDeleteRecord] = useState(null);
  const cfg = resources[kind];
  const rows = filterRows(data[kind] || [], filters)
    .filter(
      (r) =>
        kind !== "campuses" || !filters.campusId || r.id === filters.campusId,
    )
    .filter(
      (r) =>
        (!status ||
          r.status === status ||
          (status === "Quá hạn" &&
            r.dueDate && r.dueDate < today() &&
            !["Hoàn thành", "Chờ duyệt"].includes(r.status))) &&
        (!query ||
          [r.name, ...cfg.fields.map((f) => valueText(f, r, data))]
            .join(" ")
            .toLocaleLowerCase("vi")
            .includes(query.toLocaleLowerCase("vi"))),
    );
  const columns = cfg.fields
    .filter(
      (f) =>
        !["textarea"].includes(f.type) &&
        !["guardian", "phone", "birthDate", "ethnicity"].includes(f.key),
    )
    .slice(0, 5);
  const pageCount = Math.max(1, Math.ceil(rows.length / 12));
  useEffect(() => {
    setPage((p) => Math.min(p, pageCount));
  }, [pageCount]);
  const current = modal?.id ? data[kind].find((r) => r.id === modal.id) : null;
  useEffect(() => {
    setPage(1);
  }, [query, status, filters]);
  useEffect(() => {
    if (kind === "tasks" && selectedTask) {
      if (data.tasks.some((r) => r.id === selectedTask))
        setModal({ type: "detail", id: selectedTask });
      onClearTask();
    }
  }, [selectedTask]);
  const exportExcel = async () => {
    setBusy(true);
    try {
      download(
        await api("/excel/" + kind, { method: "POST", body: filters }),
        kind + ".xlsx",
      );
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="page-heading resource-heading">
        <div>
          <div className="eyebrow resource-kicker"><Icon name={kind} size={16}/>{cfg.group}</div>
          <h1>{cfg.label}</h1>
          <p className="muted">
            {description || "Quản lý và tra cứu dữ liệu trong phạm vi được phân quyền."}
          </p>
        </div>
        <div className="actions">
          {["students", "teachers"].includes(kind) &&
            canEdit(user, kind, null, data) && (
              <Button
                variant="secondary"
                onClick={() => setModal({ type: "import" })}
              >
                <Icon name="upload" size={16}/> Nhập Excel
              </Button>
            )}
          <Button variant="secondary" disabled={busy} onClick={exportExcel}>
            <Icon name="download" size={16}/> Excel
          </Button>
          {canEdit(user, kind, null, data) && (
            <Button onClick={() => setModal({ type: "edit" })}>
              <Icon name="plus" size={16}/> Thêm mới
            </Button>
          )}
        </div>
      </div>
      <ResourceOverview kind={kind} rows={rows} data={data} />
      <section className="panel resource-panel">
        <div className="resource-panel-heading"><div><h2>Danh sách {cfg.label.toLowerCase()}</h2><p className="muted small">{rows.length} bản ghi phù hợp với bộ lọc</p></div><div className="view-toggle" aria-label="Kiểu hiển thị">{[["table","list","Danh sách"],["cards","grid","Dạng thẻ"],...(kind === "tasks" ? [["board","board","Bảng trạng thái"]] : [])].map(([key,icon,label]) => <button type="button" key={key} title={label} aria-label={label} aria-pressed={view===key} className={view===key?"active":""} onClick={()=>setView(key)}><Icon name={icon} size={18}/></button>)}</div></div>
        <div className="toolbar">
          <div className="search">
            <Icon name="search" />
            <input
              aria-label="Tìm kiếm"
              placeholder={"Tìm " + cfg.label.toLowerCase() + "…"}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {kind === "tasks" && (
            <select
              aria-label="Trạng thái"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">Mọi trạng thái</option>
              {[...taskStatuses, "Quá hạn"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          <span className="muted small">{rows.length} bản ghi</span>
        </div>
        {rows.length && view !== "table" ? (
          <ResourceCards kind={kind} rows={view === "board" ? rows : rows.slice((page - 1)*12,page*12)} data={data} columns={columns} view={view} user={user} onDetail={r=>setModal({type:"detail",id:r.id})} onEdit={r=>setModal({type:"edit",id:r.id})} onDelete={setDeleteRecord}/>
        ) : rows.length ? (
          <div className="table-wrap responsive-table">
            <table>
              <thead>
                <tr>
                  {columns.map((f) => (
                    <th key={f.key}>{f.label}</th>
                  ))}
                  {kind === "tasks" && (
                    <>
                      <th>Hạn hoàn thành</th>
                      <th>Trạng thái</th>
                    </>
                  )}
                  {kind === "competitions" && <th>Tổng điểm</th>}
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice((page - 1) * 12, page * 12).map((r) => (
                  <tr key={r.id}>
                    {columns.map((f, i) => (
                      <td
                        data-label={f.label}
                        key={f.key}
                        className={i === 0 ? "first-cell" : ""}
                      >
                        {i === 0 ? (
                          <button
                            className="text-link"
                            onClick={() =>
                              setModal({ type: "detail", id: r.id })
                            }
                          >
                            {valueText(f, r, data)}
                          </button>
                        ) : (
                          valueText(f, r, data)
                        )}
                      </td>
                    ))}
                    {kind === "tasks" && (
                      <>
                        <td data-label="Hạn hoàn thành">
                          {dateText(r.dueDate)}
                        </td>
                        <td data-label="Trạng thái">
                          <Status value={r.status} />
                          {r.dueDate && r.dueDate < today() &&
                            !["Hoàn thành", "Chờ duyệt"].includes(r.status) && (
                              <span className="status red">Quá hạn</span>
                            )}
                        </td>
                      </>
                    )}
                    {kind === "competitions" && (
                      <td data-label="Tổng điểm">{r.total}/100</td>
                    )}
                    <td data-label="Thao tác">
                      <div className="row-actions">
                        <Button
                          variant="ghost"
                          onClick={() => setModal({ type: "detail", id: r.id })}
                        >
                          Xem
                        </Button>
                        {canEdit(user, kind, r, data) &&
                          r.status !== "Hoàn thành" && (
                            <Button
                              variant="ghost"
                              onClick={() =>
                                setModal({ type: "edit", id: r.id })
                              }
                            >
                              Sửa
                            </Button>
                          )}
                        {user.role === "ADMIN" && kind !== "enrollments" && (
                          <Button
                            variant="danger"
                            onClick={() => setDeleteRecord(r)}
                          >
                            Xóa
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty icon={query || status ? "search" : kind} title={query || status ? "Không tìm thấy kết quả" : "Chưa có dữ liệu"} text={query || status ? "Thử thay đổi từ khóa hoặc bộ lọc trạng thái." : `Chưa có ${cfg.label.toLowerCase()} trong phạm vi đang chọn.`} action={query || status ? () => {setQuery("");setStatus("");} : canEdit(user,kind,null,data) ? () => setModal({type:"edit"}) : undefined} actionLabel={query || status ? "Xóa bộ lọc tìm kiếm" : "Thêm mới"}/>
        )}
        {view !== "board" && rows.length > 0 && <div className="pagination">
          <span className="muted small">
            Trang {Math.min(page, Math.max(1, Math.ceil(rows.length / 12)))} /{" "}
            {Math.max(1, Math.ceil(rows.length / 12))}
          </span>
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ‹ Trước
          </Button>
          <Button
            variant="secondary"
            disabled={page * 12 >= rows.length}
            onClick={() => setPage((p) => p + 1)}
          >
            Sau ›
          </Button>
        </div>}
      </section>
      {modal?.type === "edit" && (
        <RecordForm
          kind={kind}
          record={current}
          data={data}
          user={user}
          filters={filters}
          onSaved={async () => {
            await onSaved();
            toast("Đã lưu dữ liệu");
          }}
          onClose={() => setModal(null)}
        />
      )}{" "}
      {modal?.type === "detail" && current && (
        <Detail
          kind={kind}
          r={current}
          data={data}
          user={user}
          onClose={() => setModal(null)}
          onEdit={() => setModal({ type: "edit", id: current.id })}
          onSaved={onSaved}
        />
      )}{" "}
      {modal?.type === "import" && (
        <Importer
          kind={kind}
          data={data}
          filters={filters}
          user={user}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}
      {deleteRecord && (
        <ConfirmDialog
          description={
            "Xóa bản ghi “" +
            (deleteRecord.name || resources[kind].label) +
            "”?"
          }
          busy={busy}
          onClose={() => setDeleteRecord(null)}
          onConfirm={async () => {
            setBusy(true);
            try {
              await api("/records/" + kind + "/" + deleteRecord.id, {
                method: "DELETE",
              });
              await onSaved();
              setDeleteRecord(null);
              toast("Đã xóa bản ghi");
            } catch (e) {
              toast(e.message, true);
            } finally {
              setBusy(false);
            }
          }}
        />
      )}
    </>
  );
}
