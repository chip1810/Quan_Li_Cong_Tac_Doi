import React from "react";
import { Icon } from "../ui/Icon.jsx";
import { Button } from "../ui/Button.jsx";
export function Empty({text="Chưa có dữ liệu phù hợp.", title="Danh sách đang trống", action, actionLabel="Thêm mới", icon="empty"}) {
 return <div className="empty"><div className="empty-illustration"><Icon name={icon} size={34}/></div><h3>{title}</h3><p>{text}</p>{action && <Button onClick={action}><Icon name={actionLabel === "Xóa bộ lọc tìm kiếm"?"close":"plus"} size={16}/>{actionLabel}</Button>}</div>;
}
