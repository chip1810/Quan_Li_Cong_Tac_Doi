import React, { useState, useEffect } from "react";
import { api } from "../../api.js";
import { Alert } from "../../components/feedback/Alert.jsx";
import { timeText } from "../../utils/format.js";
import { resources } from "../../../../../shared/config.mjs";

export function Audit() {
  const [rows, setRows] = useState([]),
    [error, setError] = useState("");
  useEffect(() => {
    api("/audit")
      .then(setRows)
      .catch((e) => setError(e.message));
  }, []);
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Nhật ký hệ thống</h1>
          <p className="muted">
            500 thao tác gần nhất, chỉ quản trị viên có quyền xem.
          </p>
        </div>
      </div>
      <Alert message={error} />
      <div className="panel table-wrap responsive-table">
        <table>
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Người thực hiện</th>
              <th>Thao tác</th>
              <th>Danh mục</th>
              <th>Đối tượng</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Thời gian">{timeText(r.at)}</td>
                <td data-label="Người thực hiện">{r.actor_name || r.actor}</td>
                <td data-label="Thao tác">{r.action}</td>
                <td data-label="Danh mục">
                  {resources[r.kind]?.label || r.kind}
                </td>
                <td data-label="Đối tượng" className="small">
                  {r.target}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
