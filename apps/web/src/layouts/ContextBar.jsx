import React from "react";
import { Icon } from "../components/ui/Icon.jsx";
export function ContextBar({data,filters,setFilters,user,online}) { return (
          <div className="filterbar">
            <label>
              <span><Icon name="years" size={15} /> Năm học</span>
              <select
                value={filters.yearId}
                onChange={(e) =>
                  setFilters({ ...filters, yearId: e.target.value })
                }
              >
                <option value="">Tất cả năm học</option>
                {data.years.map((y) => (
                  <option value={y.id} key={y.id}>
                    {y.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span><Icon name="campuses" size={15} /> Phân hiệu</span>
              <select
                value={filters.campusId}
                disabled={!!user.campusId}
                onChange={(e) =>
                  setFilters({ ...filters, campusId: e.target.value })
                }
              >
                <option value="">Tất cả phân hiệu</option>
                {data.campuses.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <span className={"connection " + (!online ? "offline" : "")}>
              <i />
              {online ? "Trực tuyến" : "Mất kết nối"}
            </span>
          </div>
); }
