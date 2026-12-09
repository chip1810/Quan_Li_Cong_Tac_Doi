import React from "react";
import { Icon } from "../components/ui/Icon.jsx";
export function MobileNavigation({page,navigate,setDrawer}) { return (
      <nav className="bottom-nav">
        {[
          ["dashboard", "Tổng quan"],
          ["tasks", "Công việc"],
          ["notifications", "Thông báo"],
          ["reports", "Báo cáo"],
        ].map(([k, l]) => (
          <button
            key={k}
            className={page === k ? "active" : ""}
            onClick={() => navigate(k)}
          >
            <Icon name={k} />
            <span>{l}</span>
          </button>
        ))}
        <button onClick={() => setDrawer(true)}>
          <Icon name="menu" />
          <span>Menu</span>
        </button>
      </nav>
); }
